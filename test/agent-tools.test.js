// Tests for the marketing agent's tools and exports. No network and no Anthropic API calls.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.DB_PATH = join(mkdtempSync(join(tmpdir(), 'mw-agent-')), 'test.db');
process.env.BASE_URL = 'https://monthwick.test';

let T, X, DB;
before(async () => {
  DB = await import('../server/db.js');
  T = await import('../agent/tools.js');
  X = await import('../agent/exports.js');
});

const run = (name, input, ctx = {}) => T.handleTool(name, input, ctx);
const isErr = out => assert.ok(out.startsWith('Error: '), `expected an error, got: ${out}`);
const isOk = out => assert.ok(!out.startsWith('Error: '), `expected success, got: ${out}`);

const googlePlan = over => ({
  name: 'Search: runway calculator', channel: 'google', objective: 'traffic', daily_budget_usd_cents: 2000,
  rationale: 'Founders search for runway calculators; stop if cost per tool open is above $2 after $60.',
  ad_groups: [{
    name: 'Runway', keywords: [{ text: 'startup runway calculator', match: 'phrase' }, { text: 'runway calculator', match: 'exact' }],
    ads: [{ landing_path: '/tools/runway', headlines: ['Free runway calculator', 'Know your zero-cash date', 'No sign-up, no account'], descriptions: ['Enter cash, burn and revenue. See the month your bank hits zero, flat and growing.', 'Free founder workbench, 24 tools.'] }]
  }],
  ...over
});

test('unknown tool returns an error string', async () => {
  isErr(await run('send_email', {}));
});

test('get_platform_facts includes approved prices and the live site', async () => {
  const out = await run('get_platform_facts', {});
  isOk(out);
  assert.match(out, /\$149 per month/);
  assert.match(out, /Site: https:\/\/monthwick\.test/);
  assert.match(out, /Open tool slots: 24 of 24/);
});

test('get_platform_stats separates public and internal numbers', async () => {
  const out = JSON.parse(await run('get_platform_stats', {}));
  assert.ok('public' in out && 'internal' in out);
  assert.equal(out.public.startup_passports_published, 0);
});

test('add_prospect dedupes by email (any case) and by website', async () => {
  const a = await run('add_prospect', { kind: 'sponsor', company: 'Acme Bank', email: 'Partners@AcmeBank.example', website: 'acmebank.example' });
  isOk(a); const id = Number(a.match(/#(\d+)/)[1]);
  const b = await run('add_prospect', { kind: 'sponsor', company: 'Acme Bank', email: 'partners@acmebank.example', notes: 'Business accounts for startups' });
  assert.match(b, new RegExp(`#${id} .*already existed`));
  const c = await run('add_prospect', { kind: 'sponsor', company: 'Acme Bank', website: 'https://www.acmebank.example/about' });
  assert.match(c, new RegExp(`#${id} .*already existed`));
  assert.equal((await DB.listProspects({ limit: 100 })).filter(p => p.company === 'Acme Bank').length, 1);
  assert.equal((await DB.getProspect(id)).notes, 'Business accounts for startups');
});

test('add_prospect refuses suppressed people and invented-looking input', async () => {
  await DB.suppress('nope@blocked.example', 'unsubscribed');
  isErr(await run('add_prospect', { kind: 'sponsor', company: 'Blocked Co', email: 'NOPE@blocked.example' }));
  isErr(await run('add_prospect', { kind: 'sponsor', company: 'No Contact Co' }));
  isErr(await run('add_prospect', { kind: 'sponsor', company: 'Bad Email Co', email: 'not-an-email' }));
  isErr(await run('add_prospect', { kind: 'alien', company: 'X', website: 'x.example' }));
});

test('create_draft enforces the X length, counting links as 23', async () => {
  isErr(await run('create_draft', { channel: 'x', body: 'a'.repeat(281) }));
  const link = 'https://monthwick.test/tools/runway?utm_source=x&utm_medium=social&utm_campaign=a-very-long-campaign-name-here';
  isOk(await run('create_draft', { channel: 'x', body: 'b'.repeat(256) + ' ' + link })); // 256 + 1 + 23 = 280
  isErr(await run('create_draft', { channel: 'x', body: 'b'.repeat(257) + ' ' + link }));
});

test('create_draft rejects placeholders and other channel rules', async () => {
  isErr(await run('create_draft', { channel: 'linkedin', body: 'Hi [Name], have a look.' }));
  isErr(await run('create_draft', { channel: 'reddit', body: 'Useful thing', title: 'A tool' })); // no community
  isErr(await run('create_draft', { channel: 'blog', body: 'Text' })); // no title
  isErr(await run('create_draft', { channel: 'fax', body: 'Text' }));
  isErr(await run('create_draft', { channel: 'x', body: '=HYPERLINK("x")' }));
});

test('email drafts need a real, contactable prospect and are not duplicated', async () => {
  const noEmail = Number((await run('add_prospect', { kind: 'sponsor', company: 'Site Only', website: 'siteonly.example' })).match(/#(\d+)/)[1]);
  isErr(await run('create_draft', { channel: 'email', body: 'Hello', subject: 'Hi', prospect_id: noEmail }));

  const good = Number((await run('add_prospect', { kind: 'sponsor', company: 'Payroll Co', email: 'hello@payroll.example' })).match(/#(\d+)/)[1]);
  isErr(await run('create_draft', { channel: 'email', body: 'Hello', prospect_id: good })); // no subject
  isErr(await run('create_draft', { channel: 'email', body: 'Hello', subject: 'Re: our chat', prospect_id: good }));
  isErr(await run('create_draft', { channel: 'email', body: 'x'.repeat(1201), subject: 'Slot', prospect_id: good }));
  isErr(await run('create_draft', { channel: 'email', body: 'Hello. Unsubscribe here.', subject: 'Slot', prospect_id: good }));
  isOk(await run('create_draft', { channel: 'email', body: 'Hi Sam, a slot on the hiring tool fits Payroll Co.', subject: 'A slot on the hiring tool', prospect_id: good }));
  assert.equal((await DB.getProspect(good)).status, 'drafted');
  isErr(await run('create_draft', { channel: 'email', body: 'Second try', subject: 'Again', prospect_id: good }));
  isErr(await run('create_draft', { channel: 'email', body: 'Following up', subject: 'Following up', prospect_id: good, kind: 'follow-up' })); // nothing sent yet

  const blocked = Number((await run('add_prospect', { kind: 'sponsor', company: 'Later Opt Out', email: 'later@optout.example' })).match(/#(\d+)/)[1]);
  await DB.suppress('later@optout.example', 'unsubscribed');
  const out = await run('create_draft', { channel: 'email', body: 'Hello', subject: 'Hi', prospect_id: blocked });
  isErr(out); assert.match(out, /do-not-contact/);
});

test('create_draft stops at the per-run cap', async () => {
  const out = await run('create_draft', { channel: 'linkedin', body: 'A post' }, { draftsThisRun: T.MAX_DRAFTS_PER_RUN });
  isErr(out); assert.match(out, /finish_run/);
  const ctx = { draftsThisRun: 0, runId: null };
  isOk(await run('create_draft', { channel: 'linkedin', body: 'Counted post' }, ctx));
  assert.equal(ctx.draftsThisRun, 1);
});

test('fetch_prospect_website only reads https pages on prospect domains', async () => {
  await run('add_prospect', { kind: 'partner', company: 'Local', website: 'https://127.0.0.1' });
  isErr(await run('fetch_prospect_website', { url: 'http://acmebank.example/' })); // not https
  const other = await run('fetch_prospect_website', { url: 'https://evil.example/' });
  isErr(other); assert.match(other, /not the website of a prospect/);
  isErr(await run('fetch_prospect_website', { url: 'https://127.0.0.1/' })); // IP literal
  isErr(await run('fetch_prospect_website', { url: 'https://localhost/' }));
  isErr(await run('fetch_prospect_website', { url: 'https://user:pw@acmebank.example/' }));
  isErr(await run('fetch_prospect_website', { url: 'https://acmebank.example:8443/' }));
  isErr(await run('fetch_prospect_website', { url: 'not a url' }));
});

test('private address detection', () => {
  for (const ip of ['10.1.2.3', '127.0.0.1', '172.20.0.1', '192.168.1.1', '169.254.169.254', '100.64.0.1', '::1', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1', '0.0.0.0'])
    assert.ok(T.isPrivateAddress(ip), ip);
  for (const ip of ['8.8.8.8', '1.1.1.1', '2606:4700:4700::1111']) assert.ok(!T.isPrivateAddress(ip), ip);
});

test('make_link builds tracked links to real pages only', async () => {
  const url = await run('make_link', { path: '/tools/safe', source: 'X', campaign: 'SAFE Week' });
  assert.equal(url, 'https://monthwick.test/tools/safe?utm_source=x&utm_medium=social&utm_campaign=safe-week');
  isErr(await run('make_link', { path: '/tools/nope', source: 'x', campaign: 'a' }));
  isErr(await run('make_link', { path: 'https://evil.example', source: 'x', campaign: 'a' }));
});

test('create_campaign validates Google limits and saves a plan', async () => {
  isErr(await run('create_campaign', googlePlan({ ad_groups: [{ name: 'Runway', keywords: [{ text: 'runway', match: 'exact' }], ads: [{ landing_path: '/tools/runway', headlines: ['This headline is far too long for Google', 'B', 'C'], descriptions: ['One', 'Two'] }] }] })));
  isErr(await run('create_campaign', googlePlan({ ad_groups: [{ name: 'Runway', ads: [{ landing_path: '/tools/runway', headlines: ['A', 'B', 'C'], descriptions: ['One', 'Two'] }] }] }))); // no keywords
  isErr(await run('create_campaign', googlePlan({ daily_budget_usd_cents: T.MAX_DAILY_AD_CENTS + 1 })));
  isErr(await run('create_campaign', googlePlan({ rationale: '' })));
  isErr(await run('create_campaign', googlePlan({ ad_groups: [{ name: 'Runway', keywords: [{ text: 'runway', match: 'exact' }], ads: [{ landing_path: '/elsewhere', headlines: ['A', 'B', 'C'], descriptions: ['One', 'Two'] }] }] })));
  isErr(await run('create_campaign', googlePlan({ ad_groups: [{ name: 'Runway', keywords: [{ text: 'runway', match: 'exact' }], ads: [{ landing_path: '/tools/runway', headlines: ['+50% runway', 'B', 'C'], descriptions: ['One', 'Two'] }] }] })));
  const ok = await run('create_campaign', googlePlan());
  isOk(ok);
  const id = Number(ok.match(/#(\d+)/)[1]);
  const c = await DB.getCampaign(id);
  assert.equal(c.budget_cents, 2000 * 14);
  assert.equal(c.plan.ad_groups[0].ads[0].final_url, 'https://monthwick.test/tools/runway?utm_source=google&utm_medium=paid&utm_campaign=search-runway-calculator&utm_content=runway-1');
});

test('create_campaign validates Meta plans', async () => {
  const meta = {
    name: 'Founders: default alive', channel: 'meta', objective: 'traffic', daily_budget_usd_cents: 1500, countries: ['us', 'IN'],
    rationale: 'Test the question hook.', audiences: [{ name: 'Founders', description: 'Job title founder or co-founder; interests: startups, Y Combinator' }],
    ad_groups: [{ name: 'Alive hook', audience: 'Founders', ads: [{ landing_path: '/tools/alive', primary_text: 'Will revenue pass spending before the cash runs out? Check in a minute.', headline: 'Are you default alive?' }] }]
  };
  isErr(await run('create_campaign', { ...meta, audiences: [] }));
  isErr(await run('create_campaign', { ...meta, ad_groups: [{ name: 'x', audience: 'Nobody', ads: meta.ad_groups[0].ads }] }));
  isErr(await run('create_campaign', { ...meta, ad_groups: [{ name: 'x', ads: [{ ...meta.ad_groups[0].ads[0], headline: 'h'.repeat(41) }] }] }));
  const ok = await run('create_campaign', meta);
  isOk(ok);
  assert.deepEqual((await DB.getCampaign(Number(ok.match(/#(\d+)/)[1]))).plan.countries, ['US', 'IN']);
});

test('CSV fields are escaped', () => {
  assert.equal(X.csvField('plain'), 'plain');
  assert.equal(X.csvField('a,b'), '"a,b"');
  assert.equal(X.csvField('say "hi"'), '"say ""hi"""');
  assert.equal(X.csvField('two\nlines'), '"two\nlines"');
  assert.equal(X.csvField(' padded'), '" padded"');
  assert.equal(X.csvField(null), '');
  const rows = X.parseCsv('name,notes\r\n"Acme, Inc","said ""hi""\nthen left"\r\n\r\nB,\n');
  assert.deepEqual(rows, [['name', 'notes'], ['Acme, Inc', 'said "hi"\nthen left'], ['B', '']]);
  const back = X.parseCsv(X.toCsv(['a', 'b'], [['x,1', 'y"2'], ['line\nbreak', '']]));
  assert.deepEqual(back, [['a', 'b'], ['x,1', 'y"2'], ['line\nbreak', '']]);
});

test('campaignCsv exports a paused Google Ads Editor file', async () => {
  const p = T.validateCampaign(googlePlan({ name: 'Search, "quoted" test' }));
  const id = await DB.addCampaign({ name: p.name, channel: p.channel, objective: p.objective, budget_cents: p.total_budget_usd_cents, plan: p });
  const { filename, csv, notes } = X.campaignCsv(await DB.getCampaign(id), 'google');
  assert.match(filename, new RegExp(`^monthwick-campaign-${id}-search-quoted-test-google\\.csv$`));
  const rows = X.parseCsv(csv);
  const head = rows[0];
  assert.equal(rows.length, 1 + 1 + 1 + 2 + 1); // header, campaign, ad group, 2 keywords, 1 ad
  assert.equal(rows[1][head.indexOf('Campaign')], 'Search, "quoted" test');
  assert.equal(rows[1][head.indexOf('Campaign Status')], 'Paused');
  assert.equal(rows[1][head.indexOf('Budget')], '20.00');
  assert.equal(rows[3][head.indexOf('Criterion Type')], 'Phrase');
  assert.equal(rows[5][head.indexOf('Headline 2')], 'Know your zero-cash date');
  assert.ok(rows.slice(2).every(r => ['Paused', ''].includes(r[head.indexOf('Status')]) || r[head.indexOf('Ad Group Status')] === 'Paused'));
  assert.ok(notes.some(n => /Paused/.test(n)));
  const camp = await DB.getCampaign(id);
  assert.throws(() => X.campaignCsv(camp, 'meta'), /google plan/);
});

test('finish_run stores the summary on the run', async () => {
  const runId = await DB.startRun('report', {});
  const ctx = { runId };
  isErr(await run('finish_run', { summary: '  ' }, ctx));
  isOk(await run('finish_run', { summary: 'Made 3 drafts.' }, ctx));
  assert.equal(ctx.summary, 'Made 3 drafts.');
  assert.equal((await DB.listRuns(5)).find(r => r.id === runId).summary, 'Made 3 drafts.');
});

test('startTask explains when setup has not run, and rejects unknown tasks', async () => {
  process.env.AGENT_FILE = join(mkdtempSync(join(tmpdir(), 'mw-agentfile-')), 'missing.json');
  const { startTask, TASKS } = await import('../agent/run.js');
  assert.deepEqual(Object.keys(TASKS).sort(), ['ads', 'content', 'growth', 'hottakes', 'outreach', 'plan', 'report']);
  for (const t of Object.values(TASKS)) assert.match(t.message('focus on India'), /focus on India/);
  await assert.rejects(() => startTask('dance'), /Unknown task/);
  await assert.rejects(() => startTask('content'), /npm run agent:setup/);
  assert.equal((await DB.listRuns(50)).filter(r => r.task === 'content').length, 0); // nothing recorded
});

test('facts include the growth goals; stats include visitors and the funnel', async () => {
  const facts = await run('get_platform_facts', {});
  assert.match(facts, /growth goals/i);
  assert.match(facts, /Ignition/);
  await DB.nextVisitor(); await DB.track('visitor_new'); await DB.track('tool_open', 'runway');
  const stats = JSON.parse(await run('get_platform_stats', {}));
  assert.ok(stats.public.visitors_all_time >= 1);
  assert.equal(typeof stats.internal.funnel.activation_pct_tool_opens_per_new_visitor, 'number');
});

test('list_past_runs is the agent memory and leaves out the current run', async () => {
  const a = await DB.startRun('growth', {});
  await DB.updateRun(a, { status: 'done', summary: 'Weakest step: spread. Experiment: lead with a wick card.' });
  const b = await DB.startRun('growth', {});
  const out = JSON.parse(await run('list_past_runs', { task: 'growth' }, { runId: b }));
  assert.ok(out.some(r => r.run === a && /wick card/.test(r.report)));
  assert.ok(!out.some(r => r.run === b));
});

test('threads and video drafts are checked for length and a hook', async () => {
  isErr(await run('create_draft', { channel: 'threads', body: 'x'.repeat(501) }));
  isOk(await run('create_draft', { channel: 'threads', body: 'How many months are left on your wick?' }));
  isErr(await run('create_draft', { channel: 'video', body: 'Shot 1: a candle.' }));
  isOk(await run('create_draft', { channel: 'video', title: 'Your runway is lying to you', body: 'Shot 1: a candle burning. VO: you think you have 18 months.' }));
});
