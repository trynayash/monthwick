// Everything that is not the landing page (the API, the workbench and its 24 tools, passport and
// wick pages, share images, the admin) is served by the Hono app in server/index.js.
import type { Hono } from 'hono';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

let app: Promise<Hono> | undefined;
function load(): Promise<Hono> {
  process.env.MW_EMBEDDED = '1';
  return (app ??= import('../../server/index.js').then((m: { default: Hono }) => m.default));
}

async function handler(request: Request): Promise<Response> {
  return (await load()).fetch(request);
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE, handler as HEAD, handler as OPTIONS };
