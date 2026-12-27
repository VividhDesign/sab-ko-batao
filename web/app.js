const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const TITLE = { no_known_pattern: 'No known trick found', suspicious: 'Be careful', scam_likely: 'Looks like a scam' };

const STORIES = [
  { name: 'One number, two stories', events: [
    ['Dadi', '+91 98111 20345', 'Namaste mata ji, SBI branch se Rajesh bol raha hoon. Aapka khata humare yahan hai na?'],
    ['Papa', '+91 98111 20345', 'Sir, Blue Dart courier here. Parcel for your mother is at the depot. Please pay 45 to update the address.']] },
  { name: 'A stranger asks, then an emergency', events: [
    ['Dadi', '+91 93550 66120', 'Mata ji, school survey hai. Aapka pota kaunse college mein padhta hai aur kahan rehta hai?'],
    ['Papa', '+91 82100 45566', 'Sir main Aman ke college se bol raha hoon. Aman ki tabiyat theek nahi hai, 15000 is number par bhej dijiye.']] },
  { name: 'Two strangers, one UPI ID', events: [
    ['Aman', '+91 97200 11876', 'Your electricity will be cut tonight as last bill is not updated. Call officer 97200 11876. Pay to bijli.help@okaxis'],
    ['Mummy', '+91 88002 77123', 'Madam, painting work ka advance 1200 bhej dijiye, kal se kaam shuru. UPI: bijli.help@okaxis']] },
  { name: 'An honest courier (should pass)', events: [
    ['Mummy', '+91 98200 33451', 'Hello ma\'am, Delhivery. I am at your gate with a parcel, cash 349.'],
    ['Papa', '+91 98200 33451', 'Sir, Delhivery here. Madam is not picking up, parcel for your address, cash 349. Shall I leave it with the guard?']] },
];
let decisions = [], members = [], day = 0;

// The online demo has no server: the page answers its own calls (see local.js).
const local = 'local' in document.documentElement.dataset ? await import('./local.js') : null;

async function api(path, body) {
  if (local) return local.call(path, body);
  const res = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await res.json();
  $('error').hidden = res.ok;
  if (!res.ok) { $('error').textContent = j.error; throw new Error(j.error); }
  return j;
}
const toast = (t) => { $('toast').textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => { $('toast').textContent = ''; }, 5000); };

function about(a) {
  members = a.members;
  const n = $('about'); n.replaceChildren(); n.classList.toggle('practice', a.memory !== 'meko');
  if (a.memory === 'meko') n.append('Shared memory: ', el('b', '', 'Meko'), `, datapack ${a.pack}`, el('br'), `Messages read by: ${a.reader}`);
  else if (a.memory === 'online') { const l = el('a', '', 'The real app runs on Meko'); l.href = 'https://github.com/VividhDesign/sab-ko-batao#readme'; n.append('Online demo, on a practice memory in your browser.', el('br'), l, '. Nothing you type here is sent anywhere.'); }
  else n.append('Practice memory, not Meko. Start Meko and run without --practice.');
  $('to').replaceChildren(...members.map((m) => new Option(m, m)));
}

function draw() {
  $('phones').replaceChildren(...members.map((name) => {
    const p = el('section', 'phone'), h = el('h2', '', name);
    h.append(el('small', '', 'own agent')); p.append(h);
    const mine = decisions.filter((d) => d.member === name);
    if (!mine.length) p.append(el('p', 'empty', 'No messages yet.'));
    for (const d of mine) p.append(bubble(d));
    return p;
  }));
  requestAnimationFrame(wires);
}

function bubble(d) {
  const b = el('article', 'msg ' + d.verdict); b.id = 'm-' + d.id;
  b.append(el('div', 'from', d.from), el('p', 'text', d.text));
  const v = el('div', 'verdict'); v.append(el('strong', '', TITLE[d.verdict]));
  for (const r of d.reasons) v.append(el('div', '', r.text));
  if (d.call_first) v.append(el('div', '', `Call ${d.call_first} on the saved number first.`));
  const why = el('button', '', 'Why?'); why.onclick = () => openWhy(d); v.append(why); b.append(v);
  b.append(el('div', 'alone', 'Alone, this agent would say: ' + TITLE[d.message_alone]));
  const later = decisions.find((x) => x.tell?.includes(d.member) && x.reasons.some((r) => r.based_on.includes(d.id)));
  if (later) { b.classList.add('warned'); b.append(el('div', 'warned-note', `${later.member}'s agent says: this caller is part of a scam. Do not talk to them again.`)); }
  return b;
}

function wires() {
  const svg = $('wires'), box = svg.getBoundingClientRect(); svg.replaceChildren();
  for (const d of decisions) for (const r of d.reasons) for (const from of r.based_on) {
    const a = $('m-' + from)?.getBoundingClientRect(), b = $('m-' + d.id)?.getBoundingClientRect();
    if (!a || !b) continue;
    const right = a.left < b.left, x1 = (right ? a.right : a.left) - box.left, x2 = (right ? b.left : b.right) - box.left;
    const y1 = a.top + 28 - box.top, y2 = b.top + 28 - box.top, mid = (x1 + x2) / 2;
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', `M${x1} ${y1} C${mid} ${y1 - 26} ${mid} ${y2 - 26} ${x2} ${y2}`);
    if (r.verdict !== 'scam_likely') path.setAttribute('class', 'care');
    svg.append(path);
  }
}

async function openWhy(d) {
  const chain = await api('why?decision=' + d.id);
  $('chain').replaceChildren(...chain.map((c) => {
    const s = el('div', 'step');
    s.append(el('h3', '', `${c.member}'s agent said: ${TITLE[c.verdict]}`), el('div', 'from', `From ${c.from}, ${new Date(c.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`), el('blockquote', '', c.text));
    const ul = el('ul'); ul.append(el('li', '', 'The message alone: ' + TITLE[c.message_alone].toLowerCase()));
    for (const r of c.reasons) ul.append(el('li', '', r.text)); s.append(ul);
    const det = el('details'); det.append(el('summary', '', `Looked in the shared memory ${c.lookups.length} times`));
    const l = el('ul'); for (const k of c.lookups) l.append(el('li', '', `${k.tool}: ${k.why}. ${k.found.length} found.`)); det.append(l); s.append(det);
    s.append(el('p', 'same', c.same_when_run_again ? 'Run again from the saved trace: same answer.' : 'Run again: the answer is different now.'));
    return s;
  }));
  const row = el('div', 'row');
  const act = (label, fn) => { const b = el('button', '', label); b.onclick = fn; row.append(b); };
  act('It is a scam', async () => { await api('settle', { decision: d.id, ruling: 'scam', by: d.member }); $('why').close(); toast('Every agent at home now knows this one is a scam.'); });
  act('It is genuine', async () => { await api('settle', { decision: d.id, ruling: 'genuine', by: d.member }); $('why').close(); toast('Noted. This sender will not be flagged for the family\'s reasons.'); });
  act('Make a report', async () => {
    const r = await api('report', { decision: d.id }), a = el('a');
    a.href = URL.createObjectURL(new Blob([r.markdown], { type: 'text/markdown' })); a.download = r.filename; a.click(); toast('Report saved, and kept in the shared memory.');
  });
  $('chain').append(row); $('why').showModal();
}

async function deliver(member, from, text, at) { decisions.push(await api('check', { member, from, text, at })); draw(); }

$('play').onclick = async () => {
  $('play').disabled = true;
  try {
    for (const [m, f, t] of STORIES[$('story').value].events) {
      await deliver(m, f, t, new Date(Date.now() - (6 - day++) * 86400e3).toISOString()); await new Promise((r) => setTimeout(r, 900));
    }
  } catch {} finally { $('play').disabled = false; }
};
$('reset').onclick = async () => { about(await api('reset', {})); decisions = []; day = 0; draw(); };
$('alone').onchange = (e) => { document.body.classList.toggle('show-alone', e.target.checked); wires(); };
$('close').onclick = () => $('why').close();
$('send').onsubmit = async (e) => { e.preventDefault(); if (!$('text').value.trim()) return $('text').focus(); await deliver($('to').value, $('from').value, $('text').value); $('text').value = ''; };
addEventListener('resize', wires);
$('story').append(...STORIES.map((s, i) => new Option(s.name, i)));
api('state').then((s) => { about(s); decisions = s.decisions; day = decisions.length; draw(); }).catch(() => {});
