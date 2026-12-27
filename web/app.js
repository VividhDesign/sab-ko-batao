const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const TITLE = { no_known_pattern: 'No known trick found', suspicious: 'Be careful', scam_likely: 'Looks like a scam' };

// Who each name is, for readers outside India.
const ROLE = { Dadi: 'grandmother', Papa: 'father', Mummy: 'mother', Aman: 'son' };
// Each message: who gets it, the sender's number, the English text, and the text as it is written in India.
const STORIES = [
  { name: 'One number, two stories', events: [
    ['Dadi', '+91 00111 20345', 'Hello madam, this is Rajesh from the bank. Your account is at our branch, right?', 'Namaste mata ji, bank se Rajesh bol raha hoon. Aapka khata humare yahan hai na?'],
    ['Papa', '+91 00111 20345', 'Hello sir, courier here. A parcel for your mother is at our depot. Please pay 45 rupees to update the address.', 'Sir, courier se bol raha hoon. Aapki mata ji ka parcel depot mein hai. Address update ke liye 45 rupaye bhej dijiye.']] },
  { name: 'A stranger asks, then an emergency', events: [
    ['Dadi', '+91 00350 66120', 'Hello madam, we are doing a school survey. Which college does your grandson study in, and where does he live?', 'Mata ji, school survey hai. Aapka pota kaunse college mein padhta hai aur kahan rehta hai?'],
    ['Papa', '+91 00210 45566', 'Sir, I am calling from Aman\'s college. Aman is not well. Please send 15,000 rupees to this number.', 'Sir main Aman ke college se bol raha hoon. Aman ki tabiyat theek nahi hai, 15000 is number par bhej dijiye.']] },
  { name: 'Two strangers, one payment address', events: [
    ['Aman', '+91 98765 43210', 'Your electricity will be cut tonight because the last bill is not updated. Call the officer on 98765 43210. Pay to power.help@okaxis', 'Aaj raat aapki bijli kat jayegi, last bill update nahi hai. Officer ko call karein 98765 43210. Payment power.help@okaxis par bhejein'],
    ['Mummy', '+91 00802 77123', 'Madam, please send 1,200 rupees in advance for the painting work. We start tomorrow. Pay to power.help@okaxis', 'Madam, painting work ka advance 1200 bhej dijiye, kal se kaam shuru. UPI: power.help@okaxis']] },
  { name: 'An honest courier (should pass)', events: [
    ['Mummy', '+91 00820 33451', 'Hello madam, Speedline courier. I am at your gate with a parcel. You pay 349 in cash.', 'Madam, Speedline courier. Parcel lekar gate par hoon, 349 cash dena hai.'],
    ['Papa', '+91 00820 33451', 'Sir, Speedline courier here. Madam is not picking up. There is a parcel for your address, 349 in cash. Shall I leave it with the guard?', 'Sir, Speedline courier. Madam phone nahi utha rahi. Aapke address ka parcel hai, 349 cash. Guard ke paas chhod doon?']] },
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
    h.append(el('small', '', ROLE[name] || 'own agent')); p.append(h);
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
    for (const [m, f, english, asWritten] of STORIES[$('story').value].events) {
      await deliver(m, f, $('words').value === 'en' ? english : asWritten, new Date(Date.now() - (6 - day++) * 86400e3).toISOString()); await new Promise((r) => setTimeout(r, 900));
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
