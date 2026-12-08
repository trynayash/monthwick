#!/usr/bin/env node
// Command line for the Monthwick marketing agent.   npm run agent -- <command>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { parseCsv } from './exports.js';
import {
  listDrafts, getDraft, setDraftStatus, listProspects, upsertProspect, isSuppressed, suppress,
  listCampaigns, getCampaign, setCampaignStatus, listRuns, getProspect
} from '../server/db.js';

const [cmd = 'help', ...rest] = process.argv.slice(2);
const flag = name => { const i = rest.indexOf('--' + name); return i >= 0 ? (rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[i + 1] : true) : undefined; };
const positional = rest.filter((a, i) => !a.startsWith('--') && !(i > 0 && rest[i - 1].startsWith('--') && rest[i - 1] !== '--quiet'));
const say = (...a) => console.log(...a);
const short = (t, n = 90) => { const x = String(t || '').replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n - 1) + '…' : x; };
const idArg = () => { const n = Number(positional[0]); if (!Number.isInteger(n) || n <= 0) { say('Give a number, e.g. 12'); process.exit(1); } return n; };

const HELP = `Monthwick marketing agent

Set up once
  npm run agent:setup                      create the agent on your Anthropic account
  npm run agent:setup -- --update          push prompt or tool changes as a new version
  npm run agent:setup -- --sync            find or create; update only if the prompt or tools changed

Run a task (the agent drafts, you approve)
  npm run agent -- run plan                two-week plan, first week of posts drafted
  npm run agent -- run content             X, LinkedIn, community posts and a newsletter
  npm run agent -- run outreach            personalised first emails to new prospects
  npm run agent -- run ads                 small Google / Meta / LinkedIn test plans
  npm run agent -- run report              last 30 days and what to do next
  npm run agent -- run growth              daily loop: funnel scoreboard, one experiment, today's posts
  npm run agent -- run hottakes            a week of sharp, true, debate-starting posts
  add --notes "..." to steer a run, e.g. --notes "focus on Indian founders"

Review queue
  npm run agent -- queue [--status approved|sent|rejected|failed]
  npm run agent -- show <id>               full text of one draft
  npm run agent -- approve <id>            approve (social posts print a ready-to-post link)
  npm run agent -- reject <id>
  npm run agent -- posted <id>             mark a social post as posted by you
  npm run agent -- send <id>               send one approved email
  npm run agent -- send-approved           send every approved email, up to the daily cap

Prospects
  npm run agent -- prospects [--status new] [--kind sponsor]
  npm run agent -- prospects import <file.csv>   columns: name,email,company,website,role,kind,notes
  npm run agent -- suppress <email>        never contact this address again

Ads
  npm run agent -- campaigns
  npm run agent -- export <id> [google|meta|plain]   writes a CSV to data/exports/ (all Paused)
  npm run agent -- campaign <id> approved|done

History
  npm run agent -- runs
`;

function intentLink(d) {
  const text = d.body;
  if (d.channel === 'x') return `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
  if (d.channel === 'threads') return `https://www.threads.net/intent/post?text=${encodeURIComponent(text)}`;
  if (d.channel === 'linkedin') return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`;
  if (d.channel === 'reddit') {
    const sub = String(d.meta?.community || '').replace(/^\/?r\//i, '').trim();
    return `https://www.reddit.com/${sub ? `r/${encodeURIComponent(sub)}/` : ''}submit?title=${encodeURIComponent(d.title || '')}&text=${encodeURIComponent(text)}`;
  }
  return null;
}

function printDraft(d, full = false) {
  const to = d.prospect_company || d.prospect_name || (d.prospect_id ? `prospect #${d.prospect_id}` : '');
  const head = `#${d.id}  ${d.channel.padEnd(10)} ${d.status.padEnd(8)} ${to ? 'to ' + to + '  ' : ''}${d.meta?.subject ? '"' + d.meta.subject + '"' : d.title ? short(d.title, 60) : ''}`;
  say(head.trimEnd());
  if (full) {
    if (d.meta?.scheduled_for) say(`   post on ${d.meta.scheduled_for}`);
    if (d.meta?.community) say(`   for ${d.meta.community}`);
    say('\n' + d.body.split('\n').map(l => '   ' + l).join('\n') + '\n');
    if (d.meta?.notes) say(`   Note from the agent: ${d.meta.notes}`);
    if (d.error) say(`   Error: ${d.error}`);
  } else say(`   ${short(d.body)}`);
}

async function main() {
  switch (cmd) {
    case 'help': case '--help': case '-h': say(HELP); return;
    case 'setup': say('Run: npm run agent:setup'); return;

    case 'tasks': {
      const { TASKS } = await import('./run.js');
      for (const [k, t] of Object.entries(TASKS)) say(`${k.padEnd(9)} ${t.title}: ${t.description}`);
      return;
    }

    case 'run': {
      const { startTask, TASKS } = await import('./run.js');
      const task = positional[0];
      if (!task || !TASKS[task]) { say(`Which task? ${Object.keys(TASKS).join(', ')}`); process.exitCode = 1; return; }
      const notes = typeof flag('notes') === 'string' ? flag('notes') : undefined;
      const quiet = !!flag('quiet');
      let started;
      try {
        started = await startTask(task, {
          notes,
          onEvent: (kind, data) => {
            if (kind === 'session') say(`Run started. Watch it live: ${data.url}\n`);
            else if (quiet) return;
            else if (kind === 'message') say(short(data, 400));
            else if (kind === 'tool') say(`  > ${data.name}${data.input && Object.keys(data.input).length ? ' ' + short(JSON.stringify(data.input), 120) : ''}`);
            else if (kind === 'tool_result' && data.error) say(`    ${short(data.output, 200)}`);
            else if (kind === 'reconnect') say(`  (connection dropped, reconnecting, attempt ${data})`);
            else if (kind === 'error') say(`  (agent error: ${data})`);
          }
        });
      } catch (e) { say(e.message); process.exitCode = 1; return; }
      say(`Run #${started.runId}: ${TASKS[task].title}`);
      const r = await started.done;
      say(`\nRun #${r.runId} finished: ${r.status}${r.error ? ` (${r.error})` : ''}`);
      if (r.summary) say('\n' + r.summary + '\n');
      const pending = (await listDrafts({ status: 'pending', limit: 500 })).length;
      if (pending) say(`${pending} draft(s) waiting for you: npm run agent -- queue`);
      if (r.status !== 'done') process.exitCode = 1;
      return;
    }

    case 'queue': {
      const status = typeof flag('status') === 'string' ? flag('status') : 'pending';
      const rows = await listDrafts({ status, limit: 200 });
      if (!rows.length) { say(`No ${status} drafts.`); return; }
      say(`${rows.length} ${status} draft(s), newest first:\n`);
      rows.forEach(d => printDraft(d));
      say(`\nRead one: npm run agent -- show <id>    Approve: npm run agent -- approve <id>`);
      return;
    }

    case 'show': {
      const d = await getDraft(idArg());
      if (!d) { say('No such draft.'); process.exitCode = 1; return; }
      const p = d.prospect_id ? await getProspect(d.prospect_id) : null;
      if (p) Object.assign(d, { prospect_company: p.company, prospect_name: p.name });
      printDraft(d, true);
      return;
    }

    case 'approve': case 'reject': {
      const id = idArg(); const d = await getDraft(id);
      if (!d) { say('No such draft.'); process.exitCode = 1; return; }
      if (!['pending', 'approved', 'rejected'].includes(d.status)) { say(`Draft #${id} is already ${d.status}.`); return; }
      await setDraftStatus(id, cmd === 'approve' ? 'approved' : 'rejected');
      say(`Draft #${id} ${cmd === 'approve' ? 'approved' : 'rejected'}.`);
      if (cmd === 'approve') {
        const link = intentLink(d);
        if (d.channel === 'email') say(`Send it with: npm run agent -- send ${id}`);
        else if (link) say(`Post it yourself from this link, then run: npm run agent -- posted ${id}\n${link}`);
        else say(`Copy it from: npm run agent -- show ${id}   then mark it: npm run agent -- posted ${id}`);
      }
      return;
    }

    case 'posted': {
      const id = idArg(); const d = await getDraft(id);
      if (!d) { say('No such draft.'); process.exitCode = 1; return; }
      if (d.channel === 'email') { say('Emails are marked sent automatically by: npm run agent -- send <id>'); return; }
      if (d.status !== 'approved') { say(`Approve draft #${id} first.`); return; }
      await setDraftStatus(id, 'sent');
      say(`Draft #${id} marked as posted.`);
      return;
    }

    case 'send': {
      const { sendDraft } = await import('../server/mail.js');
      try { const r = await sendDraft(idArg()); say(`Sent to ${r.to}: "${r.subject}"`); }
      catch (e) { say(`Not sent: ${e.message}`); process.exitCode = 1; }
      return;
    }

    case 'send-approved': {
      const { sendDraft } = await import('../server/mail.js');
      const rows = (await listDrafts({ status: 'approved', channel: 'email', limit: 500 })).reverse();
      if (!rows.length) { say('No approved emails waiting.'); return; }
      let sent = 0;
      for (const d of rows) {
        try { const r = await sendDraft(d.id); sent++; say(`#${d.id} sent to ${r.to}`); }
        catch (e) { say(`#${d.id} not sent: ${e.message}`); if (/Daily cap|not set up|MAIL_POSTAL_ADDRESS/.test(e.message)) break; }
        await new Promise(r => setTimeout(r, 1500)); // spread sends out a little
      }
      say(`${sent} sent.`);
      return;
    }

    case 'prospects': {
      if (positional[0] === 'import') {
        const file = positional[1];
        if (!file) { say('Give a CSV file: npm run agent -- prospects import prospects.csv'); process.exitCode = 1; return; }
        const rows = parseCsv(readFileSync(resolve(file), 'utf8'));
        if (rows.length < 2) { say('The file has no rows under the header.'); process.exitCode = 1; return; }
        const head = rows[0].map(h => h.trim().toLowerCase());
        const at = k => head.indexOf(k);
        if (at('email') < 0 && at('website') < 0) { say('The header needs an email or website column.'); process.exitCode = 1; return; }
        const KINDS = ['sponsor', 'partner', 'community', 'press', 'founder'];
        let added = 0, skipped = 0, blocked = 0;
        for (const [n, r] of rows.slice(1).entries()) {
          const get = k => (at(k) >= 0 ? (r[at(k)] || '').trim() : '');
          const email = get('email').toLowerCase();
          if (email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { say(`Row ${n + 2}: "${email}" is not an email, skipped.`); skipped++; continue; }
          if (!email && !get('website')) { say(`Row ${n + 2}: no email or website, skipped.`); skipped++; continue; }
          if (email && await isSuppressed(email)) { blocked++; continue; }
          const kind = KINDS.includes(get('kind').toLowerCase()) ? get('kind').toLowerCase() : 'sponsor';
          await upsertProspect({ kind, name: get('name'), email: email || null, company: get('company'), website: get('website'), role: get('role'), notes: get('notes'), source: `import:${basename(file)}` });
          added++;
        }
        say(`${added} prospect(s) added or updated, ${skipped} skipped${blocked ? `, ${blocked} on the do-not-contact list left out` : ''}.`);
        return;
      }
      const rows = await listProspects({ status: typeof flag('status') === 'string' ? flag('status') : undefined, kind: typeof flag('kind') === 'string' ? flag('kind') : undefined, limit: 500 });
      if (!rows.length) { say('No prospects. Import some: npm run agent -- prospects import prospects.csv'); return; }
      for (const p of rows) say(`#${p.id}  ${p.status.padEnd(14)} ${p.kind.padEnd(9)} ${short(p.company || p.name || '', 30).padEnd(30)} ${p.email || p.website || ''}`);
      return;
    }

    case 'suppress': {
      const email = String(positional[0] || '').trim().toLowerCase();
      if (!email.includes('@')) { say('Give an email address.'); process.exitCode = 1; return; }
      await suppress(email, 'manual');
      say(`${email} will never be contacted again.`);
      return;
    }

    case 'campaigns': {
      const rows = await listCampaigns(100);
      if (!rows.length) { say('No campaign plans yet. Make some: npm run agent -- run ads'); return; }
      for (const c of rows) say(`#${c.id}  ${c.status.padEnd(9)} ${c.channel.padEnd(9)} $${((c.plan?.daily_budget_usd_cents || 0) / 100).toFixed(0)}/day  ${c.name}`);
      return;
    }

    case 'campaign': {
      const id = idArg(); const status = positional[1];
      if (!(await getCampaign(id))) { say('No such campaign.'); process.exitCode = 1; return; }
      if (!['draft', 'approved', 'live', 'done'].includes(status)) { say('Status must be draft, approved, live or done.'); process.exitCode = 1; return; }
      await setCampaignStatus(id, status);
      say(`Campaign #${id} is now ${status}.`);
      return;
    }

    case 'export': {
      const { campaignCsv } = await import('./exports.js');
      const id = idArg();
      try {
        const { filename, csv, notes } = campaignCsv(await getCampaign(id), positional[1]);
        mkdirSync(resolve('data/exports'), { recursive: true });
        const out = resolve('data/exports', filename);
        writeFileSync(out, csv);
        say(`Saved ${out}`);
        notes.forEach(n => say('- ' + n));
      } catch (e) { say(e.message); process.exitCode = 1; }
      return;
    }

    case 'runs': {
      const rows = await listRuns(50);
      if (!rows.length) { say('No runs yet. Try: npm run agent -- run content'); return; }
      for (const r of rows) say(`#${r.id}  ${r.started_at.slice(0, 16).replace('T', ' ')}  ${r.task.padEnd(9)} ${r.status.padEnd(15)} ${r.cost_cents != null ? '$' + (r.cost_cents / 100).toFixed(2) : ''}  ${short(r.error || r.summary || '', 70)}`);
      return;
    }

    default:
      say(`Unknown command "${cmd}".\n`); say(HELP); process.exitCode = 1;
  }
}

main();
