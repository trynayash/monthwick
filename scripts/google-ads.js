// Writes Google Ads Editor import files from marketing/google-ads/plan.js.
// Import in Google Ads Editor: Account > Import > From file, review the preview, then Post. All rows are Paused.
import { writeFileSync } from 'node:fs';
import { CAMPAIGNS, LOCATIONS, NEGATIVES, SITE } from '../marketing/google-ads/plan.js';

const csv = rows => rows.map(r => r.map(v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n') + '\n';
export const finalUrl = g => `${SITE}${g.path}?ref=${g.ref}`;

export function files() {
  const camps = [['Campaign', 'Campaign Type', 'Campaign Status', 'Budget', 'Budget type', 'Bid Strategy Type', 'Networks', 'Languages', 'Location']];
  for (const c of CAMPAIGNS) for (const loc of LOCATIONS) camps.push([c.name, 'Search', 'Paused', c.budget.toFixed(2), 'Daily', c.bidding, 'Google search', 'en', loc]);
  const groups = [['Campaign', 'Ad Group', 'Ad Group Status', 'Max CPC']];
  const kws = [['Campaign', 'Ad Group', 'Keyword', 'Criterion Type', 'Status', 'Final URL']];
  const ads = [['Campaign', 'Ad Group', 'Ad type', 'Status', 'Final URL', 'Path 1', 'Path 2', ...Array.from({ length: 15 }, (_, i) => `Headline ${i + 1}`), ...Array.from({ length: 4 }, (_, i) => `Description ${i + 1}`)]];
  for (const c of CAMPAIGNS) {
    for (const g of c.groups) {
      groups.push([c.name, g.name, 'Paused', c.maxCpc.toFixed(2)]);
      for (const [k, m] of g.keywords) kws.push([c.name, g.name, k, m, 'Paused', finalUrl(g)]);
      const h = [...g.headlines, ...Array(15 - g.headlines.length).fill('')], d = [...g.descriptions, ...Array(4 - g.descriptions.length).fill('')];
      ads.push([c.name, g.name, 'Responsive search ad', 'Paused', finalUrl(g), g.paths[0] || '', g.paths[1] || '', ...h, ...d]);
    }
    for (const n of NEGATIVES) kws.push([c.name, '', n, 'Campaign Negative Phrase', 'Enabled', '']);
  }
  return { 'campaigns.csv': csv(camps), 'ad-groups.csv': csv(groups), 'keywords.csv': csv(kws), 'ads.csv': csv(ads) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const [name, body] of Object.entries(files())) writeFileSync(new URL(`../marketing/google-ads/${name}`, import.meta.url), body);
  console.log('Wrote marketing/google-ads/*.csv. Import them in Google Ads Editor; every campaign is Paused.');
}
