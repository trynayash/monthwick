// Turns a saved campaign plan into a file a person uploads to the ad platform themselves.
// Every campaign, ad group and ad is exported as Paused, so importing the file never starts spending:
// someone has to review it in the ad platform and switch it on.

/** RFC 4180 field: quoted when it holds a comma, quote, line break or edge spaces. */
export function csvField(v) {
  const t = v == null ? '' : String(v);
  return /[",\r\n]|^\s|\s$/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
}
/** Reads CSV text into rows of strings (quotes, doubled quotes and line breaks inside quotes handled). */
export function parseCsv(text) {
  const rows = []; let row = [], field = '', q = false;
  const s = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"') { if (s[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some(v => v.trim() !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some(v => v.trim() !== '')) rows.push(row);
  return rows;
}

export const toCsv = (header, rows) => [header, ...rows].map(r => r.map(csvField).join(',')).join('\r\n') + '\r\n';

const dollars = cents => (cents / 100).toFixed(2);
const fileSlug = t => String(t || 'campaign').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'campaign';
const META_OBJECTIVE = { traffic: 'Outcome Traffic', leads: 'Outcome Leads', awareness: 'Outcome Awareness' };
const MATCH = { exact: 'Exact', phrase: 'Phrase', broad: 'Broad' };

function google(c, p) {
  const H = 15, D = 4;
  const header = ['Campaign', 'Campaign Type', 'Networks', 'Budget', 'Budget type', 'Campaign Status', 'Start Date', 'End Date',
    'Ad Group', 'Ad Group Status', 'Keyword', 'Criterion Type', 'Ad type', 'Status',
    ...Array.from({ length: H }, (_, i) => `Headline ${i + 1}`), ...Array.from({ length: D }, (_, i) => `Description ${i + 1}`), 'Final URL'];
  const blank = () => Array(header.length).fill('');
  const col = name => header.indexOf(name);
  const rows = [];
  const camp = blank();
  Object.assign(camp, { [col('Campaign')]: p.name, [col('Campaign Type')]: 'Search', [col('Networks')]: 'Google search', [col('Budget')]: dollars(p.daily_budget_usd_cents),
    [col('Budget type')]: 'Daily', [col('Campaign Status')]: 'Paused', [col('Start Date')]: p.start_date || '', [col('End Date')]: p.end_date || '' });
  rows.push(camp);
  for (const g of p.ad_groups) {
    const grp = blank();
    Object.assign(grp, { [col('Campaign')]: p.name, [col('Ad Group')]: g.name, [col('Ad Group Status')]: 'Paused' });
    rows.push(grp);
    for (const k of g.keywords || []) {
      const r = blank();
      Object.assign(r, { [col('Campaign')]: p.name, [col('Ad Group')]: g.name, [col('Keyword')]: k.text, [col('Criterion Type')]: MATCH[k.match] || 'Broad', [col('Status')]: 'Paused' });
      rows.push(r);
    }
    for (const a of g.ads) {
      const r = blank();
      Object.assign(r, { [col('Campaign')]: p.name, [col('Ad Group')]: g.name, [col('Ad type')]: 'Responsive search ad', [col('Status')]: 'Paused', [col('Final URL')]: a.final_url });
      (a.headlines || []).slice(0, H).forEach((h, i) => { r[col(`Headline ${i + 1}`)] = h; });
      (a.descriptions || []).slice(0, D).forEach((d, i) => { r[col(`Description ${i + 1}`)] = d; });
      rows.push(r);
    }
  }
  return toCsv(header, rows);
}

function meta(c, p) {
  const header = ['Campaign Name', 'Campaign Status', 'Campaign Objective', 'Buying Type', 'Ad Set Name', 'Ad Set Run Status', 'Ad Set Daily Budget',
    'Ad Set Time Start', 'Ad Set Time Stop', 'Countries', 'Age Min', 'Age Max', 'Ad Name', 'Ad Status', 'Title', 'Body', 'Link Description', 'Link', 'Call to Action'];
  const rows = [];
  const perSet = Math.max(100, Math.floor(p.daily_budget_usd_cents / p.ad_groups.length));
  for (const g of p.ad_groups) for (const a of g.ads) {
    rows.push([p.name, 'PAUSED', META_OBJECTIVE[p.objective] || 'Outcome Traffic', 'AUCTION', g.name, 'PAUSED', dollars(perSet),
      p.start_date || '', p.end_date || '', (p.countries || []).join(', '), p.age_min ?? '', p.age_max ?? '',
      a.name, 'PAUSED', a.headline || '', a.primary_text || '', a.description || '', a.final_url, a.cta || 'LEARN_MORE']);
  }
  return toCsv(header, rows);
}

function plain(c, p) {
  const header = ['Campaign', 'Channel', 'Objective', 'Daily budget (USD)', 'Total budget (USD)', 'Ad group', 'Audience', 'Ad', 'Headline', 'Text', 'Call to action', 'Final URL'];
  const rows = [];
  for (const g of p.ad_groups) for (const a of g.ads) {
    rows.push([p.name, p.channel, p.objective, dollars(p.daily_budget_usd_cents), dollars(p.total_budget_usd_cents), g.name, g.audience || (g.keywords || []).map(k => k.text).join('; '),
      a.name, a.headline || (a.headlines || []).join(' | '), a.primary_text || a.intro_text || a.body || (a.descriptions || []).join(' | '), a.cta || '', a.final_url]);
  }
  return toCsv(header, rows);
}

/**
 * @param {{ id:number, name:string, channel:string, plan:object }} campaign  a row from getCampaign()
 * @param {'google'|'meta'|'plain'} [format]  defaults to the campaign's own platform (plain for LinkedIn and Reddit)
 * @returns {{ filename: string, csv: string, notes: string[] }}
 */
export function campaignCsv(campaign, format) {
  if (!campaign) throw new Error('Campaign not found');
  const p = campaign.plan && campaign.plan.ad_groups ? campaign.plan : null;
  if (!p) throw new Error('This campaign has no ad plan to export');
  const fmt = format || (p.channel === 'google' ? 'google' : p.channel === 'meta' ? 'meta' : 'plain');
  if (!['google', 'meta', 'plain'].includes(fmt)) throw new Error('Format must be google, meta or plain');
  if (fmt === 'google' && p.channel !== 'google') throw new Error(`Campaign #${campaign.id} is a ${p.channel} plan. Export it as ${p.channel === 'meta' ? 'meta' : 'plain'}.`);
  if (fmt === 'meta' && p.channel !== 'meta') throw new Error(`Campaign #${campaign.id} is a ${p.channel} plan. Export it as ${p.channel === 'google' ? 'google' : 'plain'}.`);
  const csv = fmt === 'google' ? google(campaign, p) : fmt === 'meta' ? meta(campaign, p) : plain(campaign, p);
  const notes = [
    'Everything is exported as Paused. Review it in the ad platform, then switch it on yourself.',
    fmt === 'google' ? 'Google Ads Editor: Account > Import > From file, review the changes, then Post.' : null,
    fmt === 'meta' ? 'Meta Ads Manager: Export & import > Import ads in bulk. Interests are not in the file; set them from the audience notes below.' : null,
    fmt === 'plain' ? `Enter these ads in ${p.channel === 'linkedin' ? 'LinkedIn Campaign Manager' : p.channel === 'reddit' ? 'Reddit Ads' : 'the ad platform'} by hand.` : null,
    ...(p.audiences || []).map(a => `Audience "${a.name}": ${a.description}`),
    p.rationale ? `Why and when to stop: ${p.rationale}` : null
  ].filter(Boolean);
  return { filename: `monthwick-campaign-${campaign.id}-${fileSlug(p.name)}-${fmt}.csv`, csv, notes };
}
