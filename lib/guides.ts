// Typed view of the tool guides in web/js/guides.js (shared with the Hono server, which renders them
// into each /tools/:id page). Used by the /tools hub, /methodology and the AI discovery files.
import * as G from '../web/js/guides.js';
import { TOOLS, type Tool } from './tools.ts';

export interface Guide {
  kw: string; title: string; h1: string; desc: string; lead: string;
  formula?: [string, string][]; steps?: [string, string][];
  example?: { setup: string; lines: string[]; takeaway: string };
  read?: [string, string][]; faq: [string, string][]; sources: [string, string][]; related: string[]; reading?: [string, string][];
}
export const GUIDES = G.GUIDES as unknown as Record<string, Guide>;
export const guideFor = (id: string): Guide | undefined => GUIDES[id];
export const toolsWithGuides = (): (Tool & { g: Guide })[] => TOOLS.flatMap(t => { const g = GUIDES[t.id]; return g ? [{ ...t, g }] : []; });

export const SITE = (process.env.BASE_URL || 'https://www.monthwick.cv').replace(/\/$/, '');
/** Official profiles for Organization.sameAs, comma-separated in SAME_AS. Empty until the profiles exist. */
export const SAME_AS = (process.env.SAME_AS || '').split(',').map(s => s.trim()).filter(s => /^https:\/\//.test(s));
export const ORG = { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Monthwick', alternateName: 'monthwick.cv', url: `${SITE}/`, logo: `${SITE}/icon.png`, email: 'yashsuthar.dev@gmail.com', description: 'Monthwick makes a free, no-sign-up workbench of 24 connected tools for startup founders: runway, default alive, fundraising and growth.', ...(SAME_AS.length ? { sameAs: SAME_AS } : {}) };
export const ld = (o: unknown): string => JSON.stringify(o).replace(/</g, '\\u003c');
