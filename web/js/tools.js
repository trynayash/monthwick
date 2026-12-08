// The 24 Monthwick tools. Each reads the shared profile (p), its metrics (o) and its own settings (store.S[id]).
import {
  store, esc, clamp, num, LOC, TO_USD, money, int, pct, mo, moS, today, addDays, addMo, fDate, fMon, calMon, monL, cap1, or,
  roundNice, sim, needG, maxBurn, verdict, bmBand, nextMoves, pulseScore, passData, passportUrl, passCard, RAISE_DAYS_DEFAULT,
  CONFIG, SERVER, LS, toolHref, MARK, siteBase
} from './core.js';

/* ---------- Output building blocks ---------- */
const kv = (l, v, n) => `<div class="kv"><span>${l}</span><b>${v}</b>${n ? `<small>${n}</small>` : ''}</div>`;
const kvs = a => `<div class="kvs">${a.join('')}</div>`;
const blk = (h, c) => `<div class="blk">${h ? `<h4>${h}</h4>` : ''}${c}</div>`;
const note = t => `<p class="note">${t}</p>`;
const head = (big, lead, cls = '') => `<div class="big ${cls}">${big}</div>${lead ? `<p class="lead">${lead}</p>` : ''}`;
let copyN = 0;
const copyBox = (text, label = 'Copy', title = '') => { const id = 'cp' + (++copyN); return `<div class="cbx"><div class="ch"><span>${esc(title || 'Text')}</span><button class="btn sm ghost" type="button" data-act="copy" data-id="${id}">${esc(label)}</button></div><pre id="${id}">${esc(text)}</pre></div>`; };
/** The "Default alive" website badge: plain inline-styled HTML (no script, no tracking), offered only when the
 * founder's own numbers pass the test. The link names the brand rather than a keyword, as badge links should. */
export function aliveBadge(p, o) {
  const when = today().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const label = o.s.profit === 0 ? 'Profitable' : 'Default alive';
  return `<a href="${siteBase()}/tools/alive?ref=badge" title="${esc(label)}, checked with Monthwick's free default alive calculator" style="display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:8px;background:#0a0a0b;color:#fff;font:500 13.5px system-ui,sans-serif;text-decoration:none"><span style="width:7px;height:7px;border-radius:50%;background:#35c27f"></span>${esc(label)} · ${esc(when)} · Monthwick</a>`;
}
const bars = rows => `<div class="bars">${rows.map(r => `<div class="bar"><span>${r.l}</span><div class="t"><i class="${r.c || ''}" style="width:${clamp(r.w || 0, 0, 100).toFixed(1)}%"></i></div><span class="v">${r.v}</span></div>`).join('')}</div>`;
const ticks = (id, groups) => {
  const done = store.S[id]?.done || {}; let n = 0, d = 0;
  const html = groups.map((g, gi) => `<div><div class="tick-h">${esc(g.h)}</div>${g.items.map((it, i) => { const k = gi + '.' + i; n++; if (done[k]) d++; return `<label class="tick${done[k] ? ' done' : ''}"><input type="checkbox" data-act="tick" data-t="${id}" data-k="${k}"${done[k] ? ' checked' : ''}><span>${esc(it)}</span></label>`; }).join('')}</div>`).join('');
  return { html, n, d };
};
const progress = (d, n) => `<div class="progrow"><b>${d} of ${n} done</b><span class="mut mono small">${Math.round(d / Math.max(n, 1) * 100)}%</span></div><div class="prog"><i style="width:${d / Math.max(n, 1) * 100}%"></i></div>`;
const S = () => store.S;

/* ---------- Data for growth tools ---------- */
const ANIMALS = [
  { n: 'Flies', acv: 10, need: '10 million', ch: [['Virality and referrals', 'Each user has to bring the next one; build sharing into the product itself.'], ['App stores and marketplaces', 'Rank where people already search.'], ['Short video and creators', 'Reach at near-zero cost per view.']] },
  { n: 'Mice', acv: 100, need: '1 million', ch: [['SEO and free tools', 'A free calculator, grader or template pulls searchers in for years.'], ['Communities', 'Show up where your customers already ask questions.'], ['Referral loops', 'Reward customers for every invite that pays.'], ['Founder-led social', 'Post your build and numbers in public, daily.']] },
  { n: 'Rabbits', acv: 1000, need: '100,000', ch: [['Content and SEO', 'Answer every question your buyer types into Google.'], ['Founder-led social and LinkedIn', 'Trust at scale before the first call.'], ['Integrations and partner marketplaces', "Get listed where your buyer's other tools live."], ['Low-touch sales', 'Self-serve trial with a demo on request.']] },
  { n: 'Deer', acv: 10000, need: '10,000', ch: [['Founder-led outbound', 'Hand-picked lists, personal emails, 20 a day.'], ['LinkedIn and webinars', 'Teach a well-defined buyer something useful.'], ['Partners and resellers', "Borrow someone else's trust and sales team."], ['Small industry events', 'Small rooms, real buyers.']] },
  { n: 'Elephants', acv: 100000, need: '1,000', ch: [['Account-based outbound', 'Ten accounts at a time, several contacts in each.'], ['Warm intros from investors and advisors', 'Ask for specific names, not "anyone you know".'], ['Conferences', 'Book meetings before you arrive.'], ['Paid pilots with success criteria', 'Agree in writing what success means.']] }
];
function animal(p, o) { const acvU = o.arpa * 12 * TO_USD[p.cur]; if (acvU <= 0) return null; let best = ANIMALS[0], bd = 99; for (const a of ANIMALS) { const d = Math.abs(Math.log10(acvU) - Math.log10(a.acv)); if (d < bd) { bd = d; best = a; } } return best; }
const PLANS = {
  'Founder-led outbound': [['List 100 {icp} by name, each with a reason to contact them', 'Write a four-line email with the Cold outreach tool', 'Send 20 a day, Monday to Thursday', 'Log every reply in Pocket CRM'], ['Follow up once with everyone who did not reply', 'Book 10 calls; ask about the problem before showing anything', 'Rewrite the email in the exact words prospects used', 'Send another 80'], ['Offer warm leads a paid pilot or founding-customer price', 'Ask every call for two introductions', 'Drop the segment with the lowest reply rate', 'Record a two-minute demo video'], ['Close pilots with a one-page proposal', 'Put reply, call and close rates into the Funnel tool', 'Write down what to stop doing', 'Plan next month at twice the volume on the best segment']],
  'Founder-led social': [['Pick the one platform where {icp} actually spend time', 'Rewrite your profile with your one-liner', 'Post daily: one lesson, one number, one behind-the-scenes', 'Reply to 10 posts from potential customers each day'], ['Share one real number from your passport', 'Turn your best post into a thread', 'Send 5 people who engaged something useful, not a pitch', 'Add your passport link to your profile'], ['Publish a customer story, with permission', 'Run one poll about the problem', 'Go live or post a screen-recorded demo', 'Comment daily on three bigger accounts in your niche'], ['Check which posts brought messages, not likes', 'Double down on the format that worked', 'Ask your best followers for introductions', 'Write a monthly build-in-public recap']],
  'Content and SEO': [['List 30 questions {icp} type into Google', 'Pick the 5 with buying intent', 'Write the first two answers, each under 1,200 words', 'Set up Search Console'], ['Publish two more answers', 'Build one free mini tool or template for your buyer', 'Give every page one clear call to action', 'Share each piece in one community'], ['Publish two more', 'Earn 3 links from partners or directories', 'Turn each article into three social posts', 'Email the pieces to your list'], ['See which searches show impressions', 'Make the best page deeper', "Plan next month's 8 topics", 'Add a comparison page against {alt}']],
  'Communities': [['Find 5 communities where {icp} ask for help', 'Read the rules; introduce yourself without a link', 'Answer 3 questions a day with real help', 'Save every question that matches your problem'], ['Write one deep, useful post per community', 'Offer free setup help to members who ask', 'Invite 5 active members to a call', 'Track which community sends replies'], ['Host a small live Q&A', 'Share a free template or checklist', 'Ask moderators about a sponsored post', 'Turn your answers into an FAQ page'], ['Keep the 2 best communities, drop the rest', 'Start a small group of your own for {icp}', 'Ask happy members for testimonials', 'Plan a monthly session']],
  'Partnerships': [['List 20 products {icp} already pay for', 'Pick 5 whose customers overlap but do not compete', 'Write a one-paragraph partner pitch', 'Email the founder or partner lead at each'], ['Offer a joint guide, webinar or bundle', 'Set a simple referral fee or revenue share', 'Get listed on their integrations page', 'Follow up with the rest'], ['Run the first joint webinar or email', 'Give partners a ready-to-send blurb', 'Track partner referrals in Pocket CRM', 'Approach 10 more'], ['Review which partner sent revenue', 'Deepen the best one with a joint offer', 'Drop partners who did not act', 'Plan a quarterly partner update']],
  'Launch platforms': [['Pick a launch date at least three weeks out', 'Prepare a logo, 5 screenshots and a 60-second demo', 'Line up 30 people who will actually try it', 'Write the launch post and your first comment'], ['Open a waitlist page with your passport link', 'Pre-write posts for X, LinkedIn and your newsletter', 'Draft a Show HN post with real technical detail', 'List 10 directories to submit to after launch'], ['Launch: reply to every comment within the hour', 'Share progress updates through the day', 'Message supporters one by one', 'Collect every signup in one list'], ['Email every signup within 48 hours', 'Submit to the directories', 'Write a "what we learned" post with real numbers', 'Book calls with the most engaged users']]
};
const LAUNCH = [
  { h: 'Three weeks out', items: ['Pick a Tuesday, Wednesday or Thursday launch date', 'Write your one-liner and tagline with the Positioning tool', 'Record a 60-second demo that works with the sound off', 'Make 5 screenshots, each showing one outcome', 'Set up a signup page with basic analytics'] },
  { h: 'One week out', items: ['Line up 30 or more people who will genuinely try it', 'Draft the Product Hunt description and your first comment', 'Draft a Show HN post: what it is, why, how it works', 'Pre-write the X thread and the LinkedIn post', 'Prepare a launch offer for early users'] },
  { h: 'Launch day', items: ['Go live at 12:01 am Pacific on Product Hunt', 'Post on X, LinkedIn and your newsletter in the morning', 'Post to Hacker News and two relevant communities', 'Reply to every comment within the hour', 'Message supporters personally; never ask for upvotes outright'] },
  { h: 'Three days after', items: ['Email every signup personally', 'Share real numbers: visits, signups, lessons', 'Submit to 10 directories', 'Book calls with the most active users', 'Update your passport with the new numbers'] }
];
const PULSE_TIPS = {
  energy: 'Block two mornings this week for deep work only, and protect sleep before adding hours.',
  sleep: 'Set a hard stop for work tonight and keep the phone out of the bedroom.',
  stress: 'Write down the three things you fear most and one action for each. Your runway number is a plan, not a verdict.',
  people: 'Book one call with another founder this week. 87% of founders say building is lonelier than expected; you are in the majority.',
  clarity: 'Do the CEO weekly review: one metric, three priorities, one thing to stop.'
};
const salaryDef = p => ({ USD: 90000, INR: 1800000, EUR: 65000, GBP: 55000 })[p.cur] || 90000;

/* ---------- Registry ---------- */
export const CATS = { money: 'Money', raise: 'Fundraising', grow: 'Customers', you: 'You' };
export const TOOLS = [];
// A tool built on cash, spend or revenue has nothing true to say about an empty profile: without this,
// zero spend and zero revenue read as "Not burning cash" and "Cash +". Show a prompt and a dash instead.
const CORE = ['cash', 'burn', 'mrr'];
const EMPTY_OUT = blk('', head('Add your numbers', 'Enter cash, monthly spend and monthly revenue above, and this tool fills in from them.'));
const T = o => {
  o.n = String(TOOLS.length + 1).padStart(2, '0');
  if ((o.f || []).some(f => CORE.includes(f))) {
    const { out, mini } = o;
    if (out) o.out = (p, m) => m.empty ? EMPTY_OUT : out(p, m);
    if (mini) o.mini = (p, m) => m.empty ? ['–', 'add your numbers'] : mini(p, m);
  }
  TOOLS.push(o);
};
export const tool = id => TOOLS.find(t => t.id === id);

T({ id: 'runway', cat: 'money', name: 'Runway and zero-cash date', short: 'Runway', desc: 'Months until the bank hits zero, on flat revenue and at your growth rate.', k: 'burn cash months', f: ['cash', 'burn', 'mrr', 'growth'],
  mini: (p, o) => [moS(o.flat), 'at flat revenue'],
  out(p, o) {
    if (o.net <= 0) return blk('', head('Not burning cash', `Revenue covers spend by <b>${money(-o.net)} a month</b>. Every month adds to the bank.`, 'alive'));
    const z = o.s.zero, H = Math.min(24, Math.max(12, Math.ceil(Math.min(isFinite(o.flat) ? o.flat : 24, 24)) + 3));
    const pts = o.s.pts.slice(0, H + 1), mx = Math.max(...pts.map(x => Math.abs(x.c)), 1);
    return blk('', head(moS(o.flat), `At today's revenue, the bank hits zero around <b>${fDate(o.zeroFlat)}</b>.`) + kvs([kv('Net burn', money(o.net) + '/mo'), kv('Runway, flat revenue', mo(o.flat), fMon(o.zeroFlat)), kv(`At ${pct(p.growth)} growth`, z === null ? 'Never runs out' : mo(z), z === null ? 'revenue catches spend first' : fMon(addMo(z))), kv('Lowest cash balance', money(o.s.low), o.s.profit ? `month ${o.s.lowM}` : '')])) +
      blk('Cash at the start of each month, at your growth rate', bars(pts.map(x => ({ l: monL(x.m), w: Math.abs(x.c) / mx * 100, c: x.c < 0 ? 'neg' : '', v: money(x.c, true) })))) +
      note('Investors compute runway on flat revenue. Treat the growth line as upside, not the plan.');
  } });

T({ id: 'alive', cat: 'money', name: 'Default alive check', short: 'Default alive', desc: "Will revenue pass spending before the cash runs out? Paul Graham's test, with the fix.", k: 'profit profitable dead pg paul graham', f: ['cash', 'burn', 'mrr', 'growth'],
  mini: (p, o) => [verdict(p, o).short, o.s.profit ? 'profit in month ' + o.s.profit : (o.alive ? 'already profitable' : 'cash runs out first')],
  out(p, o) {
    const v = verdict(p, o), g = needG(p), mb = maxBurn(p);
    if (o.empty) return blk('', '<p class="lead">Add cash, spend and revenue to run the test.</p>');
    let h;
    if (o.s.profit === 0) h = head(v.t, 'Revenue already covers spend. You control your own fate.', v.c);
    else if (o.alive) h = head(v.t, `At ${pct(p.growth)} a month, revenue passes spend in <b>${fMon(calMon(o.s.profit))}</b> (month ${o.s.profit}), with <b>${money(o.s.low)}</b> left at the lowest point.`, v.c) +
      kvs([kv('Growth you need', g !== null ? pct(g) + '/mo' : '–', 'to stay alive'), kv('Your safety margin', g !== null ? (p.growth - g).toFixed(1) + ' pts' : '–', 'of monthly growth'), kv('Profitable from', fMon(calMon(o.s.profit))), kv('Cash at low point', money(o.s.low, true))]);
    else {
      const short = o.s.profit !== null ? -sim(p, undefined, undefined, 120, 0).low - p.cash : null;
      h = head(v.t, `At ${pct(p.growth)} a month the cash runs out around <b>${fMon(addMo(o.s.zero))}</b>${o.s.profit !== null ? `, but revenue only catches spend in month ${o.s.profit}` : ', and revenue never catches spend at this rate'}.`, v.c);
      return blk('', h) + blk('Three ways out', kvs([kv('Grow faster', g !== null ? pct(g) + '/mo' : 'Not enough alone', `you have ${pct(p.growth)}`), kv('Or cut spend by', money(p.burn - mb) + '/mo', `to ${money(mb)}`), kv('Or raise at least', short !== null ? money(short * 1.25, true) : 'Raise and grow', 'covers the gap plus 25%')])) +
        note('Assumes spend stays flat and revenue keeps growing at your current monthly rate. Based on Paul Graham, "Default Alive or Default Dead?" (2015).');
    }
    const badge = aliveBadge(p, o);
    return blk('', h) + blk('Show it on your website', `<p class="mut small" style="margin:0 0 10px">A badge for your site or investor page. It shows this month's verdict, which you report yourself, so update it if your numbers change.</p><div class="badge-prev">${badge}</div>` + copyBox(badge, 'Copy HTML', 'HTML')) +
      note('Assumes spend stays flat and revenue keeps growing at your current monthly rate. Based on Paul Graham, "Default Alive or Default Dead?" (2015).');
  } });

T({ id: 'unit', cat: 'money', name: 'Unit economics', short: 'Unit economics', desc: 'Lifetime value, CAC ratio and payback from your price, margin and churn.', k: 'ltv cac payback arpa', f: ['mrr', 'customers', 'churn', 'cac', 'gm'],
  mini: (p, o) => [o.ltvcac ? o.ltvcac.toFixed(1) + '×' : '–', 'lifetime value to CAC'],
  out(p, o) {
    const ok = o.ltvcac >= 3 && o.payback <= 12;
    return blk('', head(o.ltvcac ? o.ltvcac.toFixed(1) + '×' : '–', ok ? 'Healthy: each customer returns well over what it costs to win them.' : 'Below the usual bar of 3× with payback under 12 months.', ok ? 'alive' : 'dead') +
      kvs([kv('Revenue per customer', money(o.arpa) + '/mo'), kv('Customer lifetime', o.life.toFixed(0) + ' months', p.churn > 0 ? `from ${pct(p.churn)} churn` : 'capped at 5 years'), kv('Lifetime value', money(o.ltv), 'gross profit'), kv('CAC payback', isFinite(o.payback) ? o.payback.toFixed(1) + ' months' : '–')])) +
      blk('Against the usual bars', bars([{ l: 'LTV:CAC', w: o.ltvcac / 6 * 100, c: o.ltvcac >= 3 ? 'pos' : 'neg', v: o.ltvcac.toFixed(1) + '× / 3×' }, { l: 'Payback', w: Math.min(o.payback, 24) / 24 * 100, c: o.payback <= 12 ? 'pos' : 'neg', v: (isFinite(o.payback) ? o.payback.toFixed(0) : '–') + ' / 12 mo' }])) +
      note('Lifetime value here is gross profit per customer: revenue × margin ÷ churn.');
  } });

T({ id: 'burnmult', cat: 'money', name: 'Burn multiple', short: 'Burn multiple', desc: 'How much cash you burn for each unit of new annual revenue.', k: 'efficiency sacks', f: ['burn', 'mrr', 'growth'],
  mini: (p, o) => [o.net <= 0 ? '0×' : isFinite(o.bm) ? o.bm.toFixed(1) + '×' : '∞', bmBand(o.bm)],
  out(p, o) {
    const bands = ['Under 1×', '1–1.5×', '1.5–2×', '2–3×', 'Over 3×'], names = ['Amazing', 'Great', 'Good', 'Suspect', 'Bad'];
    const idx = o.bm <= 0 ? 0 : o.bm < 1 ? 0 : o.bm < 1.5 ? 1 : o.bm < 2 ? 2 : o.bm < 3 ? 3 : 4;
    return blk('', head(o.net <= 0 ? '0×' : isFinite(o.bm) ? o.bm.toFixed(2) + '×' : '∞', o.net <= 0 ? 'You are not burning cash.' : `You burn <b>${money(o.net)} a month</b> to add ${money(o.nn * 12)} of annual revenue.`) +
      `<div class="scale">${bands.map((b, i) => `<div class="${i === idx ? 'on' : ''}"><b>${names[i]}</b>${b}</div>`).join('')}</div>` +
      kvs([kv('Net burn', money(o.net) + '/mo'), kv('New revenue', money(o.nn) + '/mo', 'net new MRR'), kv('New annual revenue', money(o.nn * 12), 'per month of burn')])) +
      note('Burn multiple = net burn ÷ net new annual recurring revenue. Bands from David Sacks, "The Burn Multiple" (2020).');
  } });

T({ id: 'breakeven', cat: 'money', name: 'Break-even', short: 'Break-even', desc: 'Customers you need to cover spend, and when you get there.', k: 'profitability customers', f: ['burn', 'mrr', 'customers', 'growth'],
  mini: (p, o) => [o.arpa > 0 ? int(Math.ceil(p.burn / o.arpa)) : '–', 'customers to break even'],
  out(p, o) {
    if (o.arpa <= 0) return blk('', '<p class="lead">Add revenue and paying customers to see your break-even point.</p>');
    const need = Math.ceil(p.burn / o.arpa), more = Math.max(0, need - p.customers), t = p.mrr >= p.burn ? 0 : (o.g > 0 ? Math.log(p.burn / p.mrr) / Math.log(1 + o.g) : Infinity);
    const n20 = Math.ceil(p.burn / (o.arpa * 1.2));
    return blk('', head(int(need) + ' <small>customers</small>', more ? `${int(more)} more than today at ${money(o.arpa)} each per month.` : 'You are past break-even.') +
      kvs([kv('Customers today', int(p.customers)), kv('Still to win', int(more)), kv('At current growth', isFinite(t) ? mo(t) : 'Never', isFinite(t) && t > 0 ? fMon(addMo(t)) : ''), kv('With a 20% price rise', int(n20) + ' customers', `${int(need - n20)} fewer`)])) +
      blk('Progress', bars([{ l: 'Today', w: p.customers / need * 100, c: 'pos', v: int(p.customers) }, { l: 'Needed', w: 100, v: int(need) }]));
  } });

T({ id: 'pricing', cat: 'money', name: 'Price rise test', short: 'Price test', desc: 'What a 10, 25 or 50% price rise does to revenue, even if some customers leave.', k: 'pricing price increase', f: ['mrr', 'customers'],
  l: [{ k: 'l10', l: 'Customers lost at +10%', t: 'p', u: '%', d: 3 }, { k: 'l25', l: 'Customers lost at +25%', t: 'p', u: '%', d: 8 }, { k: 'l50', l: 'Customers lost at +50%', t: 'p', u: '%', d: 20 }],
  calc(p, o) { const st = S().pricing || {}; return [[0, 0], [10, num(st.l10 ?? 3)], [25, num(st.l25 ?? 8)], [50, num(st.l50 ?? 20)]].map(([r, l]) => { const price = o.arpa * (1 + r / 100), kept = Math.round(p.customers * (1 - l / 100)); return { r, l, price, kept, mrr: price * kept }; }); },
  mini(p, o) { const rows = this.calc(p, o), best = rows.reduce((a, b) => b.mrr > a.mrr ? b : a); return [best.r ? '+' + money(best.mrr - p.mrr, true) : '+0', best.r ? `a month at +${best.r}%` : 'no gain from rises']; },
  out(p, o) {
    if (o.arpa <= 0) return blk('', '<p class="lead">Add revenue and customers to test prices.</p>');
    const rows = this.calc(p, o), best = rows.reduce((a, b) => b.mrr > a.mrr ? b : a);
    return blk('', head(best.r ? '+' + money(best.mrr - rows[0].mrr) + ' <small>a month</small>' : 'Hold price', best.r ? `Monthly revenue at a ${best.r}% rise, even after losing ${pct(best.l, 0)} of customers.` : 'With these losses, no rise beats today.')) +
      blk('Scenarios', `<div class="tbl"><table><thead><tr><th>Price change</th><th class="r">Price</th><th class="r">Customers kept</th><th class="r">Monthly revenue</th><th class="r">Change</th></tr></thead><tbody>${rows.map(x => `<tr${x === best && x.r ? ' class="hi"' : ''}><td>${x.r ? '+' + x.r + '%' : 'Today'}</td><td class="r">${money(x.price)}</td><td class="r">${int(x.kept)}</td><td class="r">${money(x.mrr)}</td><td class="r">${x.r ? (x.mrr >= rows[0].mrr ? '+' : '') + money(x.mrr - rows[0].mrr) : '–'}</td></tr>`).join('')}</tbody></table></div>`) +
      note('Customer losses are your estimate. Test a rise on new sign-ups first; existing customers can keep their price.');
  } });

T({ id: 'hire', cat: 'money', name: 'Cost of a hire', short: 'Cost of a hire', desc: 'What one more person costs per month and in months of runway.', k: 'hiring salary team', f: ['cash', 'burn', 'mrr'],
  l: [{ k: 'salary', l: 'Yearly salary', t: 'm', d: salaryDef }, { k: 'oh', l: 'Taxes and benefits', t: 'p', u: '%', d: 25 }, { k: 'n', l: 'Number of hires', t: 'n', d: 1 }],
  calc(p) { const st = S().hire || {}, sal = num(st.salary ?? salaryDef(p)), oh = num(st.oh ?? 25), n = num(st.n ?? 1); const c = sal * (1 + oh / 100) / 12 * n; const net0 = p.burn - p.mrr, net1 = net0 + c; return { c, r0: net0 > 0 ? p.cash / net0 : Infinity, r1: net1 > 0 ? p.cash / net1 : Infinity, n }; },
  mini(p) { const x = this.calc(p); return [isFinite(x.r0) ? '−' + (x.r0 - x.r1).toFixed(1) + ' mo' : money(x.c, true) + '/mo', 'runway per ' + (x.n > 1 ? x.n + ' hires' : 'hire')]; },
  out(p) {
    const x = this.calc(p);
    return blk('', head(money(x.c) + ' <small>/mo</small>', `Fully loaded cost of ${x.n} ${x.n === 1 ? 'hire' : 'hires'}.`) +
      kvs([kv('Runway today', mo(x.r0)), kv('Runway after', mo(x.r1)), kv('Runway lost', isFinite(x.r0) ? (x.r0 - x.r1).toFixed(1) + ' months' : '–'), kv('New revenue to cover it', money(x.c) + '/mo', p.mrr > 0 && p.customers > 0 ? `${int(Math.ceil(x.c / (p.mrr / p.customers)))} customers` : '')])) +
      note('Hire when the new person removes your bottleneck. If you cannot name the revenue they unlock, wait.');
  } });

T({ id: 'raiseamt', cat: 'raise', name: 'How much to raise', short: 'Round size', desc: 'Cash needed to reach your runway target at your growth rate, plus a buffer.', k: 'round size amount', f: ['cash', 'burn', 'mrr', 'growth', 'raise'],
  l: [{ k: 'months', l: 'Runway target', t: 'n', u: 'mo', d: 24 }, { k: 'extra', l: 'Extra monthly spend after the round', t: 'm', d: p => Math.round(p.burn * 0.35 / 1000) * 1000 }, { k: 'buf', l: 'Buffer', t: 'p', u: '%', d: 20 }],
  calc(p, o) { const st = S().raiseamt || {}, M = num(st.months ?? 24), ex = num(st.extra ?? Math.round(p.burn * 0.35 / 1000) * 1000), bf = num(st.buf ?? 20); let need = 0, r = p.mrr; for (let i = 0; i < M; i++) { need += Math.max(0, p.burn + ex - r); r *= 1 + o.g; } const rec = Math.max(0, need * (1 + bf / 100) - p.cash); const cov = sim(p, o.g, p.burn + ex, 120, p.cash + p.raise); return { M, ex, need, rec, cov }; },
  mini(p, o) { const x = this.calc(p, o); return [money(roundNice(x.rec), true), `for ${x.M} months`]; },
  out(p, o) {
    const x = this.calc(p, o), covM = x.cov.alive ? 'Profitable first' : mo(x.cov.zero);
    return blk('', head(money(roundNice(x.rec)), `Raise this to reach ${x.M} months with ${money(x.ex)} a month of new spend and growth continuing at ${pct(p.growth)}.`) +
      kvs([kv('Total net burn', money(x.need, true), `over ${x.M} months`), kv('Cash you have', money(p.cash, true)), kv('Your current target', money(p.raise, true)), kv('Target lasts', covM, 'with the new spend')])) +
      (p.raise > 0 && p.raise < x.rec * 0.8 ? note(`Your target of ${money(p.raise, true)} is short of what this plan needs. Raise more, spend less, or plan a bridge.`) : note('Most seed rounds aim for 18–24 months: enough to hit the milestones the next round will be priced on.'));
  } });

T({ id: 'dilution', cat: 'raise', name: 'Round planner', short: 'Round planner', desc: 'Post-money, investor stake, option pool top-up and what founders own after.', k: 'dilution cap table esop pool valuation', f: ['raise', 'pre', 'own', 'esop'],
  l: [{ k: 'pool', l: 'Pool after the round', t: 'p', u: '%', d: 10 }],
  calc(p) { const inv = p.pre + p.raise > 0 ? p.raise / (p.pre + p.raise) : 0, tgt = num(S().dilution?.pool ?? 10) / 100, e = p.esop / 100, own = p.own / 100; let T0 = (tgt - e * (1 - inv)) / (1 - e || 1); T0 = Math.max(0, T0); const X = 1 - inv - T0; return { inv, T: T0, post: p.pre + p.raise, f: own * X, pool: e * X + T0, oth: Math.max(0, 1 - own - e) * X }; },
  mini(p) { const x = this.calc(p); return [pct(x.f * 100), 'founders own after']; },
  out(p) {
    const x = this.calc(p), seg = (a, l, c) => a > 0.001 ? `<div style="width:${a * 100}%;background:${c}" title="${l} ${pct(a * 100, 1)}">${a >= 0.14 ? l + ' ' : ''}${a >= 0.05 ? pct(a * 100, 0) : ''}</div>` : '';
    const legend = a => `<div class="mut small" style="display:flex;flex-wrap:wrap;gap:4px 16px;margin:-6px 0 14px">${a.filter(s => s[0] > 0.001).map(s => `<span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${s[2]};margin-right:6px"></i>${s[1]} ${pct(s[0] * 100, 1)}</span>`).join('')}</div>`;
    const before = [[p.own / 100, 'Founders', '#0a0a0b'], [p.esop / 100, 'Pool', '#66686f'], [Math.max(0, 1 - p.own / 100 - p.esop / 100), 'Others', '#9a9ca3']];
    const after = [[x.f, 'Founders', '#0a0a0b'], [x.pool, 'Pool', '#66686f'], [x.oth, 'Others', '#9a9ca3'], [x.inv, 'New investors', '#ff4f00']];
    const bar = a => `<div class="own">${a.map(s => seg(...s)).join('')}</div>`;
    return blk('', head(pct(x.f * 100), `Founders' combined stake after raising <b>${money(p.raise)}</b> at ${money(p.pre)} pre-money.`) +
      kvs([kv('Post-money', money(x.post, true)), kv('New investors', pct(x.inv * 100)), kv('Pool top-up', pct(x.T * 100), 'from existing holders'), kv('Founder dilution', ((p.own / 100 - x.f) * 100).toFixed(1) + ' pts')])) +
      blk('Ownership before and after', `<div class="mut small">Before</div>${bar(before)}${legend(before)}<div class="mut small">After</div>${bar(after)}${legend(after)}`) +
      note('Assumes the pool top-up happens before the money comes in (the usual "pre-money pool"), so only existing holders are diluted by it. Negotiate pool size with a hiring plan.');
  } });

T({ id: 'safe', cat: 'raise', name: 'SAFE converter', short: 'SAFE converter', desc: 'What a post-money SAFE converts into at your next priced round.', k: 'safe cap discount convertible note yc', f: ['pre'],
  l: [{ k: 'amt', l: 'SAFE amount', t: 'm', d: p => roundNice(p.raise * 0.25) || 250000 }, { k: 'cap', l: 'Post-money valuation cap', t: 'm', d: p => roundNice(p.pre * 0.75) || 6000000 }, { k: 'disc', l: 'Discount', t: 'p', u: '%', d: 20 }, { k: 'next', l: 'Next round pre-money', t: 'm', d: p => roundNice(p.pre * 1.5) || 12000000 }],
  calc(p) { const st = S().safe || {}, a = num(st.amt ?? (roundNice(p.raise * 0.25) || 250000)), c = num(st.cap ?? (roundNice(p.pre * 0.75) || 6000000)), d = num(st.disc ?? 20) / 100, n = num(st.next ?? (roundNice(p.pre * 1.5) || 12000000)); const conv = nx => { const dv = nx * (1 - d); const v = c > 0 ? Math.min(c, dv || c) : dv; return { v, by: c > 0 && c <= dv ? 'cap' : 'discount', own: v > 0 ? a / v : 0 }; }; return { a, c, d, n, conv }; },
  mini(p) { const x = this.calc(p), r = x.conv(x.n); return [pct(r.own * 100), 'SAFE holder owns']; },
  out(p) {
    const x = this.calc(p), r = x.conv(x.n);
    const sc = [0.5, 1, 2].map(k => ({ k, nx: x.n * k, ...x.conv(x.n * k) }));
    return blk('', head(pct(r.own * 100, 2), `The SAFE converts at an effective <b>${money(r.v, true)}</b> valuation, set by the <b>${r.by}</b>.`) +
      kvs([kv('Invested', money(x.a, true)), kv('Cap', money(x.c, true)), kv('Discount price', money(x.n * (1 - x.d), true)), kv("Investor's effective discount", pct((1 - r.v / x.n) * 100, 0), 'vs next round')])) +
      blk('If the next round is priced differently', `<div class="tbl"><table><thead><tr><th>Next round pre-money</th><th class="r">Converts at</th><th>Set by</th><th class="r">SAFE owns</th></tr></thead><tbody>${sc.map(s => `<tr${s.k === 1 ? ' class="hi"' : ''}><td>${money(s.nx, true)}</td><td class="r">${money(s.v, true)}</td><td>${s.by}</td><td class="r">${pct(s.own * 100, 2)}</td></tr>`).join('')}</tbody></table></div>`) +
      note('Approximation for a post-money SAFE (the standard YC form): ownership ≈ amount ÷ the lower of the cap and the discounted round valuation. Have a lawyer check real documents.');
  } });

T({ id: 'timeline', cat: 'raise', name: 'When to start raising', short: 'Raise timeline', desc: 'Work back from your zero-cash date to the day your raise has to begin.', k: 'fundraising timeline date', f: ['cash', 'burn', 'mrr'],
  l: [{ k: 'days', l: 'Days a round takes', t: 'n', u: 'days', d: RAISE_DAYS_DEFAULT }, { k: 'buf', l: 'Cushion before zero', t: 'n', u: 'mo', d: 3 }],
  mini: (p, o) => [o.startBy ? o.startBy.toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }) : 'No rush', o.startBy ? (o.days > 0 ? `start raising, ${o.days} days` : 'start now') : 'not burning'],
  out(p, o) {
    if (!o.startBy) return blk('', head('No deadline', 'You are not burning cash, so you can raise when the terms suit you.', 'alive'));
    const st = o.days > 0 ? o.startBy : today(), D = o.raiseDays;
    const ph = [['Prepare', 0.15, 'Deck, data room, 60–100 target investors, warm intro paths'], ['Outreach', 0.15, 'Send intros and cold emails in one tight batch so meetings stack up'], ['First meetings', 0.25, 'Pitch, send your passport and monthly update, track every investor in Pocket CRM'], ['Partner meetings and term sheet', 0.3, 'Push for decisions, create a deadline, compare terms'], ['Diligence and close', 0.15, 'Answer questions from the data room, sign, wire']];
    let t = 0;
    const rows = ph.map(([n, w, d]) => { const a = addDays(t * D, st); t += w; return `<tr><td><b style="font-weight:500">${n}</b><br><span class="mut small">${d}</span></td><td class="r">${fDate(a)}</td><td class="r">${fDate(addDays(t * D - 1, st))}</td></tr>`; }).join('');
    return blk('', head(o.days > 0 ? fDate(o.startBy) : 'Start now', o.days > 0 ? `Start your raise in <b>${o.days} days</b> to close with ${o.buf} months of cash to spare.` : `You are ${-o.days} days past the safe start date. Start this week and look at cutting spend.`, o.days <= 0 ? 'dead' : '') +
      kvs([kv('Zero-cash date', fDate(o.zeroFlat), 'flat revenue'), kv('A round takes', D + ' days', 'median seed, Carta'), kv('Cushion', o.buf + ' months')])) +
      blk('Your raise, phase by phase', `<div class="tbl"><table><thead><tr><th>Phase</th><th class="r">Starts</th><th class="r">Ends</th></tr></thead><tbody>${rows}</tbody></table></div>`) +
      note("Timeline drag is the number one fundraising complaint among founders: 37% of mentions in an analysis of 4,690 founder posts (Seedforge, 2026), which cites Carta's 142-day median seed round.");
  } });

T({ id: 'update', cat: 'raise', name: 'Investor update writer', short: 'Investor update', desc: 'A monthly update drafted from your live numbers. Add wins and asks, then copy.', k: 'investor update email monthly', f: ['name', 'mrr', 'growth', 'customers', 'cash', 'burn', 'founder'],
  l: [{ k: 'wins', l: 'Wins this month (one per line)', t: 'area', w: 1, ex: 'Signed 31 new stores, best month yet\nLaunched offline billing for stores with bad internet' }, { k: 'lows', l: 'Challenges', t: 'area', w: 1, ex: 'Two large distributors stalled in procurement' }, { k: 'asks', l: 'Asks', t: 'area', w: 1, ex: 'Intros to owners of hardware chains with 5+ stores\nA fractional CFO for 4 hours a month' }],
  mini: () => ['Draft ready', "from this month's numbers"],
  text(p, o) {
    const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean).map(x => '• ' + x).join('\n');
    const get = k => sVal(this, this.l.find(l => l.k === k)), v = verdict(p, o), mon = today().toLocaleDateString(LOC(), { month: 'long', year: 'numeric' });
    const section = (title, k, hint) => `${title}\n${lines(get(k)) || `• [${hint}]`}`;
    const custs = p.customers > 0 ? `${int(p.customers)} paying customers` : '';
    const short = [`${money(p.mrr)} monthly revenue (${p.growth >= 0 ? '+' : ''}${pct(p.growth)} month on month)`, custs, isFinite(o.flat) ? mo(o.flat) + ' of runway at flat revenue' : 'cash-flow positive'].filter(Boolean).join(', ');
    const nums = [`• Monthly revenue: ${money(p.mrr)} (${pct(p.growth)} growth)`, p.customers > 0 ? `• Paying customers: ${int(p.customers)}${p.churn > 0 ? ` (${pct(p.churn)} monthly churn)` : ''}` : '', `• Net burn: ${money(Math.max(0, o.net))} a month`, `• Cash: ${money(p.cash)}`, `• ${v.t}${o.s.profit > 0 && o.alive ? `: profitable by ${fMon(calMon(o.s.profit))} at current growth` : ''}`].filter(Boolean).join('\n');
    return `Subject: ${or(p.name, 'Our')} update, ${mon}\n\nHi all,\n\nIn short: ${short}.\n\nNumbers\n${nums}\n\n${section('Wins', 'wins', 'add your wins this month')}\n\n${section('Challenges', 'lows', 'add what is hard right now')}\n\n${section('Asks', 'asks', 'add one or two specific asks')}\n\nOur one-page snapshot: ${passportUrl(passData(p, o))}\n\nThanks,\n${or(p.founder, '')}`;
  },
  out(p, o) { return blk('', copyBox(this.text(p, o), 'Copy update', 'Email')) + note('Founders say the worst part of raising is starting from zero with every investor. Monthly updates mean they already know you when you start.'); } });

T({ id: 'deck', cat: 'raise', name: 'Pitch deck outline', short: 'Deck outline', desc: 'Twelve slides with your numbers already written in. Copy into any deck tool.', k: 'pitch deck slides', f: ['name', 'oneLiner', 'icp', 'problem', 'alt', 'benefit', 'raise', 'pre'],
  slides(p, o) {
    const a = animal(p, o), x = tool('raiseamt').calc(p, o);
    const cov = sim(p, o.g, p.burn + x.ex, 120, p.cash + p.raise);
    return [['Title', `${or(p.name, 'Your startup')}`, or(p.oneLiner, 'What you do, in one line')], ['Problem', 'The pain', `${cap1(or(p.icp, 'Your customers'))} ${or(p.problem, 'have a costly problem')}. Open with one real customer story.`], ['Solution', `${or(p.name, 'We')} fixes it`, `${or(p.name, 'We')} lets them ${or(p.benefit, 'get the outcome they want')}.`], ['Why now', 'What changed', 'The shift in technology, rules or behaviour that makes this possible today.'], ['Product', "Show, don't tell", 'Three screenshots, each with one outcome as its caption.'], ['Traction', `${money(p.mrr, true)} monthly revenue`, `Growing ${pct(p.growth)} a month, ${int(p.customers)} paying customers, ${pct(p.churn)} monthly churn.`], ['Business model', `${money(o.arpa)} per customer a month`, `Lifetime value ${o.ltvcac ? o.ltvcac.toFixed(1) + '×' : '–'} the cost to acquire; payback ${isFinite(o.payback) ? o.payback.toFixed(0) : '–'} months.`], ['Market', 'Bottom-up size', `Count the ${or(p.icp, 'customers')} you can reach × ${money(o.arpa * 12)} a year each.`], ['Competition', `vs ${or(p.alt, "today's workaround")}`, 'A 2×2 on the two things your customers care about most.'], ['Go-to-market', a ? a.ch[0][0] : 'Your first channel', a ? `${a.n}-sized deals: ${a.ch[0][1]}` : 'How you win the next 1,000 customers.'], ['Team', `${int(p.team)} people`, 'Why this team wins: unfair insight, shipped proof.'], ['The ask', `Raising ${money(p.raise, true)}`, `At ${money(p.pre, true)} pre-money. ${cov.alive ? 'Gets us to profitability.' : `About ${mo(cov.zero)} of runway with planned hires.`}`]];
  },
  mini: () => ['12 slides', 'outlined from your numbers'],
  out(p, o) {
    const s = this.slides(p, o);
    return blk('Slides', `<div class="slides">${s.map((x, i) => `<div class="slide"><small>${String(i + 1).padStart(2, '0')} · ${esc(x[0])}</small><b>${esc(x[1])}</b><p>${esc(x[2])}</p></div>`).join('')}</div>`) +
      blk('As text', copyBox(s.map((x, i) => `${i + 1}. ${x[0]}: ${x[1]}\n   ${x[2]}`).join('\n'), 'Copy outline', 'Outline'));
  } });

T({ id: 'passport', cat: 'raise', name: 'Startup Passport', short: 'Passport', desc: 'One shareable page with the numbers you choose. Link, preview card and website badge.', k: 'share link profile badge card one pager', f: ['name', 'oneLiner', 'stage'],
  l: [{ k: 'rev', l: 'Show revenue', t: 'sel', o: ['Yes', 'No'], d: 'Yes' }, { k: 'gr', l: 'Show growth', t: 'sel', o: ['Yes', 'No'], d: 'Yes' }, { k: 'cu', l: 'Show customers', t: 'sel', o: ['Yes', 'No'], d: 'Yes' }, { k: 'rw', l: 'Show runway', t: 'sel', o: ['Yes', 'No'], d: 'Yes' }, { k: 'al', l: 'Show default alive', t: 'sel', o: ['Yes', 'No'], d: 'Yes' }, { k: 'ra', l: 'Show the raise', t: 'sel', o: ['Yes', 'No'], d: 'Yes' }],
  mini: () => ['1 link', 'instead of 30 retellings'],
  out(p, o) {
    const d = passData(p, o), url = passportUrl(d), alive = d.a === 1, pub = LS.get('pass', null);
    const badge = `<a href="${url}" style="display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border-radius:8px;background:#0a0a0b;color:#fff;font:500 13.5px system-ui,sans-serif;text-decoration:none"><span style="width:7px;height:7px;border-radius:50%;background:${alive ? '#35c27f' : '#ff4f00'}"></span>${alive ? 'Default alive' : esc(or(p.name, 'Our startup'))} · ${esc(CONFIG.brand)} passport</a>`;
    const tweet = `${or(p.name, 'Our startup')}: ${or(p.oneLiner, '')}\n${d.r != null ? money(d.r, true) + ' MRR' : ''}${d.g != null ? ', +' + pct(d.g) + '/mo' : ''}${alive ? '. Default alive.' : ''}\n${url}`;
    const publish = SERVER ? `<div class="banner" style="margin:0 0 14px">${pub?.slug ? `<span>Published at <b class="mono">/p/${esc(pub.slug)}</b>. Changes here are not live until you update it.</span><span class="end"><button class="btn sm" type="button" data-act="publish">Update live passport</button></span>` : `<span><b>Get a short link</b> with a preview card for X, LinkedIn and WhatsApp.</span><span class="end"><button class="btn sm acc" type="button" data-act="publish">Publish passport</button></span>`}</div>` : '';
    return blk('', passCard(d)) +
      blk('Share', publish + `<div class="shortlink" style="max-width:none;margin:0"><code>${esc(url)}</code><button type="button" data-act="copytext" data-text="${esc(url)}">Copy link</button></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><a class="btn sm ghost" href="https://x.com/intent/post?text=${encodeURIComponent(tweet)}" target="_blank" rel="noopener" data-track="share" data-key="x">Post on X</a><a class="btn sm ghost" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener" data-track="share" data-key="linkedin">Share on LinkedIn</a><a class="btn sm ghost" href="https://wa.me/?text=${encodeURIComponent(tweet)}" target="_blank" rel="noopener" data-track="share" data-key="whatsapp">WhatsApp</a><button class="btn sm quiet" type="button" data-act="preview">Preview as an investor</button></div>${SERVER ? '' : '<p class="mut small" style="margin-top:10px">This link carries the numbers inside it. Change them here and send a new link.</p>'}`) +
      blk('Card image for X and LinkedIn', `<button class="btn sm ghost" type="button" data-act="card">Draw card image</button><div id="cardOut" style="margin-top:12px"></div>`) +
      blk('Website badge', `<div class="badge-prev">${badge}</div>` + copyBox(badge, 'Copy HTML', 'HTML'));
  } });

T({ id: 'channel', cat: 'grow', name: 'Channel finder', short: 'Channel finder', desc: "The acquisition channels that fit your price point, from Christoph Janz's animal sizes.", k: 'acquisition marketing distribution gtm', f: ['mrr', 'customers'],
  l: [{ k: 'mkt', l: 'You sell to', t: 'sel', o: ['Businesses', 'Consumers'], d: 'Businesses' }],
  mini: (p, o) => { const a = animal(p, o); return [a ? a.n : '–', a ? a.ch[0][0] : 'add revenue and customers']; },
  out(p, o) {
    const a = animal(p, o); if (!a) return blk('', '<p class="lead">Add revenue and paying customers to size your deals.</p>');
    const acv = o.arpa * 12, tgt = p.cur === 'INR' ? 1e8 : 1e6, b2c = (S().channel?.mkt || 'Businesses') === 'Consumers';
    return blk('', head(a.n, `Your yearly revenue per customer is about <b>${money(acv)}</b>. To build a $100M company at this size you need roughly ${a.need} customers, so the channel has to match.`) +
      kvs([kv('Yearly value per customer', money(acv)), kv(`Customers for ${money(tgt, true)} a year`, int(Math.ceil(tgt / acv))), kv('Customers today', int(p.customers))])) +
      blk('Channels that fit, best first', `<div class="moves">${a.ch.map((c, i) => `<div class="move${i === 0 ? ' u' : ''}"><span class="n">${i + 1}</span><div><b>${esc(c[0])}</b><p>${esc(c[1])}</p></div></div>`).join('')}</div>${b2c && a.acv >= 1000 ? '<p class="mut small" style="margin-top:10px">Consumer products at this price usually need a sales assist or financing; check that your price fits a consumer budget.</p>' : ''}<div style="margin-top:14px"><a class="btn sm" href="${toolHref('plan30')}">Turn this into a 30-day plan <span class="ar">→</span></a></div>`) +
      note('Animal sizes from Christoph Janz, "Five ways to build a $100 million business" (2014). Currency converted at rough rates.');
  } });

T({ id: 'plan30', cat: 'grow', name: '30-day distribution sprint', short: '30-day sprint', desc: 'Four weeks of tasks for one channel, written for your customer. Tick as you go.', k: 'growth plan customers sprint', f: ['icp', 'alt'],
  l: [{ k: 'ch', l: 'Channel', t: 'sel', o: Object.keys(PLANS), d: 'Founder-led outbound' }],
  groups(p) { const ch = S().plan30?.ch || 'Founder-led outbound', fill = s => s.replace('{icp}', or(p.icp, 'your customers')).replace('{alt}', or(p.alt, 'the alternative')); return (PLANS[ch] || PLANS['Founder-led outbound']).map((w, i) => ({ h: 'Week ' + (i + 1), items: w.map(fill) })); },
  mini(p) { const t = ticks('plan30', this.groups(p)); return [t.d + '/' + t.n, 'sprint tasks done']; },
  out(p) { const t = ticks('plan30', this.groups(p)); return blk('', progress(t.d, t.n) + t.html) + note('One channel, done properly for 30 days, beats five channels done badly. Ticks save in this browser.'); } });

T({ id: 'goal', cat: 'grow', name: 'Revenue goal planner', short: 'Revenue goal', desc: 'Work back from a revenue target to customers, calls and messages per week.', k: 'target mrr goal outreach', f: ['mrr', 'customers', 'churn'],
  l: [{ k: 'tgt', l: 'Target monthly revenue', t: 'm', d: p => roundNice(p.mrr * 2) || 10000 }, { k: 'mo', l: 'In how many months', t: 'n', u: 'mo', d: 6 }, { k: 'reply', l: 'Messages that get a call', t: 'p', u: '%', d: 8 }, { k: 'close', l: 'Calls that become customers', t: 'p', u: '%', d: 20 }],
  calc(p, o) { const st = S().goal || {}, tgt = num(st.tgt ?? (roundNice(p.mrr * 2) || 10000)), M = Math.max(1, num(st.mo ?? 6)), rep = num(st.reply ?? 8) / 100, cl = num(st.close ?? 20) / 100; const arpa = o.arpa || 1, tc = Math.ceil(tgt / arpa), avg = (p.customers + tc) / 2, lost = avg * p.churn / 100 * M, gross = Math.max(0, tc - p.customers + lost), perMo = gross / M, calls = cl > 0 ? perMo / cl : 0, msgs = rep > 0 ? calls / rep : 0, g = p.mrr > 0 ? ((tgt / p.mrr) ** (1 / M) - 1) * 100 : 0; return { tgt, M, tc, lost, gross, perMo, perWk: perMo / 4.345, calls, msgs, perDay: msgs / 21.7, g }; },
  mini(p, o) { const x = this.calc(p, o); return [Math.ceil(x.perWk) + ' / week', 'new customers needed']; },
  out(p, o) {
    const x = this.calc(p, o);
    return blk('', head(Math.ceil(x.perWk) + ' <small>customers a week</small>', `To reach ${money(x.tgt)} a month in ${x.M} months you need ${int(x.tc)} customers, replacing about ${int(x.lost)} lost to churn along the way.`) +
      kvs([kv('Growth needed', pct(x.g) + '/mo', `you have ${pct(p.growth)}`), kv('New customers a month', int(Math.ceil(x.perMo))), kv('Calls a month', int(Math.ceil(x.calls))), kv('Messages each workday', int(Math.ceil(x.perDay)))])) +
      blk('The funnel you need', bars([{ l: 'Messages', w: 100, v: int(Math.ceil(x.msgs)) + '/mo' }, { l: 'Calls', w: x.msgs ? x.calls / x.msgs * 100 : 0, v: int(Math.ceil(x.calls)) + '/mo' }, { l: 'Customers', w: x.msgs ? x.perMo / x.msgs * 100 : 0, c: 'pos', v: int(Math.ceil(x.perMo)) + '/mo' }])) +
      note('Swap in your real reply and close rates once Pocket CRM has a few weeks of data.');
  } });

T({ id: 'funnel', cat: 'grow', name: 'Funnel maths', short: 'Funnel', desc: 'Visitors to sign-ups to paying customers, and the revenue each step adds.', k: 'conversion website signup trial', f: ['mrr', 'customers'],
  l: [{ k: 'vis', l: 'Visitors a month', t: 'n', d: 8000 }, { k: 'sign', l: 'Visitors who sign up', t: 'p', u: '%', d: 4 }, { k: 'act', l: 'Sign-ups who get value', t: 'p', u: '%', d: 40 }, { k: 'paid', l: 'Active users who pay', t: 'p', u: '%', d: 25 }],
  calc(p, o) { const st = S().funnel || {}, v = num(st.vis ?? 8000), s = num(st.sign ?? 4) / 100, a = num(st.act ?? 40) / 100, pd = num(st.paid ?? 25) / 100; const su = v * s, ac = su * a, pa = ac * pd; return { v, su, ac, pa, add: pa * o.arpa, rate: v ? pa / v : 0 }; },
  mini(p, o) { const x = this.calc(p, o); return [int(x.pa) + ' / mo', 'new paying customers']; },
  out(p, o) {
    const x = this.calc(p, o), g = tool('goal').calc(p, o), needV = x.rate > 0 ? g.perMo / x.rate : 0;
    return blk('', head(int(x.pa) + ' <small>new customers a month</small>', `Adding about <b>${money(x.add)}</b> of monthly revenue. Overall, ${pct(x.rate * 100, 2)} of visitors become customers.`) +
      kvs([kv('Visitors for your goal', int(Math.ceil(needV)) + '/mo', `to hit ${Math.ceil(g.perMo)} new customers a month`), kv('If activation doubles', int(x.pa * 2) + '/mo', 'often cheaper than doubling traffic')])) +
      blk('Each step', bars([{ l: 'Visitors', w: 100, v: int(x.v) }, { l: 'Sign-ups', w: x.v ? x.su / x.v * 100 : 0, v: int(x.su) }, { l: 'Active', w: x.v ? x.ac / x.v * 100 : 0, v: int(x.ac) }, { l: 'Paying', w: x.v ? x.pa / x.v * 100 : 0, c: 'pos', v: int(x.pa) }])) +
      note('Every step multiplies. Fixing the step with the lowest rate usually costs less than buying more traffic.');
  } });

T({ id: 'coldemail', cat: 'grow', name: 'Cold outreach writer', short: 'Cold outreach', desc: "Short email, LinkedIn note and follow-up, written in your customer's words.", k: 'cold email dm outbound linkedin sales', f: ['founder', 'name', 'icp', 'problem', 'benefit'],
  l: [{ k: 'who', l: 'Prospect first name', t: 'text', ex: 'Ravi' }, { k: 'co', l: 'Their company', t: 'text', ex: 'Sharma Hardware' }],
  mini: () => ['3 scripts', 'written for your customer'],
  out(p) {
    const val = k => sVal(this, this.l.find(l => l.k === k)), who = or(val('who'), 'there'), co = or(val('co'), 'your team'), nm = or(p.name, 'our product'), icp = or(p.icp, 'teams like yours'), pr = or(p.problem, 'struggle with this'), bn = or(p.benefit, 'fix it fast'), me = or(p.founder, '');
    const email = `Subject: ${co} and ${pr.split(' ').slice(0, 4).join(' ')}?\n\nHi ${who},\n\nMost ${icp} I speak to ${pr}. ${nm} helps them ${bn}.\n${p.customers > 0 ? `${int(p.customers)} businesses already use it every day.\n` : ''}\nWorth 15 minutes next week to see if it fits ${co}?\n\n${me}\n${nm}`;
    const li = `Hi ${who}, I'm building ${nm} for ${icp}. Curious how ${co} handles this: many ${pr}. Would value your take.`;
    const fu = `Hi ${who}, bumping this in case it got buried. If it isn't a priority right now, just say so and I won't follow up again.\n\n${me}`;
    return blk('', copyBox(email, 'Copy', 'Cold email') + copyBox(li, 'Copy', `LinkedIn note · ${li.length}/300`) + copyBox(fu, 'Copy', 'Follow-up · four days later')) +
      note('One ask per message, under 100 words, no attachments. Log each send in Pocket CRM.');
  } });

T({ id: 'crm', cat: 'grow', name: 'Pocket CRM', short: 'Pocket CRM', desc: 'A five-column pipeline that lives in your browser. Ten seconds per deal.', k: 'pipeline deals sales leads kanban', f: [],
  mini: () => { const d = S().crm?.deals || [], W = [0.1, 0.25, 0.5, 1, 0]; return [money(d.reduce((a, x) => a + (x.st < 3 ? num(x.v) * W[x.st] : 0), 0), true) + '/mo', 'weighted open pipeline']; },
  out() {
    const L = ['Lead', 'Talking', 'Trial', 'Won', 'Lost'], W = [0.1, 0.25, 0.5, 1, 0], d = S().crm?.deals || [];
    const open = d.filter(x => x.st < 3), won = d.filter(x => x.st === 3);
    return blk('', kvs([kv('Open deals', int(open.length)), kv('Open pipeline', money(open.reduce((a, x) => a + num(x.v), 0)) + '/mo'), kv('Weighted', money(open.reduce((a, x) => a + num(x.v) * W[x.st], 0)) + '/mo', '10 / 25 / 50% by stage'), kv('Won', money(won.reduce((a, x) => a + num(x.v), 0)) + '/mo')]).replace('class="kvs"', 'class="kvs" style="margin-top:0;border-top:0"')) +
      blk('Add a deal', `<div class="g3"><label class="f"><span>Company</span><input class="in" id="crmN" placeholder="e.g. Metro Fasteners"></label><label class="f"><span>Monthly value</span><input class="in" id="crmV" inputmode="decimal" placeholder="120"></label><label class="f"><span>Next step</span><input class="in" id="crmX" placeholder="Demo Thursday"></label></div><button class="btn sm" type="button" data-act="crm-add">Add to Lead</button>`) +
      blk('Pipeline', `<div class="lanes">${L.map((l, s) => { const ds = d.map((x, i) => ({ ...x, i })).filter(x => x.st === s); return `<div class="lane"><h5><span>${l}</span><span>${ds.length}</span></h5>${ds.map(x => `<div class="deal"><b>${esc(x.n)}</b><span class="num">${money(num(x.v))}/mo</span><span class="mut">${esc(x.x || '')}</span><div class="row">${s > 0 ? `<button type="button" data-act="crm-mv" data-i="${x.i}" data-d="-1" aria-label="Move back">←</button>` : ''}${s < 4 ? `<button type="button" data-act="crm-mv" data-i="${x.i}" data-d="1" aria-label="Move forward">→</button>` : ''}<button type="button" data-act="crm-del" data-i="${x.i}" aria-label="Delete deal">×</button></div></div>`).join('')}</div>`; }).join('')}</div>`) +
      (store.sample ? note('Sample deals shown. Delete them and add your own; everything stays in this browser.') : note('Deals are saved in this browser only.'));
  } });

T({ id: 'oneliner', cat: 'grow', name: 'Positioning and headlines', short: 'Positioning', desc: 'A positioning statement, five headlines, a bio and a 30-second pitch.', k: 'one-liner tagline copy messaging', f: ['name', 'icp', 'problem', 'alt', 'category', 'benefit'],
  l: [{ k: 'diff', l: 'What makes you different', t: 'text', w: 1, ex: "works at the counter, offline, in the store's own language" }],
  mini: () => ['5 headlines', 'from your positioning'],
  out(p) {
    const nm = or(p.name, 'Your startup'), icp = or(p.icp, 'your customers'), pr = or(p.problem, 'have a costly problem'), alt = or(p.alt, 'the old way'), cat = or(p.category, 'tool'), bn = or(p.benefit, 'get results'), df = or(sVal(this, this.l[0]), 'is built for them');
    const pos = `For ${icp} who ${pr}, ${nm} is a ${cat} that helps them ${bn}. Unlike ${alt}, ${nm} ${df}.`;
    const heads = [cap1(bn) + '.', `The ${cat} built for ${icp}.`, `${cap1(icp)} ${pr}. Not anymore.`, `${nm}: ${bn}, without ${alt}.`, p.customers > 0 ? `Why ${int(p.customers)} ${icp} switched from ${alt}.` : `Built with ${icp}, for ${icp}.`];
    const one = `${nm} helps ${icp} ${bn}.`;
    const bio = `${one} ${p.customers > 0 ? int(p.customers) + '+ customers.' : ''}`.slice(0, 160);
    const pitch = `${cap1(icp)} ${pr}. Today they rely on ${alt}. ${nm} is a ${cat} that lets them ${bn}. ${p.customers > 0 ? `${int(p.customers)} customers pay us ${money(p.mrr)} a month, growing ${pct(p.growth)} a month. ` : ''}We ${df}.`;
    return blk('', copyBox(pos, 'Copy', 'Positioning statement') + copyBox(heads.map((h, i) => `${i + 1}. ${h}`).join('\n'), 'Copy', 'Headlines') + copyBox(one, 'Copy', 'One-liner') + `<div style="margin:10px 0 12px"><button class="btn sm ghost" type="button" data-act="use-one" data-text="${esc(one)}">Use as my one-liner</button></div>` + copyBox(bio, 'Copy', `Bio · ${bio.length}/160`) + copyBox(pitch, 'Copy', '30-second pitch'));
  } });

T({ id: 'launch', cat: 'grow', name: 'Launch day kit', short: 'Launch kit', desc: 'Three weeks out to three days after: Product Hunt, Hacker News, X and LinkedIn.', k: 'product hunt launch hacker news', f: [],
  mini: () => { const t = ticks('launch', LAUNCH); return [t.d + '/' + t.n, 'launch steps done']; },
  out() { const t = ticks('launch', LAUNCH); return blk('', progress(t.d, t.n) + t.html) + note("Follow each platform's rules. Asking for upvotes can get a launch removed; ask people to try it and comment instead."); } });

T({ id: 'pulse', cat: 'you', name: 'Founder pulse', short: 'Founder pulse', desc: 'A two-minute weekly check-in on energy, sleep, stress, people and clarity.', k: 'burnout mental health wellbeing lonely', f: [],
  mini: () => { const h = S().pulse?.hist || []; return [(h.length ? h[h.length - 1].v : pulseScore()) + '/100', 'last check-in']; },
  out() {
    const q = S().pulse || {}, dims = [['energy', 'Energy'], ['sleep', 'Sleep'], ['stress', 'Stress'], ['people', 'Support around you'], ['clarity', 'Clarity on priorities']];
    const sc = pulseScore(q), h = (q.hist || []).slice(-8);
    const low = dims.map(([k]) => [k, k === 'stress' ? 6 - num(q[k] ?? 3) : num(q[k] ?? 3)]).sort((a, b) => a[1] - b[1])[0][0];
    return blk('This week', dims.map(([k, l]) => `<div class="rng"><label for="pl-${k}">${l}</label><input type="range" id="pl-${k}" min="1" max="5" step="1" value="${num(q[k] ?? 3)}" data-s="${k}"><b>${num(q[k] ?? 3)}</b></div>`).join('') + '<p class="mut small" style="margin-top:6px">1 is low, 5 is high. For stress, 5 means very stressed.</p>') +
      blk('', head(sc + ' <small>/ 100</small>', `<b>One thing for this week:</b> ${PULSE_TIPS[low]}`, sc < 50 ? 'dead' : 'alive') + `<div style="margin-top:16px"><button class="btn sm" type="button" data-act="pulse-save">Save this week's check-in</button></div>`) +
      blk('Recent weeks', h.length ? bars(h.map(x => ({ l: new Date(x.d + 'T12:00').toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }), w: x.v, c: x.v < 50 ? 'neg' : 'pos', v: x.v + '/100' }))) : '<p class="mut">No check-ins yet.</p>') +
      note('Private to this browser. In a 2026 survey 87% of founders said building a company was lonelier than expected. If you are struggling, talk to someone you trust or a professional.');
  } });

T({ id: 'weekly', cat: 'you', name: 'CEO weekly review', short: 'Weekly review', desc: 'One metric, three priorities, one thing to stop, plus your next moves.', k: 'priorities planning review okr', f: ['mrr', 'growth'],
  l: [{ k: 'metric', l: 'The one metric this week', t: 'text', ex: 'New stores signed' }, { k: 'p1', l: 'Priority 1', t: 'text', ex: 'Close the 3 trial stores' }, { k: 'p2', l: 'Priority 2', t: 'text', ex: 'Send December investor update' }, { k: 'p3', l: 'Priority 3', t: 'text', ex: 'Book 10 calls with hardware chains' }, { k: 'stop', l: 'Stop doing', t: 'text', w: 1, ex: 'Custom features for single stores' }],
  mini: () => ['1 page', 'this week on one page'],
  out(p, o) {
    const g = k => or(sVal(this, this.l.find(l => l.k === k)), '–'), mv = nextMoves(p, o);
    const t = `CEO review, week of ${fDate(today())}\n\nThe metric: ${g('metric')}\nRevenue: ${money(p.mrr)} a month (${pct(p.growth)} growth) · ${verdict(p, o).t}\n\nPriorities\n1. ${g('p1')}\n2. ${g('p2')}\n3. ${g('p3')}\n\nStop doing: ${g('stop')}\n\nWhat the numbers say\n${mv.map((x, i) => `${i + 1}. ${x.t}: ${x.d}`).join('\n')}`;
    return blk('', copyBox(t, 'Copy review', 'Your week on one page'));
  } });

/* ---------- Settings values for a tool ---------- */
// A field with an example (ex) is the founder's own words: empty until they type, and the example is only a hint,
// except while the Counterly sample is showing.
export function sVal(t, l) {
  const st = store.S[t.id] || {};
  if (st[l.k] !== undefined) return st[l.k];
  if (l.ex !== undefined) return store.sample ? l.ex : '';
  return typeof l.d === 'function' ? l.d(store.P, store.m) : l.d;
}

/* ---------- Passport card image (canvas, 1200×630) ---------- */
export async function drawCard(d) {
  try { await document.fonts?.ready; } catch (e) {}
  const W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const font = (w, s, m) => `${w} ${s}px ${m ? '"Geist Mono", ui-monospace, monospace' : '"Geist", system-ui, sans-serif'}`;
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#f7f7f8'; for (let i = 0; i < W; i += 16) for (let j = 0; j < H; j += 16) { x.fillStyle = '#ececee'; x.fillRect(i, j, 1.4, 1.4); }
  x.fillStyle = '#ffffff'; x.fillRect(48, 48, W - 96, H - 96); x.strokeStyle = '#e7e7ea'; x.lineWidth = 2; x.strokeRect(48, 48, W - 96, H - 96);
  x.fillStyle = '#ff4f00'; x.fillRect(88, 98, 10, 10);
  x.fillStyle = '#66686f'; x.font = font(500, 20, 1); x.fillText(((d.s ? d.s + ' · ' : '') + 'STARTUP PASSPORT').toUpperCase(), 110, 108);
  x.fillStyle = '#0a0a0b'; x.font = font(600, 84); x.fillText(String(d.n || 'Your startup').slice(0, 22), 84, 196);
  x.font = font(400, 28); x.fillStyle = '#66686f';
  const words = String(d.o || '').split(' '); let line = '', y = 244;
  for (const w of words) { if (x.measureText(line + w).width > 760 && line) { x.fillText(line, 88, y); line = ''; y += 38; if (y > 290) break; } line += w + ' '; }
  if (y <= 290) x.fillText(line, 88, y);
  const cells = [];
  const c = ['USD', 'INR', 'EUR', 'GBP'].includes(d.c) ? d.c : 'USD';
  if (d.r != null) cells.push(['MONTHLY REVENUE', money(num(d.r), true, c)]);
  if (d.g != null) cells.push(['GROWTH', '+' + pct(num(d.g)) + '/mo']);
  if (d.u != null) cells.push(['CUSTOMERS', num(d.u).toLocaleString(LOC(c))]);
  if (d.w != null) cells.push(['RUNWAY', num(d.w) < 0 ? 'Cash +' : num(d.w).toFixed(1) + ' mo']);
  const cw = (W - 96) / Math.max(cells.slice(0, 4).length, 1);
  x.fillStyle = '#e7e7ea'; x.fillRect(48, 360, W - 96, 2);
  cells.slice(0, 4).forEach((k, i) => { const cx = 48 + i * cw; if (i) { x.fillStyle = '#e7e7ea'; x.fillRect(cx, 362, 2, 150); } x.fillStyle = '#66686f'; x.font = font(500, 18, 1); x.fillText(k[0], cx + 40, 410); x.fillStyle = '#0a0a0b'; x.font = font(500, 50); x.fillText(k[1], cx + 40, 474); });
  x.fillStyle = '#e7e7ea'; x.fillRect(48, 512, W - 96, 2);
  x.fillStyle = '#f7f7f8'; x.fillRect(50, 514, W - 100, H - 48 - 516);
  x.fillStyle = '#0a0a0b'; x.font = font(600, 24); x.fillText(CONFIG.brand, 118, 560);
  x.fillStyle = '#0a0a0b'; x.fillRect(84, 540, 24, 24); x.fillStyle = '#ff4f00'; x.fillRect(97, 543, 8, 8);
  x.fillStyle = '#66686f'; x.font = font(500, 18, 1); x.textAlign = 'right'; x.fillText('FREE FOUNDER WORKBENCH · NO SIGN-UP', W - 88, 558);
  if (d.a != null) {
    x.textAlign = 'center'; const t = d.a === 1 ? 'DEFAULT ALIVE' : 'DEFAULT DEAD'; x.font = font(600, 20, 1); const tw = x.measureText(t).width + 56;
    x.fillStyle = d.a === 1 ? '#e8f5ee' : '#fdeeec'; const bx = W - 88 - tw; x.beginPath(); x.roundRect ? x.roundRect(bx, 84, tw, 44, 22) : x.rect(bx, 84, tw, 44); x.fill();
    x.fillStyle = d.a === 1 ? '#0b7a4b' : '#d42e1c'; x.beginPath(); x.arc(bx + 24, 106, 5, 0, 7); x.fill(); x.fillText(t, bx + tw / 2 + 10, 113);
  }
  return cv.toDataURL('image/png');
}
export { MARK };
