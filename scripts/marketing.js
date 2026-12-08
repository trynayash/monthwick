// Renders the launch creatives in marketing/assets/ from the real product.
//   npm run marketing            images only
//   npm run marketing -- --video images plus the launch videos (needs ffmpeg)
// It starts the site on a spare port with a throwaway database, photographs the live instrument, next moves and
// passport, then screenshots every card in marketing/studio/cards.html at its exact size.
// Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium). It is not a dependency
// of the site, so production installs stay small.
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Playwright is not installed. Run: npm i -D playwright && npx playwright install chromium'); process.exit(1); }

const ROOT = resolve(import.meta.dirname, '..'), STUDIO = join(ROOT, 'marketing/studio'), OUT = join(ROOT, 'marketing/assets'), SHOTS = join(STUDIO, 'shots');
const PORT = 8799, SITE = `http://localhost:${PORT}`, VIDEO = process.argv.includes('--video');
const tmp = mkdtempSync(join(tmpdir(), 'mw-marketing-'));
Object.assign(process.env, { DB_PATH: join(tmp, 'm.db'), BASE_URL: 'https://www.monthwick.cv', NODE_ENV: 'production', APP_SECRET: 'render-only' });
const app = (await import('../server/index.js')).default;
const { serve } = await import('@hono/node-server');
const { serveStatic } = await import('@hono/node-server/serve-static');
const server = serve({ fetch: app.fetch, port: PORT });
for (const d of [OUT, SHOTS]) mkdirSync(d, { recursive: true });

const browser = await chromium.launch();
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 1. Product photographs ---------- */
async function shots() {
  const d = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await d.goto(SITE, { waitUntil: 'networkidle' });
  await d.addStyleTag({ content: '.chip{display:none!important}.tilt{transform:none!important}' });
  await d.locator('#inst').screenshot({ path: join(SHOTS, 'instrument.png') });
  await d.locator('#movesWin').screenshot({ path: join(SHOTS, 'moves.png') });
  await d.locator('#passDemo .pcard').screenshot({ path: join(SHOTS, 'passport.png') });
  await d.close();
  const m = await browser.newPage({ viewport: { width: 460, height: 900 }, deviceScaleFactor: 3, reducedMotion: 'reduce' });
  await m.goto(SITE, { waitUntil: 'networkidle' });
  await m.locator('#inst').screenshot({ path: join(SHOTS, 'instrument-m.png') });
  await m.locator('#inst .inst-out').screenshot({ path: join(SHOTS, 'verdict-m.png') });
  await m.close();
  writeFileSync(join(SHOTS, 'wick-card.png'), Buffer.from(await (await fetch(`${SITE}/og/w/9.8-alive.png`)).arrayBuffer()));
  writeFileSync(join(OUT, 'logo-512.png'), Buffer.from(await (await fetch(`${SITE}/icon.png`)).arrayBuffer()));
  writeFileSync(join(OUT, 'link-preview-1200x630.png'), Buffer.from(await (await fetch(`${SITE}/og/default.png`)).arrayBuffer()));
}

/* ---------- 2. Cards ---------- */
async function cards() {
  const p = await browser.newPage({ viewport: { width: 1700, height: 2000 }, deviceScaleFactor: 1 });
  await p.goto(pathToFileURL(join(STUDIO, 'cards.html')).href, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const ids = await p.locator('.cv').evaluateAll(els => els.map(e => e.dataset.id));
  for (const id of ids) await p.locator(`[data-id="${id}"]`).screenshot({ path: join(OUT, id + '.png') });
  await p.close();
  return ids;
}

/* ---------- 3. Launch video: the real site, typed live ----------
   Frames come straight from the browser (sharper than its built-in recorder) and ffmpeg assembles them. */
async function video(name, vw, vh, outW, outH) {
  const dir = join(tmp, name); mkdirSync(dir, { recursive: true });
  const tall = vh > vw;
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh } });
  const p = await ctx.newPage();
  const cap = async html => { await p.evaluate(h => { const c = document.getElementById('cap'); c.classList.remove('on'); setTimeout(() => { c.innerHTML = h; if (h) c.classList.add('on'); }, 200); }, html); await wait(260); };
  const glide = async (dy, steps = 40, ms = 22) => { for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, dy / steps); await wait(ms); } };
  const type = async (key, val) => { const el = p.locator(`#inst [data-p="${key}"]`); await el.click(); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.type(val, { delay: 95 }); await wait(450); };
  // Scroll so the element's centre sits at `at` of the screen height; a second short pass settles the smooth scroll.
  const to = async (sel, at = 0.5) => { for (const [steps, pause] of [[46, 700], [8, 500]]) { const y = await p.evaluate(([s, a]) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top + r.height / 2 - innerHeight * a; }, [sel, at]); if (Math.abs(y) > 3) await glide(y, steps, 20); await wait(pause); } };

  const cdp = await ctx.newCDPSession(p), frames = [];
  cdp.on('Page.screencastFrame', f => { const file = join(dir, String(frames.length).padStart(5, '0') + '.jpg'); writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ file, t: f.metadata.timestamp }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, everyNthFrame: 1 });
  await p.goto(SITE, { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: `.announce{display:none}
    #cap{position:fixed;left:50%;bottom:${tall ? 9 : 5}vh;z-index:999;translate:-50% 0;width:max-content;max-width:88vw;padding:.55em .95em;border-radius:.6em;background:#0a0a0b;color:#fff;font:500 ${tall ? 34 : 30}px/1.2 Geist,sans-serif;letter-spacing:-.025em;text-align:center;box-shadow:0 20px 50px -12px rgba(0,0,0,.5);opacity:0;transition:opacity .35s,transform .5s cubic-bezier(.16,1,.3,1);transform:translateY(10px)}
    #cap.on{opacity:1;transform:none}#cap b{color:#ff7a3d;font-weight:500}` });
  await p.evaluate(() => { const c = document.createElement('div'); c.id = 'cap'; document.body.appendChild(c); });

  await wait(1700);
  await cap('How many months are left <b>on your wick?</b>'); await wait(2300);
  await to(tall ? '#inst .inst-in' : '#inst', tall ? 0.32 : 0.46);
  await cap('Type four numbers.');
  await p.locator('[data-act="inst-clear"]').click(); await wait(500);
  await type('cash', '200000'); await type('burn', '36000'); await type('mrr', '11000'); await type('growth', '5');
  await p.keyboard.press('Tab'); await wait(300);
  if (tall) await to('#inst .inst-out', 0.4);
  await cap('8 months of runway. <b>Default dead.</b>'); await wait(2600);
  await cap('Now change one number.'); await wait(900);
  if (tall) await to('#inst .inst-in', 0.32);
  await type('growth', '12'); await p.keyboard.press('Tab');
  if (tall) await to('#inst .inst-out', 0.4);
  await cap('<b>Default alive.</b> Same cash, same spend.'); await wait(2800);
  await cap('Every month is one candle.');
  await to('#months', 0.86); await glide(vh * 0.56, 110, 34); await wait(1300);
  await cap('Monthwick names the day to start raising.'); await wait(2600);
  await cap('Free. No sign-up. <b>monthwick.cv</b>'); await wait(3000);
  await cdp.send('Page.stopScreencast');
  await ctx.close();

  // Browser frames arrive only when the picture changes, so each one is held until the next.
  const list = frames.map((f, i) => `file '${f.file}'\nduration ${Math.max(0.001, ((frames[i + 1]?.t ?? f.t + 0.5) - f.t)).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).file}'\n`;
  writeFileSync(join(dir, 'list.txt'), list);
  const mp4 = join(OUT, `${name}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-vf', `fps=30,scale=${outW}:${outH}:flags=lanczos,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-movflags', '+faststart', '-an', mp4]);
  return mp4;
}

try {
  await shots();
  const ids = await cards();
  console.log(`Rendered ${ids.length} images to marketing/assets/`);
  if (VIDEO) {
    console.log('Recording ' + await video('launch-16x9', 1440, 810, 1920, 1080));
    console.log('Recording ' + await video('launch-9x16', 720, 1280, 1080, 1920));
  }
} finally {
  await browser.close();
  server.close();
  rmSync(tmp, { recursive: true, force: true });
}
process.exit(0);
