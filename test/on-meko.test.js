// The same promises as family.test.js, on a real Meko. Skipped when none is running.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Family } from '../src/family.js';
import { Meko } from '../src/meko.js';

const meko = new Meko({ timeout: 15000 });
const up = await meko.rpc('tools/list', {}).then(() => true, () => false);
const skip = up ? false : 'Meko is not running';
const open = () => new Family({ meko, pack: 'test-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), members: { Dadi: '+91 90000 00001', Papa: '+91 90000 00002', Aman: '+91 90000 00004' } }).open();
const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString();
const BANK = { from: '+91 98111 20345', text: 'Namaste mata ji, SBI branch se Rajesh bol raha hoon. Aapka khata humare yahan hai na?' };
const COURIER = { from: '+91 98111 20345', text: 'Sir, Blue Dart courier here. Please pay 45 to update the address.' };

test('on Meko: connects two agents, explains it from Meko alone, and keeps a report', { skip }, async () => {
  const f = await open();
  const one = await f.check('Dadi', { ...BANK, at: ago(30) }), two = await f.check('Papa', { ...COURIER, at: ago(2) });
  assert.equal(two.verdict, 'scam_likely');
  assert.deepEqual(two.reasons[0].based_on, [one.id]);
  // A second process with nothing in its memory reads the same story back.
  const again = await new Family({ meko: new Meko(), pack: f.packName, members: { Dadi: '+91 90000 00001', Papa: '+91 90000 00002', Aman: '+91 90000 00004' } }).open();
  assert.equal(again.pack, f.pack, 'the same family finds the same datapack');
  const chain = await again.why(two.id);
  assert.deepEqual(chain.map((c) => c.member), ['Papa', 'Dadi']);
  assert.ok(chain.every((c) => c.same_when_run_again));
  const file = await f.evidence(two.id);
  const back = await meko.call('artifact_get', { content_hash: file.content_hash, datapack_id: f.pack, conversation_id: f.conv.Papa, agent_id: f.agent('Papa') });
  assert.match(Buffer.from(back.content_base64, 'base64').toString(), /# Scam report/);
});

test('on Meko: a ruling is promoted to shared knowledge and still found by another agent', { skip }, async () => {
  const f = await open();
  const one = await f.check('Dadi', { from: '+91 90909 11111', at: ago(30), text: 'Hello ji, kal aapse milne aa raha hoon.' });
  await f.settle(one.id, 'scam', 'Dadi');
  const two = await f.check('Aman', { from: '+91 90909 11111', at: new Date(Date.now() + 1000).toISOString(), text: 'Bhai ek minute baat ho sakti hai?' });
  assert.equal(two.verdict, 'scam_likely');
  assert.match(two.reasons[0].text, /already confirmed/);
  const pack = await meko.call('datapack_describe', { datapack_id: f.pack, conversation_id: f.conv.Dadi });
  assert.equal(pack.collective_memory_count, 1);
});

test('on Meko: "genuine" clears the caller for the family', { skip }, async () => {
  const f = await open();
  await f.check('Dadi', { ...BANK, at: ago(30) });
  const two = await f.check('Papa', { ...COURIER, at: ago(2) });
  await f.settle(two.id, 'genuine', 'Papa');
  assert.equal((await f.check('Aman', { ...COURIER, at: new Date(Date.now() + 1000).toISOString() })).verdict, 'no_known_pattern');
});
