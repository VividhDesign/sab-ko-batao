// Reads one message and lists what can be compared with other messages:
// identifiers (who is behind it), claims (who they say they are) and asks (what they want).
import { cue, URL_RE, C, OTP_REQUEST } from '../engine/patterns.js';

const digits = (s) => s.replace(/\D/g, '');

/** "+91 98111 20345" and "098111-20345" are the same phone. Short codes and names stay as they are. */
export function phoneId(raw) {
  const d = digits(raw);
  return d.length >= 10 ? 'phone:' + d.slice(-10) : null;
}
export function senderId(from) {
  return phoneId(from) || 'sender:' + String(from).trim().toUpperCase();
}

const UPI = /(?<![\w.])[a-z0-9][a-z0-9._-]{1,60}@[a-z]{2,20}(?![\w.@-]*\.[a-z])/giu;
const PHONE = /(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g;
// Anyone can put a link to these in a message, so sharing one connects nobody.
const SHARED_HOSTS = /(?:^|\.)(?:google\.com|youtube\.com|wa\.me|whatsapp\.com|amazon\.in|flipkart\.com|paytm\.com|gov\.in|nic\.in)$/;
const SHORTENERS = /^(?:bit\.ly|tinyurl\.com|t\.co|cutt\.ly|is\.gd|goo\.gl|rb\.gy)$/;

export function hostOf(url) {
  return url.replace(/^https?:\/\//i, '').split(/[/?#:]/)[0].toLowerCase().replace(/^www\./, '').replace(/[.,)]+$/, '');
}

/** Every identifier inside the text and the sender's own, without duplicates. */
export function identifiers(text, from) {
  const ids = [];
  if (from) ids.push(senderId(from));
  for (const m of text.matchAll(PHONE)) ids.push(phoneId(m[0]));
  for (const m of text.matchAll(UPI)) ids.push('upi:' + m[0].toLowerCase());
  for (const m of text.replace(UPI, ' ').matchAll(URL_RE)) {
    const host = hostOf(m[0]);
    if (SHARED_HOSTS.test(host)) continue;
    ids.push(SHORTENERS.test(host) ? 'link:' + m[0].toLowerCase().replace(/^https?:\/\//, '') : 'site:' + host);
  }
  return [...new Set(ids.filter(Boolean))];
}

// Who the sender says they are. One honest number keeps one of these; a fraud's number changes it.
const CLAIMS = {
  bank: cue('sbi', 'hdfc', 'icici', 'axis bank', 'kotak', 'pnb', 'bank (?:se|officer|manager|branch|executive)', 'from (?:the |your )?bank', 'credit card (?:team|department|division)', 'paytm', 'phonepe', 'बैंक से'),
  courier: cue('courier', 'delhivery', 'blue ?dart', 'dtdc', 'fedex', 'ekart', 'india post', 'parcel', 'delivery (?:boy|partner|agent)', 'कूरियर', 'पार्सल'),
  telecom: cue('airtel', 'jio (?:se|care|customer)', 'vodafone', 'bsnl', 'from (?:jio|vi)', 'telecom', 'sim (?:to|upgrade|block)' + '[\\p{L}]*'),
  electricity: cue('electricity', 'bijli', 'power supply', 'बिजली'),
  gas: cue('gas (?:subsidy|agency|connection|cylinder)', 'lpg', 'गैस'),
  tv: cue('tv recharge', 'dish ?tv', 'tata ?(?:sky|play)', 'cable (?:tv|wala|bill)'),
  police: cue('police', 'cbi', 'cyber (?:cell|crime)', 'sub ?inspector', 'inspector', 'crime branch', 'narcotics', 'customs', 'पुलिस'),
  school: cue('principal', 'school', 'college', 'tuition', 'teacher', 'ptm', 'dps', 'स्कूल'),
  hospital: cue('hospital', 'dr\\.? \\p{L}+', 'doctor', 'lab reports?', 'blood bank', 'platelets?', 'asha didi', 'अस्पताल'),
  charity: cue('daan', 'donation', 'bhandar[ae]', 'mandir', 'temple', 'trust', 'relief', 'दान', 'मंदिर'),
  recruiter: cue('hr', 'recruit' + '[\\p{L}]*', 'part ?time (?:job|work)', 'work from home', 'reviewers?', 'joining (?:kit|letter)', 'background verification'),
  buyer: cue('olx', 'quikr', 'laptop wala ad', '(?:your|aapka) (?:ad|sofa|bike|car)', 'army', 'posted at', 'unit ka'),
  property: cue('flat (?:available|for rent)', 'broker', 'property', '(?:2|3) ?bhk', 'to hold (?:it|the flat)'),
  tradesman: cue('plumber', 'electrician', 'carpenter', 'painting work', 'nal theek', 'doodh', 'milk', 'maid', 'kabadi'),
  insurance: cue('lic', 'policy', 'insurance', 'बीमा'),
  society: cue('society', 'treasurer', 'rwa', 'block [a-z]', 'maintenance', 'guard', 'gate (?:se|no)', 'सोसाइटी'),
  water: cue('jal board', 'water (?:board|supply|bill)', 'pani ka (?:bill|connection)'),
  land: cue('patwari', 'zameen', 'land record[\\p{L}]*', 'registry office', 'nagar nigam', 'municipal[\\p{L}]*'),
  loan: cue('(?:personal|instant|home|business) loan', 'pre-?approved', 'लोन'),
  shop: cue('(?:amazon|flipkart|myntra|meesho|zomato|swiggy|blinkit|zepto) (?:support|care|team|se)', 'from (?:amazon|flipkart|myntra|meesho|zomato|swiggy)'),
  toll: cue('fastag', 'toll'),
  tax: cue('income tax', 'pan (?:card|\\d)', 'itr', 'gst'),
  club: cue('gym', 'club', 'membership'),
  tickets: cue('(?:concert|match|movie|ipl) (?:pass|ticket)[\\p{L}]*', 'passes available'),
  contest: cue('contest', 'lucky draw', 'your vote', 'kbc'),
  matrimony: cue('shaadi', 'matrimon[\\p{L}]*', 'rishta'),
  survey: cue('survey', 'sarve', 'census', 'jangan?ana', 'सर्वे'),
  office: cue('office se', 'from (?:papa|your husband|your father)[’\']?s office', '(?:papa|sir)[’\']?s office', 'assistant', 'your (?:boss|manager|ceo)'),
  pension: cue('pension', 'पेंशन'),
};
// Claims that ordinary people mix in one breath: the milkman is a tradesman either way.
const COMPATIBLE = [['bank', 'insurance'], ['electricity', 'society'], ['society', 'tradesman'], ['school', 'hospital'], ['recruiter', 'office'], ['charity', 'society'], ['society', 'courier'], ['society', 'water'], ['society', 'electricity'], ['shop', 'courier'], ['survey', 'school'], ['survey', 'land'], ['toll', 'bank'], ['loan', 'bank'], ['tax', 'bank'], ['water', 'tradesman'], ['gas', 'tradesman'], ['gas', 'courier']];

// One caller can carry parcels for many shops, but nobody works for two banks.
const ONE_EMPLOYER = {
  bank: ['sbi', 'hdfc', 'icici', 'axis', 'kotak', 'pnb', 'canara', 'bob', 'yes bank', 'idfc', 'paytm', 'phonepe'],
  telecom: ['airtel', 'jio', 'vodafone', 'bsnl'],
  recruiter: ['amazon', 'flipkart', 'google', 'tcs', 'infosys', 'wipro', 'myntra', 'meesho'],
};

const RELATIVE = cue('(?:mummy|mumma|maa|papa|dad|mom|dadi|dada|nani|nana|chacha|chachi|mausi|bua|didi|bhaiya|uncle|aunty),? (?:main|mein|it[’\']?s|this is|i am) \\p{L}+', '(?:mummy|mumma|maa|papa|dad|mom) \\p{L}+ (?:here|bol raha|bol rahi)', 'hi (?:mummy|mumma|maa|papa|dad|mom)', 'मम्मी मैं', 'पापा मैं', 'दादी मैं');

const ASKS = {
  money: cue('(?:bhej|transfer|send|pay|jama|deposit)[\\p{L}]*', 'donat[\\p{L}]+', 'daan', 'advance', 'fee rs', '(?:upi|qr)', '\\d{3,} (?:rupaye |rs )?(?:chahiye|lagenge)', '(?:file|processing) charge', 'clear the (?:duty|dues|fee)', 'settle(?:d)?', 'भेज[\\p{L}\\p{M}]*'),
  code: [...OTP_REQUEST, cue('(?:you will |aapko )?(?:get|aayega|receive) (?:a |ek )?(?:code|otp)', 'keep (?:it|the code) ready', 'code (?:bata|batao|share)', '(?:share|send|give me|tell me|forward) (?:me )?the (?:\\d digit )?(?:code|otp)')],
  remote: cue('any ?desk', 'team ?viewer', 'quick ?support', 'rust ?desk', 'screen ?share', 'apk', 'app download (?:kar|karein|karo)'),
  form: cue('(?:fill|bharein|bhar dijiye|submit) (?:the |this )?form', 'form (?:bharein|bhare|bharo|fill)', 'click', 'confirm the address', 'open the link', 'complete (?:the )?process', 'kitab ka photo', 'passbook ka photo'),
  personal: cue('(?:kaunse?|which|what|konse) (?:college|school|bank|company|office)', 'kahan (?:rehta|rehti|rehte|hai|kaam)', 'personal number', 'number de (?:do|dijiye)', 'is (?:he|she) (?:travelling|traveling|home|at home)', 'ghar (?:par|pe|mein) kaun', 'khata (?:humare|hamare)', '(?:use|used) karti hain', 'credit card use', 'kaun kaun rehta', 'which bank', 'ka naam aur', 'who (?:else )?(?:is|lives) (?:at|in) (?:your )?home', 'survey'),
};

// "Which company is he in?", "kheti kiske naam hai?": a question about somebody at home.
const QUESTION = cue('kahan', 'kis(?:ke|ki|ka|e)?', 'kaunsi?', 'kaunse', 'kaun', 'konsi?', 'kya (?:karta|karti|karte|naam)', 'which', 'where', 'what does', 'poora naam', 'full name', 'gotra', 'date of birth');
const SOMEONE = cue('beta', 'bete', 'beti', 'pota', 'pote', 'poti', 'uska', 'uski', 'unka', 'unki', 'woh', 'he', 'she', 'his', 'her', '(?:your|aapk[aei]) (?:son|daughter|husband|wife|ghar)', 'ghar mein', 'sir ka', 'naam (?:bhej|bata)[\\p{L}]*');

export const CLAIM_IDS = Object.keys(CLAIMS);
export const ASK_IDS = Object.keys(ASKS);
const hit = (res, text) => [res].flat().map((re) => { re.lastIndex = 0; const m = re.exec(text); re.lastIndex = 0; return m && m[0]; }).find(Boolean) || null;

/** Read one message. Every claim and ask carries the exact words it was read from. */
export function readMessage({ text, from = '', names = [] }) {
  const t = String(text).normalize('NFC');
  const claims = Object.entries(CLAIMS).map(([id, re]) => ({ id, words: hit(re, t) })).filter((c) => c.words);
  // "Mera phone chori ho gaya. Aman." signs with a name of ours just like "Papa main Aman" does.
  const signed = names.length ? t.match(new RegExp(`(?:^|[.!?\\n]\\s*)(?:${names.join('|')})(?=\\s*(?:[.!?\\n]|$))|(?:main|this is|it[’']s) (?:${names.join('|')})(?!\\p{L})`, 'iu')) : null;
  const relative = hit(RELATIVE, t) || (signed && signed[0].replace(/^[.!?\s]+/, ''));
  const asks = Object.entries(ASKS).map(([id, re]) => ({ id, words: hit(re, t) })).filter((a) => a.words);
  const about = names.length ? hit(cue(...names), t) : null;
  if (!asks.some((a) => a.id === 'personal') && hit(QUESTION, t) && (about || hit(SOMEONE, t))) asks.push({ id: 'personal', words: t.slice(0, 80) });
  const brands = claims.flatMap((c) => (ONE_EMPLOYER[c.id] || []).filter((b) => hit(cue(b), t)));
  return { ids: identifiers(t, from), claims, brands, relative, asks, urgent: hit(C.urgency, t), amount: (t.match(/(?<![\w-])\d{1,3}(?:,\d{2,3})+|(?<![\w-])\d{3,6}(?![\w-])/) || [null])[0] };
}

/** True when the two lists of claims cannot be the same honest caller. */
export function storyChanged(before, now, brandsBefore = [], brandsNow = []) {
  if (brandsBefore.length && brandsNow.length && before.some((a) => ONE_EMPLOYER[a] && now.includes(a)) && !brandsBefore.some((b) => brandsNow.includes(b))) return true;
  if (!before.length || !now.length) return false;
  return !before.some((a) => now.some((b) => a === b || COMPATIBLE.some(([x, y]) => (a === x && b === y) || (a === y && b === x))));
}
