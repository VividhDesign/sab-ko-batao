// Real Indian messages, written and labelled by other people. Two questions:
//   1. How many real scams does one agent catch from the message alone, and how many real personal
//      messages does it stop?
//   2. When one stranger sends a real scam to one member and another kind of real scam to a second
//      member, how often does the family's memory catch the second one when the agent alone did not?
//      The senders are made up, because the data has none; the words are not.
// The data is not copied here. Get data/labeled.csv from github.com/AradhayVij/ScamShield
// (made from carnageiron/scam-ham-india on Hugging Face, Apache 2.0), then:
//   node bench/real.js path/to/labeled.csv [tune|test] [--practice]
import { readFileSync } from 'node:fs';
import { analyze } from '../engine/analyze.js';
import { basics } from '../src/basics.js';
import { Family } from '../src/family.js';
import { Meko } from '../src/meko.js';
import { PracticeMeko } from '../src/practice-meko.js';

const [file, part = 'test'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
function csv(text) {
  const out = [[]]; let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') { out.at(-1).push(cell.replace(/\r$/, '')); cell = ''; if (c === '\n') out.push([]); }
    else cell += c;
  }
  if (cell || out.at(-1).length) out.at(-1).push(cell);
  const [head, ...rest] = out.filter((r) => r.length > 1);
  return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
const rows = csv(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')).filter((r) => r.split === part);
const flagged = (v) => v !== 'no_known_pattern';
const pct = (a, b) => `${a}/${b}`.padEnd(10) + Math.round((1000 * a) / b) / 10 + '%';
const NAMES = ['Dadi', 'Papa', 'Mummy', 'Aman'];
console.log(`${rows.length} real messages, ${part} part\n`);
console.log(''.padEnd(26) + 'scripts only'.padEnd(20) + 'scripts and habits');
for (const kind of ['scam', 'bulk', 'personal']) {
  const s = rows.filter((r) => r.kind === kind);
  const a = s.filter((r) => flagged(analyze(r.text).verdict)).length;
  const b = s.filter((r) => flagged(analyze(r.text).verdict) || basics(r.text, NAMES).length).length;
  console.log({ scam: 'Scams flagged', bulk: 'Adverts flagged', personal: 'Personal flagged' }[kind].padEnd(26) + pct(a, s.length).padEnd(20) + pct(b, s.length));
}

// A fixed shuffle, so that everybody gets the same pairs.
let seed = 7; const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const members = { Dadi: '+91 90000 00001', Papa: '+91 90000 00002', Mummy: '+91 90000 00003', Aman: '+91 90000 00004' };
const run = Date.now().toString(36);
async function pairs(kind) {
  const s = shuffle(rows.filter((r) => r.kind === kind)), out = { n: 0, alone: 0, shared: 0 };
  for (let i = 0; i + 1 < s.length && out.n < 100; i += 2) {
    const [a, b] = [s[i], s[i + 1]];
    if (kind === 'scam' && a.scam_type === b.scam_type) continue;
    const f = await new Family({ meko: process.argv.includes('--practice') ? new PracticeMeko() : new Meko(), pack: `real-${run}-${kind}-${i}`, members }).open();
    const from = `+91 9${String(100000000 + i * 7919).slice(0, 4)} ${String(100000 + i * 13).slice(-5)}`;
    await f.check('Dadi', { text: a.text, from, at: '2027-01-03T05:00:00.000Z' });
    const r = await f.check('Papa', { text: b.text, from, at: '2027-01-05T05:00:00.000Z' });
    out.n++; out.alone += flagged(r.message_alone); out.shared += flagged(r.verdict);
  }
  return out;
}
const scam = await pairs('scam'), personal = await pairs('personal');
console.log('\nOne stranger, two members, two unrelated messages: the second one is flagged');
console.log(''.padEnd(26) + 'alone'.padEnd(20) + 'shared memory');
console.log('Two different scams'.padEnd(26) + pct(scam.alone, scam.n).padEnd(20) + pct(scam.shared, scam.n));
console.log('Two personal messages'.padEnd(26) + pct(personal.alone, personal.n).padEnd(20) + pct(personal.shared, personal.n));
