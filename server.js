// The demo: four phones, four agents, one Meko datapack. Listens on this computer only.
//   node server.js              uses Meko (MEKO_URL, MEKO_TOKEN, or the local `meko`)
//   node server.js --practice   uses the in-process stand-in, and says so on the page
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Family } from './src/family.js';
import { Meko } from './src/meko.js';
import { PracticeMeko } from './src/practice-meko.js';
import { ModelReader } from './src/reader.js';
import { analyze } from './engine/analyze.js';

const WEB = join(fileURLToPath(new URL('.', import.meta.url)), 'web');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const MEMBERS = { Dadi: '+91 90000 00001', Papa: '+91 90000 00002', Mummy: '+91 90000 00003', Aman: '+91 90000 00004' };

export function makeApp({ practice = false, meko = null, reader = ModelReader.available() ? new ModelReader() : null } = {}) {
  const client = meko || (practice ? new PracticeMeko() : new Meko());
  let family;
  const reset = async () => { family = await new Family({ meko: client, pack: `family-${Date.now().toString(36)}`, members: MEMBERS, reader }).open(); };
  const about = () => ({ members: Object.keys(MEMBERS), pack: family.packName, memory: client instanceof PracticeMeko ? 'practice' : 'meko', reader: reader?.model || 'word lists' });

  const routes = {
    'GET /api/state': async () => ({ ...about(), decisions: (await family.decisions()).map((t) => ({ ...t.result, text: t.now.text })) }),
    'POST /api/reset': async () => { await reset(); return about(); },
    'POST /api/check': async (b) => ({ ...(await family.check(String(b.member), { text: String(b.text).slice(0, 5000), from: String(b.from || 'unknown').slice(0, 60), at: b.at && !Number.isNaN(Date.parse(b.at)) ? new Date(b.at).toISOString() : undefined })), text: String(b.text) }),
    'POST /api/alone': async (b) => ({ verdict: analyze(String(b.text)).verdict }),
    'POST /api/settle': async (b) => family.settle(String(b.decision), String(b.ruling), String(b.by || 'Papa').slice(0, 30)),
    'GET /api/why': async (_, q) => family.why(q.get('decision')),
    'POST /api/report': async (b) => family.evidence(String(b.decision)),
  };

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    const send = (code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(type === 'application/json' ? JSON.stringify(body) : body); };
    try {
      if (url.pathname.startsWith('/api/')) {
        const route = routes[`${req.method} ${url.pathname}`];
        if (!route) return send(404, { error: 'no such call' });
        // Another website open in the same browser must not write into the family's memory.
        if (req.method === 'POST' && !/^application\/json/.test(req.headers['content-type'] || '')) return send(415, { error: 'send JSON' });
        let raw = '';
        for await (const chunk of req) { raw += chunk; if (raw.length > 50000) return send(413, { error: 'too long' }); }
        if (!family) await reset();
        return send(200, await route(raw ? JSON.parse(raw) : {}, url.searchParams));
      }
      const path = normalize(url.pathname === '/' ? '/index.html' : url.pathname);
      if (path.includes('..')) return send(404, 'not found', 'text/plain');
      send(200, await readFile(join(WEB, path)), TYPES[extname(path)] || 'application/octet-stream');
    } catch (e) {
      if (e.code === 'ENOENT') return send(404, 'not found', 'text/plain');
      send(e.cause?.code === 'ECONNREFUSED' ? 503 : 400, { error: e.cause?.code === 'ECONNREFUSED' ? 'Meko is not running. Start it with: meko start' : String(e.message) });
    }
  });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const practice = process.argv.includes('--practice'), port = Number(process.env.PORT || 8788);
  makeApp({ practice }).listen(port, '127.0.0.1', () => console.log(`Sab Ko Batao on http://127.0.0.1:${port} (${practice ? 'practice memory, not Meko' : 'Meko'})`));
}
