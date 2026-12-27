// How much context does one check need? Puts every made-up week into one busy family and
// compares two ways to give an agent the family's past: all of it, or what Meko finds.
// Tokens are estimated as characters / 4.   node bench/tokens.js [--practice]
import { readFileSync } from 'node:fs';
import { Family } from '../src/family.js';
import { Meko } from '../src/meko.js';
import { PracticeMeko } from '../src/practice-meko.js';

const load = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const sets = ['weeks.json', 'fresh.json', 'fresh2.json'].map(load);
const meko = process.argv.includes('--practice') ? new PracticeMeko() : new Meko();
const f = await new Family({ meko, pack: 'tokens-' + Date.now().toString(36), members: sets[0].family }).open();
let all = 0, n = 0, time = [];
const at = [];
for (const s of sets) for (const w of s.weeks) for (const e of w.events) {
  const t0 = performance.now();
  const r = await f.check(e.to, { text: e.text, from: e.sender, at: new Date(Date.UTC(2026, 9, 1) + n * 6 * 3600e3).toISOString() });
  time.push(performance.now() - t0);
  if (++n % 25 === 0) at.push([n, all, r.context_tokens]);
  all += Math.ceil((e.text.length + e.sender.length + e.to.length + 24) / 4); // the message with who, whom and when
}
console.log('messages so far | whole history | found by search');
for (const [k, a, b] of at) console.log(`${String(k).padStart(15)} | ${String(a).padStart(13)} | ${String(b).padStart(15)}`);
time.sort((a, b) => a - b);
console.log(`one check: ${Math.round(time[n >> 1])} ms in the middle, ${Math.round(time[Math.floor(n * 0.95)])} ms for the slowest twentieth`);
