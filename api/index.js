// Vercel entry point. vercel.json sends every request that is not a static file (css, js, fonts) here,
// and the Hono app in server/index.js handles it exactly as it does on a normal server.
import { handle } from 'hono/vercel';
import app from '../server/index.js';

const h = handle(app);
export const GET = h, POST = h, PUT = h, PATCH = h, DELETE = h, HEAD = h, OPTIONS = h;
