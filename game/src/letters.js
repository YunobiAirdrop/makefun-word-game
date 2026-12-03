/* The letter chute: which letters exist, how often each one falls, and what each
   is worth. Frequencies follow English usage, so real words keep forming; the
   chute also guarantees a vowel at least every five tiles (see nextLetter). */
import { randomIndex } from './random.js';

/** Points printed on each tile, by letter. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** How many of each letter sit in the chute's bag. */
const LETTER_COUNTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4, M: 2,
  N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1,
};

const VOWELS = 'AEIOU';

/** The full bag of letters, built once from LETTER_COUNTS. */
const BAG = [];
for (const letter of Object.keys(LETTER_COUNTS)) {
  for (let i = 0; i < LETTER_COUNTS[letter]; i += 1) BAG.push(letter);
}
const VOWEL_BAG = BAG.filter((letter) => VOWELS.includes(letter));

/** True when a letter is one of A E I O U (its tile wears the pink vowel face). */
export function isVowel(letter) {
  return VOWELS.includes(letter);
}

/**
 * A chute that deals letters from the bag with one promise: after four
 * consonants in a row, the next tile is always a vowel, so no board starves.
 */
export function createChute(nextRandom) {
  let sinceVowel = 0;
  return {
    /** Deal the next letter, honouring the vowel promise. */
    nextLetter() {
      const pool = sinceVowel >= 4 ? VOWEL_BAG : BAG;
      const letter = pool[randomIndex(nextRandom, pool.length)];
      sinceVowel = isVowel(letter) ? 0 : sinceVowel + 1;
      return letter;
    },
  };
}
