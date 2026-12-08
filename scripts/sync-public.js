// Copies the workbench's static files (styles, scripts, fonts, admin script) into public/ so the
// CDN serves them. Runs before `next dev` and `next build`.
import { cpSync, rmSync, mkdirSync } from 'node:fs';

for (const dir of ['css', 'js', 'fonts']) {
  rmSync(`public/${dir}`, { recursive: true, force: true });
  cpSync(`web/${dir}`, `public/${dir}`, { recursive: true });
}
mkdirSync('public/admin', { recursive: true });
cpSync('web/admin/admin.js', 'public/admin/admin.js');
console.log('Workbench assets copied to public/');
