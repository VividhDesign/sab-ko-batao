// Connects one message with what the family already knows. Pure: it gets the records Meko
// returned and gives back a verdict with reasons, so any decision can be run again later.
import { storyChanged } from './signals.js';
import { amountOf } from './basics.js';
import { explainsHandle, nameWords, refersToFamily, sharedTopics } from './thread.js';

export const RANK = { no_known_pattern: 0, suspicious: 1, scam_likely: 2 };
export const worse = (a, b) => (RANK[a] >= RANK[b] ? a : b);
const DAY = 86400e3;
const PRESSURE = new Set(['money', 'code', 'remote', 'form']);

// Things an ordinary person may be or collect for, next to who they already are.
const LOOSE = new Set(['charity', 'society', 'tradesman', 'club']);

/** Words of a message with its changing parts (numbers, links, IDs) taken out. */
export function skeleton(text) {
  const t = text.toLowerCase().replace(/https?:\/\/\S+|\S+@\S+/g, ' ').replace(/[\d,.₹]+/g, ' ');
  return new Set(t.match(/[\p{L}\p{M}]{3,}/gu) || []);
}
export function sameScript(a, b) {
  const x = skeleton(a), y = skeleton(b);
  if (x.size < 6 || y.size < 6) return 0;
  let both = 0;
  for (const w of x) if (y.has(w)) both++;
  return both / (x.size + y.size - both);
}

const shares = (rec, ids) => ids.filter((id) => rec.ids.includes(id));
const linkOf = (ids) => ids.filter((i) => i.startsWith('site:') || i.startsWith('link:'));
const story = (claims, brands = []) => `"${brands[0]?.toUpperCase() || claims[0]}"`;
const say = (id) => id.replace(/^(?:phone|upi|site|link|sender):/, '');

/**
 * Decide what the family's memory adds to one message.
 *
 * :param now: {member, at, text, ids, claims, asks, relative, urgent, engine} for this message,
 *   engine being the verdict of the single-message rules.
 * :param past: earlier records of the family: {kind: "contact"|"ruling", decision, member, at,
 *   ids, claims, asks, verdict, text, ruling, by}.
 * :param family: [{name, phone}] and contacts: saved phone ids.
 * :return: {verdict, reasons: [{rule, verdict, text, based_on}], call_first}
 */
export function decide(now, past, { family = [], contacts = [] } = {}) {
  const at = Date.parse(now.at);
  const reasons = [];
  const add = (rule, verdict, text, records) =>
    reasons.push({ rule, verdict, text, based_on: [...new Set(records.map((r) => r.decision).filter(Boolean))] });

  const saved = new Set([...contacts, ...family.map((f) => f.phone)]);
  const me = now.ids[0];
  const earlier = past.filter((r) => Date.parse(r.at) <= at && r.decision !== now.decision);

  // The newest ruling by a person on an identifier wins over every rule about that identifier.
  const ruling = {};
  for (const r of earlier.filter((r) => r.kind === 'ruling').sort((a, b) => Date.parse(a.at) - Date.parse(b.at)))
    for (const id of r.ids) ruling[id] = r;
  const cleared = (id) => saved.has(id) || ruling[id]?.ruling === 'genuine';
  const live = now.ids.filter((id) => !cleared(id));
  const contactsBefore = earlier.filter((r) => r.kind === 'contact');
  const names = now.claims.map((c) => c.id), asks = now.asks.map((a) => a.id);
  const pressing = asks.some((a) => PRESSURE.has(a));
  const ours = family.map((f) => f.name.toLowerCase());
  const amount = amountOf(now.text);
  // One caller in two messages: the same trade, a word in common, or a word about somebody at home.
  const together = (r) => (r.claims.some((c) => names.includes(c)) && !storyChanged(r.claims, names, r.brands, now.brands)) || sharedTopics(r.text, now.text, ours).length > 0 || refersToFamily(now.text);

  // 1. A person in the family already said this one is a scam.
  for (const id of live) {
    const r = ruling[id];
    if (r?.ruling === 'scam') add('confirmed_before', 'scam_likely', `${r.by} already confirmed that ${say(id)} is a scam.`, [r]);
  }

  // 2. The same phone, UPI ID or website was behind a known scam message to someone else.
  const bad = contactsBefore.filter((r) => r.engine === 'scam_likely' && shares(r, live).length);
  if (bad.length) add('seen_in_a_scam', 'scam_likely', `${say(shares(bad[0], live)[0])} was in a known scam sent to ${bad[0].member}.`, bad);

  // 3. The same phone, UPI ID or website told somebody else a different story.
  // "Dr Vikas, your nephew" who later collects for the temple is one person with one name. A bank
  // or police caller gets no such pass, and neither does anyone who wants a code or the phone.
  const samePerson = (r) => !asks.includes('code') && !asks.includes('remote') && (r.claims.every((c) => LOOSE.has(c)) || names.every((c) => LOOSE.has(c)))
    && [...nameWords(r.text, ours)].some((w) => nameWords(now.text, ours).has(w));
  const other = contactsBefore.filter((r) => shares(r, live).length && !samePerson(r) && at - Date.parse(r.at) < 30 * DAY && storyChanged(r.claims, names, r.brands, now.brands));
  if (other.length) {
    const o = other[0], money = pressing || o.asks.some((a) => PRESSURE.has(a));
    add('story_changed', money ? 'scam_likely' : 'suspicious',
      `${say(shares(o, live)[0])} said it was ${story(o.claims, o.brands)} to ${o.member} and ${story(names, now.brands)} to ${now.member}.`, other);
  }

  // 3a. The same stranger wants something now, and nothing ties it to what they told somebody else.
  const apart = !other.length && me?.startsWith('phone:') && !cleared(me) && !now.relative && (pressing || amount >= 100)
    ? contactsBefore.filter((r) => r.ids[0] === me && r.member !== now.member && at - Date.parse(r.at) < 30 * DAY && !together(r)) : [];
  if (apart.length && apart.length === contactsBefore.filter((r) => r.ids[0] === me).length)
    add('no_common_thread', 'suspicious', `${say(me)} also wrote to ${apart[0].member} about something else ("${apart[0].text.slice(0, 70)}…"). Ask them who they are.`, apart);

  // 3b. Two strangers, two stories, one place for the money.
  const payTo = live.filter((id) => /^(?:upi|site|link):/.test(id));
  const cashier = contactsBefore.filter((r) => r.ids[0] !== me && shares(r, payTo).length && (storyChanged(r.claims, names, r.brands, now.brands) || (!together(r) && !explainsHandle(now.text, shares(r, payTo)[0]))));
  if (cashier.length && !bad.length && !other.length)
    add('same_payee', 'suspicious', `${say(shares(cashier[0], payTo)[0])} was also in a message to ${cashier[0].member} from a different sender.`, cashier);

  // 4. Somebody says they are one of us, from a number that is not theirs.
  let callFirst = null;
  if (now.relative && me && !saved.has(me)) {
    const who = family.find((f) => new RegExp(`(?<!\\p{L})${f.name}(?!\\p{L})`, 'iu').test(now.text) && f.name !== now.member);
    callFirst = who?.name || null;
    if (pressing && !cleared(me)) add('not_their_number', 'scam_likely', `It says it is ${who ? who.name : 'family'}, but this is not ${who ? who.name + "'s" : 'a'} saved number, and it asks for money or a code.`, []);
  }

  // 5. The same script reached the family from another sender, with another link.
  if (live.length && linkOf(now.ids).length) {
    const twins = contactsBefore.filter((r) => r.ids[0] !== me && linkOf(r.ids).length && !shares(r, linkOf(now.ids)).length && sameScript(r.text, now.text) >= 0.5);
    if (twins.length) {
      const known = twins.some((r) => r.engine === 'scam_likely' || r.ids.some((id) => ruling[id]?.ruling === 'scam'));
      add('same_script', known ? 'scam_likely' : 'suspicious', `Almost the same words came to ${twins[0].member} from another sender with another link.`, twins);
    }
  }

  // 6. A stranger asked about the family, and now a stranger who knows us wants something.
  if (me && !cleared(me) && now.engine !== 'scam_likely') {
    const fishing = contactsBefore.filter((r) => r.asks.includes('personal') && !cleared(r.ids[0]) && at - Date.parse(r.at) < 10 * DAY)
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 1);
    const aboutUs = family.some((f) => f.name !== now.member && new RegExp(`(?<!\\p{L})${f.name}(?!\\p{L})`, 'iu').test(now.text));
    const heavy = names.some((n) => ['police', 'school', 'hospital', 'office'].includes(n)) || asks.includes('code') || asks.includes('remote') || Number(String(now.amount || 0).replaceAll(',', '')) >= 5000;
    const sameName = fishing.length ? [...nameWords(fishing[0].text, ours)].filter((w) => nameWords(now.text, ours).has(w) || new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, 'iu').test(now.text)) : [];
    const wants = pressing || amount >= 1000;
    if (fishing.length && (wants ? aboutUs || heavy || sameName.length : names.includes('police'))) {
      add('after_questions', 'suspicious', `${fishing[0].member} was asked personal questions by a stranger a few days ago ("${fishing[0].asked || '…'}"). This caller may be using the answers.`, fishing);
      if (aboutUs) callFirst ||= family.find((f) => f.name !== now.member && now.text.toLowerCase().includes(f.name.toLowerCase()))?.name;
    }
  }

  const memory = reasons.reduce((v, r) => worse(v, r.verdict), 'no_known_pattern');
  // A person's "this one is genuine" removes the family's suspicion, never the message's own.
  return { verdict: worse(now.engine, memory), from_memory: memory, reasons, call_first: callFirst };
}
