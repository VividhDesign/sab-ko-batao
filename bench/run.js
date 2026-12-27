// Plays ordinary and scam weeks to a family, twice: agents that work alone, and agents that
// share one Meko datapack. Prints what each one caught and how many innocent messages it stopped.
//   node bench/run.js [bench/weeks.json] [--practice] [--model] [--verbose]
import { readFileSync } from 'node:fs';
import { Family } from '../src/family.js';
import { Meko } from '../src/meko.js';
import { PracticeMeko } from '../src/practice-meko.js';
import { ModelReader } from '../src/reader.js';

const args = process.argv.slice(2), verbose = args.includes('--verbose');
const file = args.find((a) => !a.startsWith('--')) || new URL('./weeks.json', import.meta.url);
const { family, weeks } = JSON.parse(readFileSync(file, 'utf8'));
const run = Date.now().toString(36);
const flagged = (v) => v !== 'no_known_pattern';

const reader = args.includes('--model') ? new ModelReader() : null;

async function play(alone) {
  const rows = [];
  for (const w of weeks) {
    const meko = args.includes('--practice') || alone ? new PracticeMeko() : new Meko();
    const f = await new Family({ meko, pack: `bench-${run}-${w.id}`, members: family, alone, reader }).open();
    let history = 0;
    for (const [i, e] of w.events.entries()) {
      const at = new Date(Date.UTC(2027, 0, e.day, 4 + i)).toISOString();
      const r = await f.check(e.to, { text: e.text, from: e.sender, at });
      rows.push({ week: w.id, kind: w.kind, last: i === w.events.length - 1, truth: e.truth, ...r, history });
      history += Math.ceil(e.text.length / 4) + 20;
    }
  }
  return rows;
}
const [alone, together] = [await play(true), await play(false)];
const count = (rows, f) => { const s = rows.filter(f); return [s.filter((r) => flagged(r.verdict)).length, s.length]; };
const show = ([a, b]) => `${a}/${b}`.padEnd(8) + (b ? Math.round((100 * a) / b) + '%' : '');
const out = [
  ['Scam weeks stopped at the last message', (r) => r.kind === 'scam' && r.last],
  ['All scam messages flagged', (r) => r.truth === 'scam'],
  ['Genuine messages wrongly flagged', (r) => r.truth === 'genuine'],
];
console.log(`\n${weeks.length} weeks, ${together.length} messages (${args.includes('--practice') ? 'practice memory, not Meko' : 'Meko'}; read by ${reader ? reader.model : 'word lists'})\n`);
console.log(''.padEnd(42) + 'alone'.padEnd(16) + 'shared memory');
for (const [name, f] of out) console.log(name.padEnd(42) + show(count(alone, f)).padEnd(16) + show(count(together, f)));
if (reader) console.log(`\nmodel calls ${reader.used.calls}, tokens ${reader.used.tokens}, fell back to word lists ${reader.used.fallbacks} times`);
const last = together.filter((r) => r.context_tokens);
if (last.length) console.log(`\nMemory looked up per message: about ${Math.round(last.reduce((a, r) => a + r.context_tokens, 0) / last.length)} tokens`);
if (verbose) for (const r of together) if ((r.truth === 'scam') !== flagged(r.verdict) || r.reasons.length) console.log(`${(r.truth === 'scam') === flagged(r.verdict) ? ' ok ' : 'MISS'} ${r.week}${r.last ? '*' : ' '} ${r.member.padEnd(6)} ${r.verdict.padEnd(17)} ${r.reasons.map((x) => x.rule).join(', ')}`);
