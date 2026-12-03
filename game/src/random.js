/* A tiny seeded random number generator (mulberry32): the same seed always deals
   the same letters, so screenshot scenes and shared challenges are reproducible. */

/** Create a generator from a numeric seed; each call returns a float in [0, 1). */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick an integer in [0, count) from a generator made by createRandom. */
export function randomIndex(nextRandom, count) {
  return Math.floor(nextRandom() * count);
}
