// A stand-in for tests and for a first look without installing Meko. It keeps everything in
// this process, answers the few tools the family uses in Meko's reply shapes, and searches by
// shared words, not by meaning. The app says so on screen whenever this is what it runs on.
import { sha256 } from './sha256.js';

const randomUUID = () => crypto.randomUUID();
const words = (s) => new Set(String(s).toLowerCase().match(/[\p{L}\p{M}\p{N}]{2,}/gu) || []);
const score = (q, t) => { const a = words(q), b = words(t); let n = 0; for (const w of a) if (b.has(w)) n++; return a.size ? n / Math.sqrt(a.size * Math.max(b.size, 1)) : 0; };
const hex = () => randomUUID().replaceAll('-', '');

export class PracticeMeko {
  constructor() { this.packs = []; this.memories = []; this.convs = []; this.files = new Map(); this.shared = []; this.calls = []; }

  async call(tool, a) {
    if (!this[tool]) throw new Error('practice Meko has no ' + tool);
    const reply = JSON.parse(JSON.stringify(this[tool](a)));
    this.calls.push({ tool, ms: 0, chars: JSON.stringify(reply).length });
    return reply;
  }
  datapack_list() { return this.packs; }
  datapack_create({ name, agent_id, description = '' }) { const p = { datapack_id: randomUUID(), agent_id, name, datapack_name: name, description }; this.packs.push(p); return p; }
  conversation_create({ session_id, agent_id, datapack_id, title }) {
    let c = this.convs.find((c) => c.session_id === session_id && c.datapack_id === datapack_id && session_id);
    if (!c) this.convs.push(c = { id: hex(), session_id, agent_id, datapack_id, title, messages: [] });
    return { id: c.id, agent_id, title: c.title };
  }
  conv(id, agent) { const c = this.convs.find((c) => c.id === id.replaceAll('-', '')); if (!c || (agent && c.agent_id !== agent)) throw new Error('not_found'); return c; }
  conversation_add_message({ conversation_id, input, output, agent_id, reasoning, plan, metadata, seed }) {
    const c = this.conv(conversation_id, agent_id);
    let m = seed && c.messages.find((m) => m.seed === seed);
    if (!m) c.messages.push(m = { id: hex(), input, output, reasoning, plan, seed, metadata: metadata ? JSON.parse(metadata) : null });
    return { status: 'accepted', message_id: m.id, conversation_id: c.id };
  }
  conversation_get({ conversation_id, agent_id, include_messages, limit = 100, offset = 0 }) { const c = this.conv(conversation_id, agent_id); return { id: c.id, agent_id: c.agent_id, title: c.title, message_count: c.messages.length, ...(include_messages && { messages: c.messages.slice(offset, offset + limit) }) }; }
  memory_add({ text, agent_id, datapack_id, conversation_id, metadata }) {
    const m = { id: randomUUID(), memory: text, agent_id, datapack_id, run_id: conversation_id, metadata: metadata ? JSON.parse(metadata) : null, created_at: new Date().toISOString() };
    this.memories.push(m); return { results: [{ id: m.id, memory: text, event: 'ADD' }] };
  }
  memory_search({ query, datapack_id, limit = 10 }) {
    const found = this.memories.filter((m) => m.datapack_id === datapack_id).map((m) => ({ ...m, score: score(query, m.memory) })).filter((m) => m.score > 0.05);
    return { results: found.sort((a, b) => b.score - a.score).slice(0, limit) };
  }
  memory_promote({ memory_ids }) {
    const out = { inserted_ids: [], updated_ids: [], not_found_ids: [] };
    for (const id of memory_ids) {
      const i = this.memories.findIndex((m) => m.id === id);
      if (i < 0) { out.not_found_ids.push(id); continue; }
      this.shared.push(this.memories.splice(i, 1)[0]); out.inserted_ids.push(id);
    }
    return out;
  }
  context_search({ query, datapack_id, limit = 10 }) {
    const kb = this.shared.filter((m) => m.datapack_id === datapack_id).map((m) => ({ id: m.id, chunk_text: m.memory, distance: 1 - score(query, m.memory) })).filter((k) => k.distance < 0.95);
    return { results: { knowledge_base: kb.slice(0, limit), memory: this.memory_search({ query, datapack_id, limit }).results, conversation: { hits: [], thread: [] } }, token_savings: null };
  }
  artifact_put({ filename, content_base64, content_type }) { const h = sha256(Uint8Array.from(atob(content_base64), (c) => c.charCodeAt(0))); this.files.set(h, { artifact_id: h, content_hash: h, filename, content_type, content_base64 }); return { artifact_id: h, content_hash: h, filename, content_type, stored_in: 'db' }; }
  artifact_get({ content_hash }) { return this.files.get(content_hash); }
}
