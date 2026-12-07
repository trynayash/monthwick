// Vercel build: copy the static assets (css, js, fonts, admin script) to static/ so Vercel's CDN serves them.
// The HTML pages are left out on purpose: the server renders them, adding live meta tags and server mode.
import { cpSync, rmSync, mkdirSync } from 'node:fs';

const OUT = 'static';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/admin`, { recursive: true });
for (const dir of ['css', 'js', 'fonts']) cpSync(`web/${dir}`, `${OUT}/${dir}`, { recursive: true });
cpSync('web/admin/admin.js', `${OUT}/admin/admin.js`);
console.log('Static assets copied to static/');
