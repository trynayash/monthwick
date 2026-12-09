// Builds the homepage's script: lib/home/main.ts and every module it imports, compiled and minified by the
// SWC that ships inside Next.js, as plain browser modules under public/h/ in the same folder layout, so their
// relative imports keep working. No bundler: the modules are small and the page asks for them all at once
// (pages/index.tsx reads the list from public/h/modules.json). Runs before `next dev` and `next build`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';

const swc = createRequire(import.meta.url)('next/dist/build/swc');
await swc.loadBindings?.();

const ROOT = process.cwd(), OUT = join(ROOT, 'public/h'), ENTRY = 'lib/home/main.ts';
const IMPORT = /(\bfrom\s*|\bimport\s*)(['"])(\.{1,2}\/[^'"]+)\2/g;

rmSync(OUT, { recursive: true, force: true });
const done = new Set(), files = [];
async function build(file) {
  if (done.has(file)) return;
  done.add(file);
  const source = readFileSync(join(ROOT, file), 'utf8');
  // Types go (and with them imports used only as types), then the code is minified.
  let { code } = await swc.transform(source, {
    filename: file, isModule: true, sourceMaps: false, minify: true,
    jsc: { parser: { syntax: file.endsWith('.ts') ? 'typescript' : 'ecmascript' }, target: 'es2022', minify: { compress: true, mangle: true } },
  });
  const deps = [];
  code = code.replace(IMPORT, (_all, kw, q, spec) => {
    deps.push(relative(ROOT, resolve(ROOT, dirname(file), spec)));
    return `${kw}${q}${spec.replace(/\.ts$/, '.js')}${q}`;
  });
  for (const dep of deps) await build(dep);
  const out = join(OUT, file.replace(/\.ts$/, '.js'));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, code);
  files.push('/h/' + relative(OUT, out));
}
await build(ENTRY);
writeFileSync(join(OUT, 'modules.json'), JSON.stringify({ entry: '/h/' + ENTRY.replace(/\.ts$/, '.js'), files }, null, 2));
console.log(`Homepage script: ${files.length} modules in public/h/`);
