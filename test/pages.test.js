import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sha256 } from '../src/sha256.js';
import { build } from '../scripts/build-pages.mjs';

test('the page-safe sha256 gives the same answer as Node\'s', () => {
  for (const s of ['', 'abc', 'सब को बताओ', ...[55, 56, 63, 64, 65, 119, 1000].map((n) => 'x'.repeat(n))]) assert.equal(sha256(s), createHash('sha256').update(s).digest('hex'), `length ${s.length}`);
});

test('the online demo carries every file it imports, and nothing that needs Node', () => {
  const out = build(join(mkdtempSync(join(tmpdir(), 'skb-')), 'site'));
  const files = readdirSync(out, { recursive: true }).map(String);
  for (const f of files.filter((f) => f.endsWith('.js'))) {
    const code = readFileSync(join(out, f), 'utf8');
    assert.doesNotMatch(code, /node:|process\.|Buffer\./, f);
    for (const [, to] of code.matchAll(/(?:from|import\() ?'(\.[^']+)'/g)) assert.ok(files.includes(join(f, '..', to)), `${f} imports ${to}`);
  }
  assert.match(readFileSync(join(out, 'index.html'), 'utf8'), /data-local/);
});
