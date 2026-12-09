// Monthwick admin: approval queue for the marketing agent, runs, prospects, ad plans, leads, sponsors.
import { TOOLS, CATS } from '/js/tools.js';
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n || 0).toLocaleString('en-US');
const usd = c => '$' + (Number(c || 0) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
const when = t => t ? new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–';
const MARK = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="#0a0a0b"/><path d="M12 11.6v6.9M7.5 18.5h9" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="square"/><rect x="10.1" y="5.1" width="3.8" height="3.8" rx=".6" fill="#ff4f00" transform="rotate(45 12 7)"/></svg>';
let TOKEN = sessionStorage.getItem('mw.admin') || '';
const state = { draftTab: 'pending' };

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.remove('on'), 2400); }
async function api(path, opts = {}) {
  const r = await fetch('/admin/api' + path, { method: opts.method || (opts.body !== undefined ? 'POST' : 'GET'), headers: { Authorization: 'Bearer ' + TOKEN, ...(opts.body !== undefined && typeof opts.body !== 'string' ? { 'content-type': 'application/json' } : {}) }, body: opts.body === undefined ? undefined : typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body) });
  if (r.status === 401) { TOKEN = ''; sessionStorage.removeItem('mw.admin'); login('That token did not work.'); throw new Error('auth'); }
  if (opts.raw) { if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Failed'); return r; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong');
  return j;
}
async function download(path, fallbackName) {
  try {
    const r = await api(path, { raw: true });
    const name = (r.headers.get('content-disposition') || '').match(/filename="([^"]+)"/)?.[1] || fallbackName;
    const url = URL.createObjectURL(await r.blob()); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  } catch (e) { if (e.message !== 'auth') toast(e.message); }
}

/* ---------- Login ---------- */
function login(msg = '') {
  $('#root').innerHTML = `<div class="login"><form class="panel" id="loginForm"><a class="brand" href="/">${MARK}Monthwick</a><h1>Admin</h1><p class="mut small">Enter the ADMIN_TOKEN from your server's .env file. It stays in this tab only.</p><label class="f"><span>Admin token</span><input class="in" type="password" name="t" autocomplete="current-password" required></label>${msg ? `<p class="small" style="color:var(--dead)">${esc(msg)}</p>` : ''}<button class="btn" type="submit">Open admin</button></form></div>`;
  $('#loginForm').addEventListener('submit', e => { e.preventDefault(); TOKEN = e.target.t.value.trim(); sessionStorage.setItem('mw.admin', TOKEN); boot(); });
  $('#loginForm [name=t]').focus();
}

/* ---------- Shell ---------- */
const NAV = [['overview', 'Overview'], ['queue', 'Approval queue'], ['agent', 'Marketing agent'], ['prospects', 'Prospects'], ['campaigns', 'Ad plans'], ['leads', 'Leads'], ['sponsors', 'Sponsors'], ['passports', 'Passports']];
function shell() {
  $('#root').innerHTML = `<div class="shell"><aside class="side"><div class="head"><a class="brand" href="/">${MARK}Monthwick</a><span class="tag">Admin</span></div><nav>${NAV.map(([id, l]) => `<a href="#${id}" data-nav="${id}">${l}<span class="v" id="badge-${id}"></span></a>`).join('')}</nav><div class="bottom"><a class="btn sm ghost" href="/" target="_blank">Open the site</a><button class="btn sm quiet" type="button" id="logout">Sign out</button></div></aside><div class="main"><div class="top"><button class="btn sm ghost sidebtn" type="button" id="sideBtn" aria-label="Menu">☰</button><div class="crumbs"><span>Admin</span><i>/</i><b id="crumb"></b></div><div class="end"><button class="btn sm ghost" type="button" id="refresh">Refresh</button></div></div><div class="page" id="page"></div></div></div>`;
  $('#logout').onclick = () => { sessionStorage.removeItem('mw.admin'); TOKEN = ''; login(); };
  $('#refresh').onclick = () => route();
  const side = open => { document.body.classList.toggle('side-open', open); $('#sideBtn').setAttribute('aria-expanded', String(open)); };
  $('#sideBtn').setAttribute('aria-expanded', 'false');
  $('#sideBtn').onclick = e => { e.stopPropagation(); side(!document.body.classList.contains('side-open')); };
  if (!shell.wired) { shell.wired = true;
  document.addEventListener('click', e => { if (document.body.classList.contains('side-open') && !e.target.closest('.side')) side(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('side-open')) { side(false); $('#sideBtn').focus(); } });
  }
}
async function route() {
  const id = (location.hash.slice(1) || 'overview');
  const view = VIEWS[id] ? id : 'overview';
  document.querySelectorAll('.side nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === view));
  $('#crumb').textContent = NAV.find(n => n[0] === view)[1];
  document.body.classList.remove('side-open'); $('#sideBtn')?.setAttribute('aria-expanded', 'false');
  $('#page').innerHTML = '<div class="empty">Loading…</div>';
  try { await VIEWS[view](); } catch (e) { if (e.message !== 'auth') $('#page').innerHTML = `<div class="banner"><span>${esc(e.message)}</span></div>`; }
}
const head = (title, sub, end = '') => `<div class="ph"><div><span class="eyebrow">Admin</span><h1>${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${end ? `<div class="end">${end}</div>` : ''}</div>`;
const card = (title, body, end = '') => `<section class="card" style="margin-bottom:16px"><div class="ch"><h2>${title}</h2>${end ? `<div class="end">${end}</div>` : ''}</div>${body}</section>`;
const table = (cols, rows, empty = 'Nothing here yet.') => rows.length ? `<div class="tbl" style="padding:6px 20px 14px"><table><thead><tr>${cols.map(c => `<th${c.r ? ' class="r"' : ''}>${c.l}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>` : `<div class="empty">${empty}</div>`;
// Traffic channels from web/js/source.js. Grouped totals first (search, AI assistants, ads...), then each channel.
const GROUPS = { search: 'Search engines', ai: 'AI assistants', ad: 'Paid ads', social: 'Social and communities', ref: 'Tagged links', site: 'Other websites', direct: 'Direct or unknown' };
function sourcesCard(rows) {
  const sum = (k, xs) => xs.reduce((a, r) => a + r[k], 0), rate = (o, a) => (a ? `${Math.round(o / a * 100)}%` : '–');
  const groups = Object.entries(GROUPS).map(([g, l]) => { const xs = rows.filter(r => r.group === g); return { l, a: sum('arrivals', xs), o: sum('opens', xs), p: sum('publishes', xs) }; }).filter(x => x.a || x.o);
  const tr = (l, a, o, p) => `<tr><td>${esc(l)}</td><td class="r">${fmt(a)}</td><td class="r">${fmt(o)}</td><td class="r">${rate(o, a)}</td><td class="r">${fmt(p)}</td></tr>`;
  const cols = [{ l: 'Channel' }, { l: 'Arrivals', r: 1 }, { l: 'Tool opens', r: 1 }, { l: 'Opens per arrival', r: 1 }, { l: 'Passports', r: 1 }];
  return card('Where visitors come from, last 30 days', table(cols, groups.map(x => tr(x.l, x.a, x.o, x.p)), 'No arrivals counted yet.') +
    (rows.length ? `<details style="padding:0 20px 14px"><summary class="mut">Every channel (ads by ref tag, e.g. ad:g-runway)</summary>${table(cols, rows.slice(0, 40).map(r => tr(r.key, r.arrivals, r.opens, r.publishes)))}</details>` : ''));
}

/* ---------- Views ---------- */
const VIEWS = {
  async overview() {
    const o = await api('/overview');
    $('#badge-queue').textContent = o.draftsPending || '';
    $('#badge-leads').textContent = o.leadsNew || '';
    const byDay = Object.fromEntries((o.toolOpenSeries || []).map(x => [x.day, x.n]));
    const series = Array.from({ length: 30 }, (_, i) => { const d = new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10); return { day: d, n: byDay[d] || 0 }; });
    const max = Math.max(1, ...series.map(x => x.n)), any = series.some(x => x.n);
    const ev = o.events30d || {};
    $('#page').innerHTML = head('Overview', 'Real numbers from this server. No cookies, no personal data in analytics.') +
      `<div class="tiles">${[['Passports', o.passports, `${o.passportsWeek} this week`], ['Passport views', o.passportViews, 'all time'], ['Tool opens', o.toolOpens30d, 'last 30 days'], ['Letter readers', o.subscribers, 'not unsubscribed'], ['New leads', o.leadsNew, `${o.leadsTotal} total`], ['Drafts to review', o.draftsPending, `${o.emailsSentToday} emails sent today`]].map(([l, v, s]) => `<div><small>${l}</small><b>${fmt(v)}</b><span>${esc(s)}</span></div>`).join('')}</div>
      <div class="tiles">${[['Visitors', o.visitors, 'all time, one per browser'], ['New visitors', ev.visitor_new, 'last 30 days'], ['Return visits', ev.visit_return, 'last 30 days'], ['Shares', ev.share, 'last 30 days'], ['Wick card views', ev.wick_view, 'last 30 days'], ['Coffee clicks', ev.coffee, (o.coffeeByPlace || []).slice(0, 2).map(x => `${x.key} ${x.n}`).join(', ') || 'last 30 days']].map(([l, v, s]) => `<div><small>${l}</small><b>${fmt(v || 0)}</b><span>${esc(s)}</span></div>`).join('')}</div>
      <div class="grid2">${card('Tool opens, last 30 days', `<div class="cb">${any ? `<div class="spark">${series.map(x => `<i title="${x.day}: ${x.n}" style="height:${x.n / max * 100}%"></i>`).join('')}</div><div class="sparkx"><span>${series[0].day.slice(5)}</span><span>peak ${fmt(max)} a day</span><span>today</span></div>` : '<p class="mut">No visits yet.</p>'}</div>`)}
      ${card('Top tools', table([{ l: 'Tool' }, { l: 'Opens', r: 1 }], (o.topTools || []).map(t => `<tr><td>${esc(t.key)}</td><td class="r">${fmt(t.n)}</td></tr>`), 'No tool opens yet.'))}</div>
      ${sourcesCard(o.sources || [])}
      ${card('Setup', `<div class="cb checklist">
        <div><span class="tag alive"><i></i>On</span><span>Admin is on.</span></div>
        <div>${o.mail ? '<span class="tag alive"><i></i>On</span><span>Email is set up: confirmations, owner alerts and approved outreach can be sent.</span>' : '<span class="tag dead"><i></i>Off</span><span>Email is off. Add <code>SMTP_URL</code>, <code>MAIL_FROM</code> and <code>MAIL_POSTAL_ADDRESS</code> to .env and restart.</span>'}</div>
        <div>${o.storage === 'temporary' ? '<span class="tag dead"><i></i>Temporary</span><span><b>No database is connected, so passports, leads and drafts are lost within minutes.</b> In Vercel open Storage, create a Turso database and connect it to this project, then redeploy.</span>' : `<span class="tag alive"><i></i>On</span><span>${o.storage === 'hosted' ? 'Hosted database connected.' : 'Database file on this server.'}</span>`}</div>
        <div>${o.hosted ? '<span class="tag"><i></i>Computer</span><span>On Vercel the marketing agent runs from your computer, because a run can take up to 30 minutes. Put the same <code>TURSO_DATABASE_URL</code> and <code>TURSO_AUTH_TOKEN</code> in your local <code>.env</code>, then run <code>npm run agent -- run content</code>. Drafts land in this queue.</span>' : o.agent ? '<span class="tag alive"><i></i>On</span><span>The marketing agent is set up.</span>' : '<span class="tag dead"><i></i>Off</span><span>The marketing agent is not set up. On the server run <code>ant auth login</code> (or set <code>ANTHROPIC_API_KEY</code>), then <code>npm run agent:setup</code>.</span>'}</div>
        <div><span class="tag"><i></i>Tip</span><span>Export readers of the weekly letter: <a class="link" href="#" id="subsCsv">subscribers.csv</a></span></div></div>`)}
      ${card('Backup', `<div class="cb" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;justify-content:space-between">
        <p class="mut small" style="margin:0;max-width:60ch">Everything in the database in one file: passports, enquiries, subscribers, sponsors, marketing and stats. To restore, load it into an empty database (<code>turso db shell &lt;name&gt; &lt; file.sql</code>).</p>
        <span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" type="button" id="backupMail"${o.mail ? '' : ' disabled title="Email is off"'}>Email me a backup now</button><button class="btn sm" type="button" id="backupBtn">Download full backup</button></span></div>
        <div class="cb checklist" style="border-top:1px solid var(--line)"><div>${o.mail
          ? `<span class="tag alive"><i></i>Weekly</span><span>Every Monday at 6:00 IST the backup is emailed to <b>${esc(o.backupTo || '')}</b>. ${o.backupSentAt ? 'Last sent ' + esc(new Date(o.backupSentAt * 1000).toLocaleString()) + '.' : 'None sent yet.'}</span>`
          : `<span class="tag dead"><i></i>Off</span><span>The weekly backup email to <b>${esc(o.backupTo || '')}</b> needs email: add <code>SMTP_URL</code> in Vercel (a Gmail app password works) and redeploy.</span>`}</div></div>`)}`;
    $('#subsCsv').onclick = e => { e.preventDefault(); download('/subscribers.csv?confirmed=1', 'subscribers.csv'); };
    $('#backupMail').onclick = async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Sending…'; try { const r = await api('/backup/email', { body: {} }); toast(`Backup sent to ${r.to}`); } catch (err) { if (err.message !== 'auth') toast(err.message); } b.disabled = false; b.textContent = 'Email me a backup now'; };
    $('#backupBtn').onclick = async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Preparing…'; await download('/backup.sql', 'monthwick-backup.sql'); b.disabled = false; b.textContent = 'Download full backup'; };
  },

  async queue() {
    const tabs = ['pending', 'approved', 'sent', 'rejected', 'failed'];
    const ds = await api('/drafts?status=' + state.draftTab);
    $('#page').innerHTML = head('Approval queue', 'Everything the marketing agent writes lands here first. Nothing is sent or posted until you approve it.') +
      `<div class="tabs" style="margin-bottom:14px">${tabs.map(t => `<button type="button" data-tab="${t}" class="${t === state.draftTab ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>` +
      card(`${ds.length} ${state.draftTab}`, ds.length ? ds.map(draftHTML).join('') : '<div class="empty">Nothing here. Run the marketing agent to get drafts.</div>');
    document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { state.draftTab = b.dataset.tab; VIEWS.queue(); });
    document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => draftAction(b));
  },

  async agent() {
    const [t, runs] = await Promise.all([api('/agent/tasks'), api('/runs')]);
    $('#page').innerHTML = head('Marketing agent', 'Works only on Monthwick\'s own marketing. It drafts posts, outreach and ad plans from real platform numbers, then stops. You approve everything in the queue.') +
      (t.hosted ? `<div class="banner"><span><b>Runs start from your computer.</b> This site is on Vercel, which stops requests long before a 30-minute agent run ends. With the hosted database settings in your local <code>.env</code>, run <code>npm run agent -- run content</code> (or plan, outreach, ads, report). Drafts appear in the queue here.</span></div>` : t.ready ? '' : `<div class="banner"><span><b>Not set up yet.</b> On the server, run <code>ant auth login</code> (or set ANTHROPIC_API_KEY), then <code>npm run agent:setup</code>. Each run costs a few dollars of Claude usage, capped per run.</span></div>`) +
      card('Start a run', `<div class="cb"><label class="f" style="margin-bottom:14px"><span>Notes for this run <span class="g">(optional)</span></span><textarea class="in" id="notes" placeholder="Focus on Indian founders this week. Mention the INR support. Target fintech sponsors."></textarea></label><div class="tasks">${t.tasks.map(x => `<div class="task"><b>${esc(x.title)}</b><p>${esc(x.description)}</p><button class="btn sm" type="button" data-run="${x.id}"${t.ready ? '' : ' disabled'}>Run <span class="ar">→</span></button></div>`).join('')}</div></div>`) +
      card('Recent runs', table([{ l: 'Run' }, { l: 'Task' }, { l: 'Status' }, { l: 'Started' }, { l: 'Cost', r: 1 }, { l: 'Summary' }], runs.map(r => `<tr><td>#${r.id}</td><td>${esc(r.task)}</td><td><span class="tag ${r.status === 'done' ? 'alive' : r.status === 'running' ? 'acc' : 'dead'}"><i></i>${esc(r.status)}</span></td><td>${when(r.started_at)}</td><td class="r">${r.cost_cents != null ? usd(r.cost_cents) : '–'}</td><td style="max-width:420px">${esc((r.summary || r.error || '').slice(0, 280))}${r.console_url ? ` <a class="link mut" href="${esc(r.console_url)}" target="_blank" rel="noopener">Open session log</a>` : ''}</td></tr>`), 'No runs yet.'), runs.some(r => r.status === 'running') ? '<span class="tag acc"><i></i>Running</span>' : '');
    document.querySelectorAll('[data-run]').forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { const r = await api('/agent/run', { body: { task: b.dataset.run, notes: $('#notes').value } }); toast(`Run #${r.runId} started. Drafts will appear in the queue.`); setTimeout(() => VIEWS.agent(), 800); }
      catch (e) { b.disabled = false; if (e.message !== 'auth') toast(e.message); }
    });
    if (runs.some(r => r.status === 'running')) setTimeout(() => { if (location.hash === '#agent') VIEWS.agent(); }, 8000);
  },

  async prospects() {
    const ps = await api('/prospects');
    $('#page').innerHTML = head('Prospects', 'Sponsors, partners, communities and press to reach. The agent only writes to people on this list, and never to anyone who opted out.') +
      `<div class="grid2">${card('Add one', `<form class="cb" id="pForm"><div class="fgrid"><label class="f"><span>Name</span><input class="in" name="name"></label><label class="f"><span>Company</span><input class="in" name="company"></label><label class="f"><span>Email</span><input class="in" name="email" type="email"></label><label class="f"><span>Website</span><input class="in" name="website" placeholder="https://"></label><label class="f"><span>Role</span><input class="in" name="role"></label><label class="f"><span>Kind</span><select class="in" name="kind"><option>sponsor</option><option>partner</option><option>community</option><option>press</option><option>founder</option></select></label><label class="f w"><span>Notes</span><input class="in" name="notes" placeholder="Why them, where you found them"></label></div><div style="margin-top:14px"><button class="btn sm" type="submit">Add prospect</button></div></form>`)}
      ${card('Import or block', `<div class="cb" style="display:grid;gap:16px"><div><p class="mut small" style="margin-bottom:10px">CSV with a header row: <code>name,email,company,website,role,kind,notes</code>. Opted-out addresses are skipped.</p><input type="file" id="csv" accept=".csv,text/csv" class="in" style="padding:6px"></div><form id="supForm" style="display:flex;gap:8px"><input class="in" name="email" type="email" placeholder="never-contact@example.com"><button class="btn sm ghost" type="submit">Never contact</button></form></div>`)}</div>` +
      card(`${ps.length} prospects`, table([{ l: 'Who' }, { l: 'Kind' }, { l: 'Website' }, { l: 'Status' }, { l: 'Added' }], ps.map(p => `<tr><td><b style="font-weight:500">${esc(p.company || p.name || p.email || '–')}</b><br><span class="mut">${esc([p.name, p.role, p.email].filter(Boolean).join(' · '))}</span></td><td>${esc(p.kind)}</td><td>${p.website ? `<a class="link" href="${esc(p.website)}" target="_blank" rel="noopener">${esc(p.website.replace(/^https?:\/\//, '').slice(0, 40))}</a>` : '–'}</td><td><span class="tag ${p.status === 'do_not_contact' ? 'dead' : p.status === 'won' ? 'alive' : ''}">${esc(p.status)}</span></td><td>${when(p.created_at)}</td></tr>`), 'No prospects yet. Add the companies you want as sponsors or partners.'));
    $('#pForm').onsubmit = async e => { e.preventDefault(); try { await api('/prospects', { body: Object.fromEntries(new FormData(e.target)) }); toast('Prospect added'); VIEWS.prospects(); } catch (err) { if (err.message !== 'auth') toast(err.message); } };
    $('#supForm').onsubmit = async e => { e.preventDefault(); try { await api('/suppress', { body: { email: e.target.email.value } }); toast('Added to the do-not-contact list'); VIEWS.prospects(); } catch (err) { if (err.message !== 'auth') toast(err.message); } };
    $('#csv').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const r = await api('/prospects/import', { body: await f.text() }); toast(`Added ${r.added}, skipped ${r.skipped}, opted out ${r.blocked}`); VIEWS.prospects(); } catch (err) { if (err.message !== 'auth') toast(err.message); } };
  },

  async campaigns() {
    const cs = await api('/campaigns');
    $('#page').innerHTML = head('Ad plans', 'Test plans written by the agent. Export a file and upload it yourself in Google Ads Editor or Meta Ads Manager. Every ad is exported paused, so nothing spends until you switch it on.') +
      (cs.length ? cs.map(planHTML).join('') : card('No plans yet', '<div class="empty">Run the agent\'s ad-plan task to get a small test plan.</div>'));
    document.querySelectorAll('[data-exp]').forEach(b => b.onclick = () => download(`/campaigns/${b.dataset.exp}/export?format=${b.dataset.fmt}`, 'campaign.csv'));
    document.querySelectorAll('[data-cs]').forEach(s => s.onchange = async () => { try { await api('/campaigns/' + s.dataset.cs, { method: 'PATCH', body: { status: s.value } }); toast('Saved'); } catch (e) { if (e.message !== 'auth') toast(e.message); } });
  },

  async leads() {
    const ls = await api('/leads');
    $('#page').innerHTML = head('Leads', 'Sponsor requests and work-with-us messages from the site.') +
      card(`${ls.length} leads`, table([{ l: 'From' }, { l: 'Kind' }, { l: 'About' }, { l: 'Received' }, { l: 'Status' }], ls.map(l => `<tr><td><b style="font-weight:500">${esc(l.name)}</b>${l.company ? ' · ' + esc(l.company) : ''}<br><a class="link mut" href="mailto:${esc(l.email)}">${esc(l.email)}</a>${l.website ? ` · <a class="link mut" href="${esc(l.website)}" target="_blank" rel="noopener">site</a>` : ''}</td><td><span class="tag ${l.kind === 'sponsor' ? 'acc' : ''}">${esc(l.kind)}</span></td><td style="max-width:460px"><b style="font-weight:500">${esc(l.topic || '')}</b><br><span class="mut">${esc(l.message || '')}</span>${l.snapshot ? `<br><span class="mut mono" style="font-size:12px">${esc(l.snapshot)}</span>` : ''}</td><td>${when(l.created_at)}</td><td><select class="in" data-ls="${l.id}" style="height:32px;width:auto">${['new', 'contacted', 'won', 'lost', 'spam'].map(s => `<option${s === l.status ? ' selected' : ''}>${s}</option>`).join('')}</select></td></tr>`), 'No leads yet.'));
    document.querySelectorAll('[data-ls]').forEach(s => s.onchange = async () => { try { await api('/leads/' + s.dataset.ls, { method: 'PATCH', body: { status: s.value } }); toast('Saved'); } catch (e) { if (e.message !== 'auth') toast(e.message); } });
  },

  async sponsors() {
    const ss = await api('/sponsors');
    $('#page').innerHTML = head('Sponsors', 'Slots shown in the workbench. One line, one link, clearly labelled as a sponsor.') +
      card('Add a sponsor', `<form class="cb" id="sForm"><div class="fgrid four"><label class="f"><span>Name</span><input class="in" name="name" required></label><label class="f"><span>Link (https)</span><input class="in" name="url" placeholder="https://" required></label><label class="f"><span>Starts on</span><input class="in" name="starts_on" type="date"></label><label class="f"><span>Ends on</span><input class="in" name="ends_on" type="date"></label><label class="f"><span>Slot</span>${`<select class="in" name="placement" required><option value="">Choose a slot</option><option value="headline">Headline (every page, $599/mo)</option><optgroup label="Category ($299/mo)">${Object.entries(CATS).map(([k, v]) => `<option value="cat:${k}">${esc(v.name || v)}</option>`).join('')}</optgroup><optgroup label="Single tool ($149/mo)">${TOOLS.map(t => `<option value="tool:${t.id}">${esc(t.n + ' ' + t.name)}</option>`).join('')}</optgroup></select>`}</label><label class="f" style="grid-column:span 3"><span>Line, up to 140 characters</span><input class="in" name="line" maxlength="140" required placeholder="Startup banking with no monthly fee."></label></div><div style="margin-top:14px;display:flex;gap:16px;align-items:center;flex-wrap:wrap"><button class="btn sm" type="submit">Add sponsor</button><label style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" name="founding"> Founding sponsor ($79/mo locked in; tool slots only; first 5)</label></div></form>`) +
      card(`${ss.length} sponsors`, table([{ l: 'Sponsor' }, { l: 'Placement' }, { l: 'Dates' }, { l: 'Views', r: 1 }, { l: 'Clicks', r: 1 }, { l: 'CTR', r: 1 }, { l: '' }], ss.map(s => `<tr><td><b style="font-weight:500">${esc(s.name)}</b><br><span class="mut">${esc(s.line)}</span></td><td class="mono" style="font-size:12.5px">${esc(s.placement)}${s.founding ? '<br><span class="tag acc">Founding $79</span>' : ''}</td><td>${s.starts_on || s.ends_on ? `${esc(s.starts_on || 'now')} to ${esc(s.ends_on || 'open')}` : 'Always on'}</td><td class="r">${fmt(s.impressions)}</td><td class="r">${fmt(s.clicks)}</td><td class="r">${s.impressions ? (s.clicks / s.impressions * 100).toFixed(1) + '%' : '–'}</td><td class="r" style="white-space:nowrap"><button class="btn sm ghost" type="button" data-sa="${s.id}" data-on="${s.active ? 0 : 1}">${s.active ? 'Pause' : 'Resume'}</button> <button class="btn sm quiet" type="button" data-sd="${s.id}">Delete</button></td></tr>`), 'No sponsors yet. Leads from the sponsor form show up under Leads.'));
    $('#sForm').onsubmit = async e => { e.preventDefault(); try { await api('/sponsors', { body: Object.fromEntries(new FormData(e.target)) }); toast('Sponsor added'); VIEWS.sponsors(); } catch (err) { if (err.message !== 'auth') toast(err.message); } };
    document.querySelectorAll('[data-sa]').forEach(b => b.onclick = async () => { await api('/sponsors/' + b.dataset.sa, { method: 'PATCH', body: { active: b.dataset.on === '1' } }); VIEWS.sponsors(); });
    document.querySelectorAll('[data-sd]').forEach(b => b.onclick = async () => { if (!confirm('Delete this sponsor?')) return; await api('/sponsors/' + b.dataset.sd, { method: 'DELETE' }); VIEWS.sponsors(); });
  },

  async passports() {
    const ps = await api('/passports');
    $('#page').innerHTML = head('Passports', 'Published Startup Passports. Founders choose what is shown; nothing here is checked by Monthwick.') +
      card(`${ps.length} most recent`, table([{ l: 'Startup' }, { l: 'Stage' }, { l: 'Verdict' }, { l: 'Views', r: 1 }, { l: 'Updated' }], ps.map(p => `<tr><td><a class="link" href="/p/${esc(p.slug)}" target="_blank" rel="noopener">${esc(p.data.n || p.slug)}</a><br><span class="mut">${esc(p.data.o || '')}</span></td><td>${esc(p.data.s || '')}</td><td>${p.data.a === 1 ? '<span class="tag alive"><i></i>Alive</span>' : p.data.a === 0 ? '<span class="tag dead"><i></i>Dead</span>' : '–'}</td><td class="r">${fmt(p.views)}</td><td>${when(p.updated_at)}</td></tr>`), 'No passports yet.'));
  }
};

/* ---------- Ad plans ---------- */
const CH = { google: 'Google Search', meta: 'Meta (Facebook, Instagram)', linkedin: 'LinkedIn', reddit: 'Reddit' };
function adHTML(a, channel) {
  const path = a.landing_path || '/';
  if (channel === 'google') return `<div class="ad"><span class="u">monthwick · ${esc(path)}</span><span class="h">${esc((a.headlines || []).slice(0, 3).join(' | '))}</span><p>${esc((a.descriptions || []).slice(0, 2).join(' '))}</p><small>${(a.headlines || []).length} headlines, ${(a.descriptions || []).length} descriptions · ${esc(a.name || '')}</small></div>`;
  return `<div class="ad"><p>${esc(a.primary_text || a.intro_text || a.body || '')}</p><b style="font-weight:500;color:var(--ink)">${esc(a.headline || '')}</b>${a.description ? `<small>${esc(a.description)}</small>` : ''}<span class="u">${esc(path)}${a.cta ? ' · ' + esc(a.cta.replace(/_/g, ' ').toLowerCase()) : ''}</span></div>`;
}
function planHTML(c) {
  const p = c.plan || {}, ch = p.channel || c.channel, groups = p.ad_groups || [];
  const aud = [].concat(p.audiences || []).map(a => typeof a === 'string' ? a : [a.name, a.description, a.locations && 'in ' + [].concat(a.locations).join(', ')].filter(Boolean).join(': ')).filter(Boolean);
  const fmts = ch === 'google' ? ['google', 'plain'] : ch === 'meta' ? ['meta', 'plain'] : ['plain'];
  const label = { google: 'Google Ads Editor CSV', meta: 'Meta CSV', plain: 'Plain CSV' };
  return card(`${esc(c.name)} <span class="tag" style="margin-left:6px">${esc(c.status)}</span>`,
    `<div class="cb"><div class="spec"><div><small>Channel</small><b>${esc(CH[ch] || ch)}</b></div><div><small>Goal</small><b>${esc(p.objective || c.objective || '–')}</b></div><div><small>Daily cap</small><b>${usd(p.daily_budget_usd_cents)}</b></div><div><small>Total cap</small><b>${usd(p.total_budget_usd_cents || c.budget_cents)}</b></div></div>
    <div class="why">${p.rationale ? `<div><span>Why this test:</span> ${esc(p.rationale)}</div>` : ''}${aud.length ? `<div><span>Who sees it:</span> ${esc(aud.join('; '))}</div>` : ''}${(p.countries || []).length ? `<div><span>Where:</span> ${esc(p.countries.join(', '))}</div>` : ''}${p.start_date ? `<div><span>Dates:</span> ${esc(p.start_date)} to ${esc(p.end_date || 'open')}</div>` : ''}${p.measurement ? `<div><span>How we judge it:</span> ${esc(p.measurement)}</div>` : ''}${p.utm_campaign ? `<div><span>Tracking tag:</span> <code>utm_campaign=${esc(p.utm_campaign)}</code></div>` : ''}</div>
    ${groups.map(g => `<div class="agroup"><h3>${esc(g.name)}</h3>${(g.keywords || []).length ? `<div class="kw">${g.keywords.map(k => `<span>${k.match === 'exact' ? `[${esc(k.text)}]` : k.match === 'phrase' ? `"${esc(k.text)}"` : esc(k.text)}</span>`).join('')}</div>` : ''}<div class="ads">${(g.ads || []).map(a => adHTML(a, ch)).join('')}</div></div>`).join('')}
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:18px">${fmts.map(f => `<button class="btn sm ${f === 'plain' ? 'ghost' : ''}" type="button" data-exp="${c.id}" data-fmt="${f}">Export ${label[f]}</button>`).join('')}<label class="mut small" style="margin-left:auto;display:flex;gap:8px;align-items:center">Status <select class="in" data-cs="${c.id}" style="width:auto;height:32px">${['draft', 'approved', 'live', 'done'].map(s => `<option${s === c.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label></div></div>`);
}

/* ---------- Drafts ---------- */
function intent(d) {
  if (d.channel === 'x') return ['Open in X', `https://x.com/intent/post?text=${encodeURIComponent(d.body)}`];
  if (d.channel === 'threads') return ['Open in Threads', `https://www.threads.net/intent/post?text=${encodeURIComponent(d.body)}`];
  if (d.channel === 'linkedin') return ['Open in LinkedIn', `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(d.body)}`];
  if (d.channel === 'reddit') { const sub = String(d.meta?.community || '').replace(/^\/?r\//i, '').trim(); return ['Open in Reddit', `https://www.reddit.com/${sub ? `r/${encodeURIComponent(sub)}/` : ''}submit?title=${encodeURIComponent(d.title || '')}&text=${encodeURIComponent(d.body)}`]; }
  return null;
}
function draftHTML(d) {
  const to = d.prospect_company || d.prospect_name;
  const len = d.channel === 'x' ? ` · ${[...d.body].length}/280` : '';
  const it = intent(d), editable = d.status === 'pending' || d.status === 'approved';
  const acts = [];
  if (d.status === 'pending') acts.push(`<button class="btn sm" type="button" data-d="approve" data-id="${d.id}">Approve</button>`, `<button class="btn sm ghost" type="button" data-d="save" data-id="${d.id}">Save edits</button>`, `<button class="btn sm quiet" type="button" data-d="reject" data-id="${d.id}">Reject</button>`);
  if (d.status === 'approved' && d.channel === 'email') acts.push(`<button class="btn sm acc" type="button" data-d="send" data-id="${d.id}">Send email</button>`);
  if (d.status === 'approved' && it) acts.push(`<a class="btn sm" href="${esc(it[1])}" target="_blank" rel="noopener">${it[0]}</a>`, `<button class="btn sm ghost" type="button" data-d="posted" data-id="${d.id}">Mark as posted</button>`);
  if (d.status === 'approved' && !it && d.channel !== 'email') acts.push(`<button class="btn sm ghost" type="button" data-d="copy" data-id="${d.id}">Copy text</button>`, `<button class="btn sm ghost" type="button" data-d="posted" data-id="${d.id}">Mark as used</button>`);
  if (d.status === 'approved') acts.push(`<button class="btn sm quiet" type="button" data-d="unapprove" data-id="${d.id}">Back to pending</button>`);
  return `<div class="draft" id="draft-${d.id}"><div class="meta"><span class="tag ${d.channel === 'email' ? 'acc' : ''}">${esc(d.channel)}</span>${d.kind ? `<span>${esc(d.kind)}</span>` : ''}${to ? `<span>to <b style="color:var(--ink);font-weight:500">${esc(to)}</b>${d.prospect_email ? '' : ''}</span>` : ''}<span>#${d.id} · ${when(d.created_at)}${len}</span></div>
    ${d.meta?.subject ? `<div><span class="mut small">Subject</span> <b style="font-weight:500;color:var(--ink)">${esc(d.meta.subject)}</b></div>` : d.title ? `<div><b style="font-weight:500;color:var(--ink)">${esc(d.title)}</b></div>` : ''}
    ${editable ? `<textarea class="in" id="body-${d.id}">${esc(d.body)}</textarea>` : `<div class="plan" style="margin:0">${esc(d.body)}</div>`}
    ${d.meta?.why || d.meta?.rationale ? `<p class="mut small">Why: ${esc(d.meta.why || d.meta.rationale)}</p>` : ''}
    ${d.error ? `<p class="err">${esc(d.error)}</p>` : ''}
    ${acts.length ? `<div class="acts">${acts.join('')}</div>` : ''}</div>`;
}
async function draftAction(b) {
  const id = b.dataset.id, act = b.dataset.d, bodyEl = $('#body-' + id), body = bodyEl ? bodyEl.value : undefined;
  b.disabled = true;
  try {
    if (act === 'approve') await api('/drafts/' + id, { method: 'PATCH', body: { status: 'approved', body } });
    else if (act === 'save') { await api('/drafts/' + id, { method: 'PATCH', body: { status: 'pending', body } }); toast('Saved'); b.disabled = false; return; }
    else if (act === 'reject') await api('/drafts/' + id, { method: 'PATCH', body: { status: 'rejected' } });
    else if (act === 'unapprove') await api('/drafts/' + id, { method: 'PATCH', body: { status: 'pending', body } });
    else if (act === 'posted') await api('/drafts/' + id, { method: 'PATCH', body: { status: 'sent' } });
    else if (act === 'copy') { await navigator.clipboard.writeText(body || ''); toast('Copied'); b.disabled = false; return; }
    else if (act === 'send') { if (body) await api('/drafts/' + id, { method: 'PATCH', body: { status: 'approved', body } }); const r = await api(`/drafts/${id}/send`, { method: 'POST', body: {} }); toast(`Sent to ${r.to}`); }
    toast(act === 'approve' ? 'Approved' : act === 'reject' ? 'Rejected' : 'Done');
    VIEWS.queue();
  } catch (e) { b.disabled = false; if (e.message !== 'auth') toast(e.message); }
}

/* ---------- Boot ---------- */
async function boot() {
  if (!TOKEN) return login();
  try { await api('/overview'); } catch (e) { if (e.message !== 'auth') { $('#root').innerHTML = `<div class="login"><div class="panel" style="padding:28px;max-width:420px"><h1 style="font-size:20px">Admin is unavailable</h1><p class="mut" style="margin-top:8px">${esc(e.message)}</p></div></div>`; } return; }
  shell(); route();
}
addEventListener('hashchange', () => { if ($('.shell')) route(); });
boot();
