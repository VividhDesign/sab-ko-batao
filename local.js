// Runs the whole demo inside this page, with the practice memory. Used by the online demo only
// (scripts/build-pages.mjs); server.js never loads it. Nothing typed here leaves the browser.
import { makeRoutes } from './src/routes.js';
import { PracticeMeko } from './src/practice-meko.js';

const routes = makeRoutes({ meko: new PracticeMeko(), memory: 'online' });
export const call = (path, body) => { const url = new URL('/api/' + path, location.origin); return routes.run(`${body ? 'POST' : 'GET'} ${url.pathname}`, body || {}, url.searchParams); };
