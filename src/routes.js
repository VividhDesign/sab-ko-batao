// The demo's calls, the same for the server (server.js) and for the page that runs without one (web/local.js).
import { analyze } from '../engine/analyze.js';
import { Family } from './family.js';

const MEMBERS = { Dadi: '+91 00000 00001', Papa: '+91 00000 00002', Mummy: '+91 00000 00003', Aman: '+91 00000 00004' };

/** :param meko: a Meko client. :param memory: 'meko' or 'practice', shown on the page. :param reader: a model reader, or null for word lists. */
export function makeRoutes({ meko, memory, reader = null }) {
  let family;
  const reset = async () => { family = await new Family({ meko, pack: `family-${Date.now().toString(36)}`, members: MEMBERS, reader }).open(); };
  const about = () => ({ members: Object.keys(MEMBERS), pack: family.packName, memory, reader: reader?.model || 'word lists' });
  const routes = {
    'GET /api/state': async () => ({ ...about(), decisions: (await family.decisions()).map((t) => ({ ...t.result, text: t.now.text })) }),
    'POST /api/reset': async () => { await reset(); return about(); },
    'POST /api/check': async (b) => ({ ...(await family.check(String(b.member), { text: String(b.text).slice(0, 5000), from: String(b.from || 'unknown').slice(0, 60), at: b.at && !Number.isNaN(Date.parse(b.at)) ? new Date(b.at).toISOString() : undefined })), text: String(b.text) }),
    'POST /api/alone': async (b) => ({ verdict: analyze(String(b.text)).verdict }),
    'POST /api/settle': async (b) => family.settle(String(b.decision), String(b.ruling), String(b.by || 'Papa').slice(0, 30)),
    'GET /api/why': async (_, q) => family.why(q.get('decision')),
    'POST /api/report': async (b) => family.evidence(String(b.decision)),
  };
  return {
    has: (key) => key in routes,
    /** :param key: such as 'POST /api/check'. */
    async run(key, body, query) { if (!family) await reset(); return routes[key](body, query); },
  };
}
