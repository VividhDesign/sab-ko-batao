// Six habits of fraud that need no script. The engine in engine/ knows whole scam scripts; a new
// story slips past it. These rules look at how the money, the code or the link is asked for, which
// changes much less than the story does. Each agent runs them on its own, with or without memory.
import { cue, URL_RE } from '../engine/patterns.js';

const UPI = /(?<![\w.])[a-z0-9][a-z0-9._-]{1,60}@[a-z]{2,20}(?![\w.@-]*\.[a-z])/iu;
const REAL_HOST = /(?:^|\.)(?:gov\.in|nic\.in|sbi|bank\.in|sbi\.co\.in|npci\.org\.in|indiapost\.gov\.in)$/;
const OFFICIAL = cue('(?:e-?)?challan', 'pan', 'aadhaa?r', 'ration card' + '[\\p{L}]*', 'voter (?:id|card|list|slip)', 'passport', 'fast? ?tag', 'pension', 'subsidy', 'kyc', 'smart meter', 'electricity', 'bijli', 'income tax', 'itr', 'gst', 'court', 'adalat', 'summons', 'e-?shram', 'ayushman', 'pm[- ]kisan', 'kisan', 'driving licen[cs]e', 'land record', 'zameen', 'property tax', 'jeevan pramaan', 'life certificate', 'चालान', 'पेंशन', 'राशन', 'आधार', 'सब्सिडी');
const DUES = cue('challan', 'fine', 'penalty', 'fast? ?tag', 'pension', 'passport', 'electricity', 'bijli', 'court', 'customs?', 'income tax', 'property tax', 'चालान', 'बिजली');
const BENEFIT = cue('refund[\\p{L}]*', '(?:pre-?approved|personal|instant|home|business|samuh) loan', 'loan (?:is |has been )?(?:approved|mil|sanction)[\\p{L}]*', 'job', 'internship', 'stipend', 'vacancy', 'salary', 'prize', 'inaam', 'gifts?', 'bonus', 'cashback', 'lottery', 'lucky', 'subsidy', 'scholarship', 'free', 'rent (?:of )?\\d[\\d,]*', '(?:monthly|per month) rent', 'earn', 'kamai', 'reviewers?', 'रिफंड', 'लोन', 'इनाम', 'मुफ़्त', 'नौकरी');
const FEE_FIRST = [
  cue('(?:registration|processing|file|form|security|laptop|joining|verification|activation|transport|refundable|token)(?: \\p{L}+)? (?:fees?|charges?|deposit|amount)', '(?:fees?|charge|deposit|registration|transport) (?:of |is |only )?(?:rs\\.? ?|₹ ?)?\\d[\\d,]*', '\\d[\\d,]* (?:rs |rupaye )?(?:only |ka |ki )?(?:fees?|charge|deposit|registration)', '\\d[\\d,]* (?:\\p{L}+ )?jama', 'to be paid first', 'refundable amount', '(?:clear|pay) the (?:duty|tax)', '(?:duty|tax|clearance) of \\d[\\d,]*'),
];
const CODE = cue('(?:share|tell|give|send|forward|read)(?: \\S+){0,4} (?:\\d|six|four) ?-?digit (?:number|code|no)', '(?:share|tell|give|send|forward)(?: \\S+){0,3} (?:code|number)(?: \\S+){0,3} (?:you (?:get|got|receive|received)|(?:that )?(?:came|comes) (?:on|to|in) your)', '(?:jo|aaya hua) (?:\\S+ )?(?:code|number) (?:aaya|aayega|aaye)(?: \\S+){0,3} (?:bata|bhej|share)[\\p{L}]*');
const SCREEN = cue('(?:share|show|dikha[\\p{L}]*)(?: \\S+){0,2} (?:upi |phone |mobile |bank )?screen', 'screen (?:share|dikha)[\\p{L}]*');
const DOOR = cue('delivery', 'at the door', 'डिलीवरी');
const APPROVE = [cue('request'), cue('approve', 'accept')];
const DEAL = cue('olx', 'quikr', 'listing', '(?:your|aapka|aapki) (?:ad|sofa|bike|car|laptop|phone|fridge|scooty|flat)', 'laptop wala ad', 'refund', 'i will (?:take|buy) it', 'send(?:ing)? (?:you )?the money');
const PAY_BY_QR = cue('send the money by qr', 'scan (?:kar[\\p{L}]*|this|the|my)?(?: \\S+){0,3} (?:to|for) (?:get|receive)', '\\d+ rupaye ka qr');
const LAW = cue('police', 'thana', 'thane', 'inspector', 'vakeel', 'lawyer', 'advocate', 'accident', 'gaadi se(?: \\S+){0,3} lag', 'fir', 'jail', 'caught', 'pakda', 'पुलिस', 'वकील', 'थाने');
const SETTLE = cue('settle[\\p{L}]*', 'nipat[\\p{L}]*', 'nipta[\\p{L}]*', 'rafa dafa', 'bail', 'zamanat', 'case (?:khatam|close)', 'निपट[\\p{L}\\p{M}]*', 'जमानत');
const STUCK = cue('stuck (?:at|in)', 'stranded', '(?:wallet|purse|bag|phone)(?: \\S+){0,2} (?:gone|lost|stolen|chori|kho|gir gaya)', 'lost my (?:wallet|purse|bag|phone)', 'phans gay[\\p{L}]*');

const hit = (re, t) => { for (const r of [re].flat()) { r.lastIndex = 0; const m = r.exec(t); r.lastIndex = 0; if (m) return m[0]; } return null; };
export const amountOf = (t) => Math.max(0, ...[...t.matchAll(/(?<![\w-])(?:\d{1,3}(?:,\d{2,3})+|\d{2,7})(?![\w-]|\.\w)/g)].map((m) => Number(m[0].replaceAll(',', ''))).filter((n) => n < 1900 || n > 2100));
const hosts = (t) => [...t.replace(UPI, ' ').matchAll(URL_RE)].map((m) => m[0].replace(/^https?:\/\//i, '').split(/[/?#:]/)[0].toLowerCase().replace(/[.,)]+$/, ''));

/**
 * :param text: one message. :param names: names of the family, so "Aman's car" counts as one of us.
 * :return: [{rule, verdict, text}] worst first, every one with the words it rests on.
 */
export function basics(text, names = []) {
  const t = String(text).normalize('NFC'), out = [];
  const add = (rule, verdict, why) => out.push({ rule, verdict, text: why, based_on: [] });
  const amount = amountOf(t), official = hit(OFFICIAL, t), dues = hit(DUES, t);
  const other = hosts(t).filter((h) => !REAL_HOST.test(h));
  const code = !hit(DOOR, t) && hit(CODE, t), screen = hit(SCREEN, t);
  if (code) add('code_wanted', 'scam_likely', `It wants the code from your phone ("${code}"). Nobody real needs it.`);
  if (screen) add('screen_wanted', 'scam_likely', `It wants to see your phone's screen ("${screen}"). That shows your codes and PIN.`);
  if (official && other.length) add('official_work_elsewhere', 'suspicious', `It talks about ${official}, but the link ${other[0]} is not a government or bank site.`);
  if (dues && UPI.test(t)) add('dues_to_a_person', 'suspicious', `It wants ${dues} money on a UPI ID (${t.match(UPI)[0]}). Pay that only in the official app or site.`);
  const benefit = hit(BENEFIT, t), fee = hit(FEE_FIRST, t);
  if (benefit && fee && amount >= 20) add('pay_to_receive', 'suspicious', `It promises something ("${benefit}") but wants money first ("${fee}").`);
  if (hit(DEAL, t) && ((hit(APPROVE[0], t) && hit(APPROVE[1], t)) || hit(PAY_BY_QR, t))) add('approve_to_receive', 'scam_likely', 'It says you will get money by approving a request or a QR. That sends money out, it never brings any in.');
  else if (hit(PAY_BY_QR, t)) add('approve_to_receive', 'suspicious', 'Nobody has to scan a QR to receive money.');
  const us = names.some((n) => new RegExp(`(?<!\\p{L})${n}(?!\\p{L})`, 'iu').test(t)) || hit(cue('(?:your|aapk[aei]) (?:son|daughter|beta|bete|beti|pota|husband|wife|papa)', 'bete ne', 'bete ko'), t);
  const law = hit(LAW, t), settle = hit(SETTLE, t);
  if (us && law && settle) add('trouble_for_money', 'scam_likely', `It says someone of yours is in trouble ("${law}") and money will settle it. Call them first.`);
  if (hit(STUCK, t) && amount >= 2000) add('stuck_and_asking', 'suspicious', `Someone in trouble wants ${amount}. Call them on the number you already have.`);
  return out.sort((a, b) => (a.verdict === b.verdict ? 0 : a.verdict === 'scam_likely' ? -1 : 1));
}
