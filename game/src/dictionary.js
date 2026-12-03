/* Word lookup over the list in words.js: a Set for whole words plus a prefix
   set, so the trace bar can say "keep going" or "no word starts like this"
   while the player is still dragging. A traced word also counts when it is a
   plain plural of a listed word (CATS for CAT). */
import { WORD_TEXT } from './words.js';

const WORDS = new Set();
const PREFIXES = new Set();
for (const raw of WORD_TEXT.split(/\s+/)) {
  const word = raw.trim().toUpperCase();
  if (word.length < 3) continue;
  WORDS.add(word);
  for (let i = 1; i < word.length; i += 1) PREFIXES.add(word.slice(0, i));
}

/** How many words the dictionary holds (shown in the run log for testing). */
export function dictionarySize() {
  return WORDS.size;
}

/** True when `word` (any case) is a playable word of 3 or more letters. */
export function isWord(word) {
  const w = word.toUpperCase();
  if (w.length < 3) return false;
  if (WORDS.has(w)) return true;
  if (w.endsWith('S') && WORDS.has(w.slice(0, -1))) return true;
  if (w.endsWith('ES') && WORDS.has(w.slice(0, -2))) return true;
  return false;
}

/** True when some playable word starts with `prefix` (any case). */
export function isPrefix(prefix) {
  const p = prefix.toUpperCase();
  return p.length === 0 || PREFIXES.has(p) || WORDS.has(p);
}
