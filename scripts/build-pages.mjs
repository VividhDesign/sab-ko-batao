// Builds the online demo: the same page and the same family code, with no server.
//   node scripts/build-pages.mjs _site
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), MARK = '.built-by-build-pages';
export function build(target) {
  const out = resolve(target);
  if (existsSync(out) && !existsSync(join(out, MARK))) throw new Error(`${out} exists and was not made by this script. Give another folder.`);
  rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'src'), { recursive: true });
  writeFileSync(join(out, MARK), ''); writeFileSync(join(out, '.nojekyll'), '');
  cpSync(join(ROOT, 'web'), out, { recursive: true }); cpSync(join(ROOT, 'engine'), join(out, 'engine'), { recursive: true });
  for (const f of ['basics', 'family', 'link', 'practice-meko', 'routes', 'sha256', 'signals', 'thread']) cpSync(join(ROOT, `src/${f}.js`), join(out, `src/${f}.js`));
  const page = join(out, 'index.html');
  writeFileSync(page, readFileSync(page, 'utf8').replace('<html lang="en">', '<html lang="en" data-local>'));
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw new Error('Give an output folder: node scripts/build-pages.mjs _site');
  console.log('wrote ' + build(process.argv[2]));
}
