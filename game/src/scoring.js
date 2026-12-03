/* Scoring: a popped word pays its letters' values times its length, times the
   current combo. Popping again before the next drop raises the combo (to ×5);
   dropping a tile resets it to ×1. Longer words earn louder praise. */
import { LETTER_VALUES } from './letters.js';

/** The most the combo multiplier can reach. */
export const MAX_COMBO = 5;

/** Points a word pays before the combo: letter values summed, times length. */
export function wordPoints(word) {
  let sum = 0;
  for (const letter of word.toUpperCase()) sum += LETTER_VALUES[letter] ?? 0;
  return sum * word.length;
}

/** The full award for popping `word` at the given combo multiplier. */
export function awardFor(word, combo) {
  return wordPoints(word) * combo;
}

/** The praise word for a popped word, by its length. */
export function praiseFor(word) {
  switch (Math.min(word.length, 8)) {
    case 3: return 'Good!';
    case 4: return 'Great!';
    case 5: return 'Superb!';
    case 6: return 'Brilliant!';
    case 7: return 'Amazing!';
    default: return 'LEGENDARY!';
  }
}

/** The combo multiplier after a pop at `combo` (it climbs by one, capped). */
export function comboAfterPop(combo) {
  return Math.min(MAX_COMBO, combo + 1);
}
