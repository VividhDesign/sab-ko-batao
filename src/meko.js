// A small client for Meko's MCP endpoint (streamable HTTP, JSON replies). Same calls for
// Meko on this computer (http://127.0.0.1:7777/mcp) and for Meko Cloud.
import { execFileSync } from 'node:child_process';

export class MekoError extends Error {
  constructor(tool, code, detail) { super(`${tool}: ${code}${detail ? ' (' + detail + ')' : ''}`); this.code = code; }
}

export class Meko {
  /** :param url: the MCP address. :param token: its client token or API key. */
  constructor({ url = process.env.MEKO_URL || 'http://127.0.0.1:7777/mcp', token = process.env.MEKO_TOKEN || localToken(), timeout = 20000 } = {}) {
    Object.assign(this, { url, token, timeout });
    this.calls = [];
    this.n = 0;
  }

  async rpc(method, params) {
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...(this.token && { authorization: `Bearer ${this.token}` }) },
      body: JSON.stringify({ jsonrpc: '2.0', id: ++this.n, method, params }),
      signal: AbortSignal.timeout(this.timeout),
    });
    const body = await res.text();
    if (!res.ok) throw new MekoError(method, 'http_' + res.status, body.slice(0, 200));
    const text = /event-stream/.test(res.headers.get('content-type') || '') ? body.split('\n').filter((l) => l.startsWith('data:')).at(-1).slice(5) : body;
    const msg = JSON.parse(text);
    if (msg.error) throw new MekoError(method, msg.error.code, msg.error.message);
    return msg.result;
  }

  /** Call one Meko tool and return its reply as an object. Meko reports most errors inside the reply. */
  async call(tool, args) {
    const t0 = performance.now();
    const result = await this.rpc('tools/call', { name: tool, arguments: args });
    const text = (result.content || []).map((c) => c.text || '').join('');
    this.calls.push({ tool, ms: Math.round(performance.now() - t0), chars: text.length });
    let reply;
    try { reply = JSON.parse(text); } catch { throw new MekoError(tool, 'not_json', text.slice(0, 200)); }
    if (result.isError || reply?.error) throw new MekoError(tool, reply?.error || 'failed', reply?.detail);
    return reply;
  }
}

function localToken() {
  try { return execFileSync('meko', ['token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 }).trim(); } catch { return ''; }
}
