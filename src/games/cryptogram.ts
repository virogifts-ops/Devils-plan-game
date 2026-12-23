import { mulberry32 } from '../engine/rng';

export interface CryptogramPuzzle {
  plain: string;
  cipher: string;
  theme: string;
  /** plain letter -> cipher letter */
  key: Record<string, string>;
  /** Letters shown to the player from the start: cipher letter -> plain letter. */
  given: Record<string, string>;
}

export const PHRASES: { text: string; theme: string }[] = [
  { text: 'TRUST NO ONE BUT THE ARITHMETIC', theme: 'logic over faith' },
  { text: 'EVERY CLEVER PLAN HIDES ONE FATAL FLAW', theme: 'planning' },
  { text: 'PATIENCE BEATS SPEED WHEN THE CLOCK LIES', theme: 'time pressure' },
  { text: 'A GOOD LIAR NEVER NEEDS A SECOND STORY', theme: 'deception' },
  { text: 'THE QUIETEST PLAYER OFTEN HOLDS THE KEY', theme: 'rivals' },
  { text: 'WINNERS COUNT THE MOVES AND LOSERS COUNT THE LIVES', theme: 'winning' },
  { text: 'SILENCE IS A WEAPON AND A CONFESSION', theme: 'silence' },
  { text: 'NOBODY ESCAPES THE LOGIC OF THEIR OWN CHOICES', theme: 'consequences' },
  { text: 'FEAR MAKES EVERY SHADOW LOOK LIKE A RIVAL', theme: 'fear' },
  { text: 'BUILD YOUR WALLS BEFORE THE FIRE ARRIVES', theme: 'preparation' },
  { text: 'EVERY PUZZLE HAS A SOLUTION BUT NOT EVERY SOLUTION IS KIND', theme: 'puzzles' },
  { text: 'THE BRAVEST MOVE IS OFTEN THE ONE YOU CAN EXPLAIN', theme: 'courage' }
];

export function generateCryptogram(seed: number): CryptogramPuzzle {
  const rng = mulberry32(seed);
  const phrase = PHRASES[Math.floor(rng() * PHRASES.length)];
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  // Sattolo's algorithm gives one big cycle, so no letter ever encodes to itself.
  const shuffled = [...letters];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * i);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const key: Record<string, string> = {};
  letters.forEach((l, i) => { key[l] = shuffled[i]; });
  const cipher = phrase.text.split('').map(ch => (key[ch] ?? ch)).join('');
  // Start the player off with three decoded letters: the 2nd, 4th and 6th most common letters of the saying.
  const ranked = plainFrequencies(phrase.text).map(([l]) => l);
  const given: Record<string, string> = {};
  for (const idx of [1, 3, 5]) { const l = ranked[idx]; if (l) given[key[l]] = l; }
  return { plain: phrase.text, cipher, theme: phrase.theme, key, given };
}

/** Decode the cipher with the player's cipher->plain guesses; unknown letters become '_'. */
export function decodeWith(cipher: string, guess: Record<string, string>): string {
  return cipher.split('').map(ch => (ch === ' ' ? ' ' : (guess[ch] ?? '_'))).join('');
}

export function plainFrequencies(plain: string): [string, number][] {
  const counts: Record<string, number> = {};
  for (const ch of plain) if (ch !== ' ') counts[ch] = (counts[ch] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function lettersIn(cipher: string): string[] {
  return [...new Set(cipher.replace(/ /g, '').split(''))].sort();
}

export function frequencies(cipher: string): [string, number][] {
  const counts: Record<string, number> = {};
  for (const ch of cipher) if (ch !== ' ') counts[ch] = (counts[ch] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** Words that have the same repeat pattern as `word` (e.g. LETTER -> ABCCBD). */
export function patternOf(word: string): string {
  const seen: Record<string, string> = {};
  let next = 0;
  return word.split('').map(ch => (seen[ch] ??= String.fromCharCode(65 + next++))).join('');
}

/**
 * Common words that could be the plain text of one coded word, given the guesses so far.
 * A word fits if it has the same repeat pattern, matches letters already guessed, never uses a letter
 * that is already assigned to a different coded letter, and never leaves a letter as itself.
 */
export function candidateWords(cipherWord: string, guess: Record<string, string>, words: string[], limit = 12): string[] {
  const pattern = patternOf(cipherWord);
  const taken = new Map<string, string>(); // plain letter -> coded letter that owns it
  for (const [c, p] of Object.entries(guess)) taken.set(p, c);
  const out: string[] = [];
  for (const w of words) {
    if (w.length !== cipherWord.length || patternOf(w) !== pattern) continue;
    let ok = true;
    for (let i = 0; i < w.length && ok; i++) {
      const c = cipherWord[i], p = w[i];
      if (c === p) ok = false;
      else if (guess[c] !== undefined) ok = guess[c] === p;
      else if (taken.has(p)) ok = false;
    }
    if (ok) out.push(w);
    if (out.length >= limit) break;
  }
  return out;
}
