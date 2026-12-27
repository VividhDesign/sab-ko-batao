// One family on one Meko datapack. Each member's agent checks its own messages, and what one
// agent learns, every other agent can find. Nothing is kept here: Meko holds it all.
import { analyze } from '../engine/analyze.js';
import { identifiers, phoneId, readMessage, senderId } from './signals.js';
import { basics } from './basics.js';
import { sha256 } from './sha256.js';
import { decide, RANK, worse } from './link.js';

const VERSION = 'link-2';
const SAY = { no_known_pattern: 'No known trick found. That does not mean it is safe.', suspicious: 'Be careful. Ask someone at home first.', scam_likely: 'This looks like a scam. Do not pay, tap or share a code.' };
const CLAIM_WORDS = { bank: 'a bank', courier: 'a courier', telecom: 'a phone company', electricity: 'the electricity office', gas: 'a gas company', tv: 'a TV company', police: 'the police', school: 'a school or college', hospital: 'a hospital', charity: 'a charity', recruiter: 'a recruiter', buyer: 'a buyer', property: 'a property agent', tradesman: 'a tradesman', insurance: 'an insurance agent', society: 'the housing society', office: 'an office', pension: 'the pension office', water: 'the water board', land: 'a land office', loan: 'a lender', shop: 'a shopping app', toll: 'FASTag', tax: 'the tax office', club: 'a gym or club', tickets: 'a ticket seller', contest: 'a contest', matrimony: 'a marriage site', survey: 'a survey' };
const ASK_WORDS = { money: 'money', code: 'a code', remote: 'control of the phone', form: 'a form on a link', personal: 'personal details' };

/** One-time codes and card digits never go into the shared memory. */
export function redact(text) {
  return /otp|code|password|pin|ओटीपी|पिन/iu.test(text) ? text.replace(/(?<![\d+])\d{4,8}(?!\d)/g, '••••') : text.replace(/(?<!\d)(?:\d[ -]?){13,19}(?!\d)/g, (m) => (phoneId(m) && m.replace(/\D/g, '').length <= 12 ? m : '••••'));
}
const short = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const tokens = (s) => Math.ceil(String(s).length / 4);

export class Family {
  /**
   * :param meko: a Meko client. :param pack: the family's datapack name.
   * :param members: {name: phone}. :param contacts: [{name, phone}] saved by the family.
   */
  constructor({ meko, pack, members, contacts = [], alone = false, reader = null }) {
    this.meko = meko; this.packName = pack; this.alone = alone; this.reader = reader || { read: async (m) => readMessage(m) };
    this.members = Object.entries(members).map(([name, p]) => ({ name, phone: phoneId(p) }));
    this.contacts = contacts.map((c) => ({ ...c, phone: phoneId(c.phone) || senderId(c.phone) }));
    this.conv = {};
  }
  agent(member) { return 'sab-ko-batao/' + member.toLowerCase(); }

  /** Find the family's datapack, or make it, and open one conversation for each member's agent. */
  async open() {
    // Meko wants every call to belong to a conversation, so looking for the datapack has its own.
    const setup = (await this.meko.call('conversation_create', { agent_id: 'sab-ko-batao', session_id: 'sab-ko-batao/setup', title: 'Finding the family datapack' })).id;
    const list = await this.meko.call('datapack_list', { query: this.packName, limit: 50, conversation_id: setup });
    const found = (Array.isArray(list) ? list : list.datapacks || []).find((d) => d.datapack_name === this.packName);
    this.pack = found?.datapack_id || (await this.meko.call('datapack_create', { name: this.packName, description: 'Scam memory shared by one family\'s agents' , agent_id: 'sab-ko-batao', conversation_id: setup })).datapack_id;
    for (const { name } of this.members) {
      const c = await this.meko.call('conversation_create', { agent_id: this.agent(name), session_id: `${this.packName}/${name}`, title: `${name}'s messages`, datapack_id: this.pack });
      this.conv[name] = c.id;
    }
    return this;
  }
  base(member) { return { agent_id: this.agent(member), conversation_id: this.conv[member], datapack_id: this.pack }; }

  /**
   * Everything the family knows that could bear on one message, with the lookups it took.
   * Search finds candidates by meaning and keywords; decide() then compares exact identifiers.
   */
  async recall(member, msg, seen) {
    const lookups = [], records = new Map();
    let sent = 0;
    const keep = (rec) => { if (rec?.kind && !records.has(rec.decision + rec.kind)) records.set(rec.decision + rec.kind, rec); };
    const look = async (why, tool, args) => {
      const reply = await this.meko.call(tool, { ...this.base(member), ...args });
      const res = reply.results;
      const mem = tool === 'context_search' ? res.memory || [] : res;
      const kb = tool === 'context_search' ? res.knowledge_base || [] : [];
      for (const m of mem) { keep(recordOf(m)); sent += tokens(m.memory); }
      for (const k of kb) { keep(rulingFromText(k.chunk_text)); sent += tokens(k.chunk_text); }
      lookups.push({ why, tool, query: args.query, found: [...mem.map((m) => m.id), ...kb.map((k) => k.id)] });
    };
    const jobs = seen.ids.slice(0, 5).map((id) => look(`who else heard from ${id}`, 'context_search', { query: id.replace(/^\w+:/, ''), limit: 8 }));
    jobs.push(look('similar words before', 'context_search', { query: short(msg.text, 500), limit: 8 }));
    jobs.push(look('strangers asking about us', 'memory_search', { query: 'asked for personal details about the family', limit: 8 }));
    await Promise.all(jobs);
    return { records: [...records.values()], lookups, context_tokens: sent };
  }

  /** Check one message that reached one member. :return: the decision, also stored in Meko as its trace. */
  async check(member, { text, from, at = new Date().toISOString() }) {
    if (!this.conv[member]) throw new Error(`${member} is not in this family`);
    const id = sha256([this.packName, member, from, at, text].join('\n')).slice(0, 12);
    const names = this.members.map((m) => m.name).filter((n) => n !== member);
    const seen = await this.reader.read({ text, from, names });
    const rules = analyze(text), habits = basics(text, names);
    const alone = habits.reduce((v, h) => worse(v, h.verdict), rules.verdict);
    const clean = redact(text);
    // Only the redacted text goes on from here, so a code cannot reach the memory through a side field.
    const now = { decision: id, member, at, from, engine: alone, ...seen, text: clean, amount: clean.includes(seen.amount) ? seen.amount : null };
    const past = this.alone ? { records: [], lookups: [], context_tokens: 0 } : await this.recall(member, now, seen);
    const env = { family: this.members, contacts: this.contacts.map((c) => c.phone) };
    const d = decide(now, past.records, this.alone ? {} : env);
    const patterns = rules.patterns.map((p) => p.id);
    const result = {
      id, member, from, at, verdict: d.verdict, message_alone: alone, from_memory: d.from_memory, scams: patterns,
      reasons: [...rules.patterns.slice(0, 2).map((p) => ({ rule: 'known_script', verdict: rules.verdict, text: `Known scam: ${p.name?.en || p.id}.`, based_on: [] })), ...habits, ...d.reasons],
      call_first: d.call_first, say: SAY[d.verdict], context_tokens: past.context_tokens, tell: [],
    };
    if (this.alone) return result;

    // Tell the others: people whose earlier message is now part of a scam get a second look.
    const linked = past.records.filter((r) => r.kind === 'contact' && r.member && result.reasons.some((x) => x.based_on.includes(r.decision)));
    if (d.verdict === 'scam_likely') result.tell = [...new Set(linked.filter((r) => r.engine !== 'scam_likely').map((r) => r.member))];

    const known = env.contacts.includes(seen.ids[0]) || this.members.some((m) => m.phone === seen.ids[0]);
    if (!known || d.verdict !== 'no_known_pattern') result.memory_id = await this.remember(now, result);
    await this.trace(now, past, result);
    return result;
  }

  /** Save what the other agents may need: who, what they claimed, what they wanted. */
  async remember(now, result) {
    const claims = now.claims.map((c) => c.id), asks = now.asks.map((a) => a.id);
    const asked = now.asks.find((a) => a.id === 'personal')?.words;
    const text = `${now.member} got a message from ${now.from || 'unknown'} on ${now.at.slice(0, 10)}.`
      + (claims.length ? ` It said it was ${CLAIM_WORDS[claims[0]] || claims[0].replace('other: ', '')}.` : '')
      + (asks.length ? ` It asked for ${asks.map((a) => ASK_WORDS[a]).join(' and ')}${asks.includes('personal') ? ' about the family' : ''}.` : '')
      + (now.ids[0]?.startsWith('phone:') ? ` Sender number ${now.ids[0].slice(6)}.` : '')
      + (now.ids.length > 1 ? ` Also seen in it: ${now.ids.slice(1).map((i) => i.replace(/^\w+:/, '')).join(', ')}.` : '')
      + ` Verdict: ${result.verdict.replaceAll('_', ' ')}. Words: "${short(now.text, 280)}"`;
    const rec = { v: 1, kind: 'contact', decision: result.id, member: now.member, at: now.at, ids: now.ids, claims, brands: now.brands, asks, asked, engine: now.engine, verdict: result.verdict, text: short(now.text, 600) };
    const r = await this.meko.call('memory_add', { ...this.base(now.member), text, metadata: JSON.stringify(rec) });
    return r.results?.[0]?.id;
  }

  /** The decision trace: inputs, lookups, rules and result, enough to explain it and to run it again. */
  async trace(now, past, result) {
    const plan = [
      `Read the message: ${now.ids.length} identifiers, says it is ${now.claims[0]?.id || 'nobody in particular'}, asks for ${now.asks.map((a) => a.id).join(', ') || 'nothing'}.`,
      `Check it alone with the scam rules: ${now.engine.replaceAll('_', ' ')}.`,
      `Look in the family's memory ${past.lookups.length} times: ${past.records.length} earlier records came back.`,
      `Decide: ${result.verdict.replaceAll('_', ' ')}${result.reasons.length ? ` because of ${result.reasons.map((r) => r.rule).join(', ')}` : ''}.`,
    ];
    const metadata = { v: 1, decision: result.id, rules: VERSION, now, past: past.records, lookups: past.lookups, result, env: { family: this.members, contacts: this.contacts.map((c) => c.phone) } };
    await this.meko.call('conversation_add_message', {
      ...this.base(now.member), seed: result.id,
      input: `From ${now.from || 'unknown'}: ${now.text}`,
      output: [result.say, ...result.reasons.map((r) => r.text)].join(' '),
      reasoning: result.reasons.map((r) => r.text).join(' ') || 'Neither the scam rules nor the family\'s memory had anything on it.',
      plan, metadata: JSON.stringify(metadata),
    });
  }

  /** Every decision of the family, newest last, read back from Meko. */
  async decisions() {
    const all = await Promise.all(this.members.map(async ({ name }) => {
      const c = await this.meko.call('conversation_get', { ...this.base(name), include_messages: true, limit: 200 });
      return (c.messages || []).map((m) => (typeof m.metadata === 'string' ? JSON.parse(m.metadata) : m.metadata)).filter((m) => m?.decision);
    }));
    return all.flat().sort((a, b) => a.now.at.localeCompare(b.now.at));
  }

  /** Why did the agent say that? Follows the decision back through every agent it rests on. */
  async why(decision) {
    const byId = new Map((await this.decisions()).map((t) => [t.decision, t]));
    const chain = [], queue = [decision];
    while (queue.length) {
      const id = queue.shift(), t = byId.get(id);
      if (!t || chain.some((c) => c.decision === id)) continue;
      const again = decide(t.now, t.past, t.env);
      chain.push({ decision: id, agent: this.agent(t.now.member), member: t.now.member, from: t.now.from, at: t.now.at, text: t.now.text, verdict: t.result.verdict, message_alone: t.now.engine, reasons: t.result.reasons, lookups: t.lookups, same_when_run_again: again.verdict === t.result.verdict });
      for (const r of t.result.reasons) queue.push(...r.based_on);
    }
    return chain;
  }

  /**
   * A person settles it. "scam" is promoted to the datapack's shared knowledge, so it is found
   * even after the everyday memories are cleaned up. "genuine" stops the family's rules, not the
   * message's own, for that sender.
   */
  async settle(decision, ruling, by) {
    if (!['scam', 'genuine'].includes(ruling)) throw new Error('ruling must be scam or genuine');
    const t = (await this.decisions()).find((d) => d.decision === decision);
    if (!t) throw new Error('no such decision');
    const at = new Date(Math.max(Date.now(), Date.parse(t.now.at))).toISOString();
    const ids = ruling === 'genuine' ? t.now.ids.slice(0, 1) : t.now.ids;
    const text = `Ruling ${decision}: ${by} confirmed on ${at} that this is ${ruling === 'scam' ? 'a SCAM' : 'GENUINE'}: ${ids.map((i) => i.replace(/^\w+:/, '')).join(', ')}. Words: "${short(t.now.text, 200)}"`;
    const rec = { v: 1, kind: 'ruling', decision, ruling, by, member: t.now.member, at, ids, claims: [], asks: [], text: t.now.text };
    const saved = await this.meko.call('memory_add', { ...this.base(t.now.member), text, metadata: JSON.stringify(rec) });
    if (ruling === 'scam') await this.meko.call('memory_promote', { ...this.base(t.now.member), memory_ids: [saved.results[0].id] });
    return rec;
  }

  /** A complaint file for cybercrime.gov.in / 1930, kept in Meko as an artifact. */
  async evidence(decision) {
    const chain = await this.why(decision);
    if (!chain.length) throw new Error('no such decision');
    const md = [`# Scam report`, '', `Made from the family's own records. Check every line before you file it at cybercrime.gov.in, or tell it to 1930, India's helpline for cyber crime.`, '',
      ...chain.slice().sort((a, b) => a.at.localeCompare(b.at)).flatMap((c) => [`## ${c.at.replace('T', ' ').slice(0, 16)} to ${c.member}`, '', `- Sender: ${c.from}`, `- Verdict then: ${c.verdict.replaceAll('_', ' ')}`, ...c.reasons.map((r) => `- ${r.text}`), '', `> ${c.text}`, ''])].join('\n');
    const f = await this.meko.call('artifact_put', { ...this.base(chain[0].member), filename: `scam-report-${decision}.md`, content_type: 'text/markdown', content_base64: btoa(String.fromCharCode(...new TextEncoder().encode(md))) });
    return { ...f, markdown: md };
  }
}

/** The structured record behind a memory, or null for a memory some other tool wrote. */
export function recordOf(m) {
  let meta = m.metadata;
  if (typeof meta === 'string') try { meta = JSON.parse(meta); } catch { return null; }
  if (meta?.v === 1 && Array.isArray(meta.ids)) return meta;
  return rulingFromText(m.memory);
}
/** Shared knowledge comes back as text only, so a ruling's text says everything decide() needs. */
export function rulingFromText(text) {
  const m = /Ruling ([0-9a-f]{12}): (.{1,60}?) confirmed on (\S+) that this is (a SCAM|GENUINE): ([^"]*?)\. Words: "(.*)"/su.exec(text || '');
  if (!m) return null;
  const ids = m[5].split(', ').flatMap((x) => { const found = identifiers(x); return found.length ? found : [senderId(x)]; });
  return { v: 1, kind: 'ruling', decision: m[1], by: m[2], at: m[3], ruling: m[4] === 'GENUINE' ? 'genuine' : 'scam', ids, claims: [], asks: [], text: m[6] };
}
export { RANK };
