// Do two messages from one stranger belong together? An honest caller says who they are each
// time: "Maruti service, Sector 9", "Bhabhi, Verma, LIC wala". A fraud working through a family
// becomes somebody new for each person. This needs no list of trades, only the words themselves.
import { cue } from '../engine/patterns.js';

// Words any two messages may share by chance: greetings, small words, payment and hurry words.
const COMMON = new Set(`the and for you your yours with this that from have has had was were will would can could should are not but all any one two three get got now new out our their them then there here please pls dear hello namaste namaskar good morning evening afternoon sir madam maam mam mata uncle aunty aunti auntie bhai bhaiya bhabhi didi beta beti amma chacha chachi
call calling called message send sent sending pay paid payment paying transfer money amount rupees rupaye paise only free offer today tomorrow yesterday week month year time days hours minutes number phone mobile online account card details update updated verify verification confirm confirmed click link open form fill share code help need want take make made come coming going ready approved pending urgent immediately quickly just once also still last first next more some what when where which who how why
hai hain haan nahi nahin mat aap aapka aapki aapke apna apne apni mera meri mere hum humare hamare main mein hoon hun raha rahi rahe rha bol bolo kar karo kare karein karna karke kijiye dijiye dena dein diya liye lijiye lena liya gaya gayi gaye hua hui hue hona hoga hogi jayega jayegi jaye aana aaya aayi aaye aayega aayenge wala wali wale yeh woh usko isko iska uska unka kya kab kahan kaun kaunsi kaunsa kitna kitne sab kuch bhi toh tak par per pe se ko ka ki ke aur ya phir abhi aaj kal subah shaam din baje jaldi turant ghar bhej bhejo bhejiye bhejna rupay fees fee charge charges advance deposit jama baaki paisa theek thik acha accha bas ek do teen ji haanji wapas naam bata batao bataiye number message milega milenge mil sakta sakti sakte chahiye chahie sirf keval
office company team service services customer support care officer agent department desk home house family registration register complete completed process request received receive interested`.split(/\s+/));
const KIN = '(?:mata ?ji|mummy|mumma|maa|papa|dad|dadi|dada|didi|bhaiya|bhabhi|aunty|uncle|madam|sir|son|father|mother|wife|husband|beta|bete)';
/** "didi ko bola tha", "your father's car": the caller points at someone else in the family. */
const REFERS = cue(KIN + ' (?:ko|ne|se|ka|ke|ki) \\p{L}+', 'your (?:son|father|mother|wife|husband|daughter)[’\']?s \\p{L}+');

const stem = (w) => (w.length > 5 ? w.slice(0, 5) : w);
/** The words that say what a message is about, cut to their first five letters. */
export function topics(text, skip = []) {
  const t = String(text).replace(/https?:\/\/\S+|\S+@\S+/g, ' ').replace(/[@._]/g, ' ').toLowerCase(), out = new Set();
  for (const w of t.match(/[\p{L}\p{M}]{3,}/gu) || []) if (!COMMON.has(w) && !skip.includes(w)) out.add(stem(w));
  return out;
}
export const sharedTopics = (a, b, skip = []) => { const x = topics(a, skip), y = topics(b, skip); return [...x].filter((w) => y.has(w)); };
/** Does this message explain the UPI ID it wants money on? "Verma Electric" explains verma.electric@okaxis. */
export function explainsHandle(text, id) {
  const said = topics(String(text).replace(/\S+@\S+/g, ' ')), handle = id.replace(/^\w+:/, '').split('@')[0];
  return [...topics(handle.replace(/[._-]/g, ' '))].some((w) => said.has(w));
}
export const refersToFamily = (text) => { REFERS.lastIndex = 0; return REFERS.test(text); };

/** Names in a message: capitalised words that do not open a sentence, plus "Mehta here", "se Mehta." */
export function nameWords(text, skip = []) {
  const out = new Set();
  for (const m of String(text).matchAll(/(?<=[\p{Ll},]\s)\p{Lu}\p{Ll}{2,}|\p{Lu}\p{Ll}{2,}(?= (?:here|bol|se\b|this side))/gu)) { const w = m[0].toLowerCase(); if (!COMMON.has(w) && !skip.includes(w)) out.add(w); }
  return out;
}
