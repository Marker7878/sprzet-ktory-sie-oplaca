/**
 * Moderacja opinii bez zewnętrznego API (PL / EN / DE / FR).
 * Odrzuca: wulgaryzmy i obrażanie, linki/spam, same wielkie litery,
 * < 10 znaków, same cyfry/symbole oraz bełkot.
 */
export type ModerationReason =
  | 'too_short' | 'no_letters' | 'all_caps' | 'link' | 'profanity' | 'gibberish';
export type ModerationResult = { ok: true } | { ok: false; reason: ModerationReason };

// Prefiksy (dopasowanie początku słowa, po normalizacji: bez ogonków, małe litery).
const BAD_PREFIX = [
  // PL
  'kurw', 'skurw', 'chuj', 'huj', 'jeban', 'jebac', 'jebn', 'pojeb', 'zjeb', 'pierdol', 'pierdal', 'spierdal',
  'pizd', 'ciul', 'fiut', 'gowno', 'gowniar', 'szmat', 'pedal', 'sukinsyn', 'idiot', 'debil', 'kretyn', 'cymbal', 'palant', 'dupek',
  // EN
  'fuck', 'shit', 'bitch', 'cunt', 'asshole', 'bastard', 'dickhead', 'wank', 'bollock', 'slut', 'whore', 'faggot', 'motherfuck',
  // DE
  'scheis', 'arsch', 'wichser', 'fotze', 'hurensohn', 'schwuchtel', 'depp', 'vollidiot', 'trottel', 'miststuck', 'schlampe',
  // FR
  'merde', 'putain', 'salope', 'connard', 'connasse', 'encule', 'enfoire', 'batard', 'couille', 'cretin', 'debile', 'imbecile', 'abruti', 'nique', 'niquer'
];
// Słowa dopasowywane dokładnie (krótkie / ryzyko fałszywych trafień).
const BAD_EXACT = new Set([
  'dupa', 'suka', 'cipa', 'cipka', 'pedal', 'dick', 'cock', 'prick', 'twat', 'fag', 'fags', 'retard', 'retarded', 'moron', 'morons',
  'nigger', 'nigga', 'niggers', 'piss', 'fick', 'ficken', 'ficker', 'fickt', 'hure', 'huren', 'spast', 'pute', 'putes', 'fdp', 'ntm', 'bordel'
]);
// Dopasowanie w tekście bez spacji (obejście typu "k u r w a").
const BAD_COMPACT = ['kurwa', 'pierdol', 'fuck', 'scheisse', 'merde', 'putain', 'arschloch', 'wichser', 'bitch'];

const KEYBOARD = ['qwert', 'asdf', 'zxcv', 'sdfg', 'dfgh', 'fghj', 'ghjk', 'hjkl', 'qwer', 'rtyu', 'tyui', 'uiop', 'xcvb', 'cvbn', 'vbnm'];
const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i' };

function fold(s: string): string {
  return s
    .toLowerCase()
    .replace(/ß/g, 'ss').replace(/ł/g, 'l').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/ø/g, 'o')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
const base = (s: string) => fold(s).replace(/[^a-z0-9]+/g, ' ').trim();
const leet = (s: string) =>
  fold(s).replace(/[013457@$!]/g, (c) => LEET[c] ?? c).replace(/[^a-z]+/g, ' ').replace(/([a-z])\1{2,}/g, '$1').trim();

const LINK_RE = /(https?:\/\/|ftp:\/\/|www\.)|[^\s@]+@[^\s@]+\.[a-z]{2,}|\b[a-z0-9-]{2,}\.(com|net|org|info|biz|ru|xyz|top|click|link|shop|io|cc|tk|ly|co\.uk|pl|de|fr|uk)\b/i;

function hasProfanity(text: string): boolean {
  const t = leet(text);
  const tokens = t.split(' ').filter(Boolean);
  if (tokens.some((w) => BAD_EXACT.has(w) || BAD_PREFIX.some((p) => w.startsWith(p)))) return true;
  const compact = t.replace(/ /g, '');
  return BAD_COMPACT.some((p) => compact.includes(p));
}

function isGibberish(text: string): boolean {
  const letters = fold(text).replace(/[^a-z]/g, '');
  if (/([a-z])\1{4,}/.test(letters)) return true;
  if (letters.length >= 10 && new Set(letters).size <= 3) return true;
  const tokens = base(text).split(' ').filter((w) => /[a-z]/.test(w));
  if (tokens.some((w) => KEYBOARD.some((k) => w.includes(k)))) return true;
  const flagged = tokens.filter(
    (w) => w.length > 25 || (w.length >= 6 && !/[aeiouy]/.test(w)) || /[^aeiouy0-9]{8,}/.test(w)
  );
  return tokens.length > 0 && flagged.length / tokens.length >= 0.5;
}

export function moderate(text: string): ModerationResult {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length < 10) return { ok: false, reason: 'too_short' };
  if (!/\p{L}/u.test(clean)) return { ok: false, reason: 'no_letters' };
  const letters = clean.replace(/[^\p{L}]/gu, '');
  if (letters.length >= 6 && letters === letters.toUpperCase() && letters !== letters.toLowerCase())
    return { ok: false, reason: 'all_caps' };
  if (LINK_RE.test(clean)) return { ok: false, reason: 'link' };
  if (hasProfanity(clean)) return { ok: false, reason: 'profanity' };
  if (isGibberish(clean)) return { ok: false, reason: 'gibberish' };
  return { ok: true };
}

/** Imię autora: łagodniejsze reguły (bez limitu 10 znaków i wielkich liter). */
export function moderateAuthor(name: string): ModerationResult {
  const clean = name.trim();
  if (clean.length < 2) return { ok: false, reason: 'too_short' };
  if (!/\p{L}/u.test(clean)) return { ok: false, reason: 'no_letters' };
  if (LINK_RE.test(clean)) return { ok: false, reason: 'link' };
  if (hasProfanity(clean)) return { ok: false, reason: 'profanity' };
  return { ok: true };
}

export function moderateReview(input: { author: string; body: string }): ModerationResult {
  const a = moderateAuthor(input.author);
  return a.ok ? moderate(input.body) : a;
}
