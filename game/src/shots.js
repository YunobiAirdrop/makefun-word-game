/* Screenshot scenes behind ?shot=start|play|end&seed=N. Each scene plays the
   real rules forward — real drops from the seeded chute, real words found by
   searching the pile, real pops — so every screenshot is a frame a player
   could honestly reach, and the same seed always stages the same frame. */
import { COLUMNS, ROWS, columnHeight, dropCurrent, popCells } from './board.js';
import { isPrefix, isWord } from './dictionary.js';
import { awardFor, comboAfterPop } from './scoring.js';

/** Drop the current letter into the shortest column (keeps the pile even). */
function dropIntoShortest(game) {
  const board = game.board;
  let best = 0;
  for (let column = 1; column < COLUMNS; column += 1) {
    if (columnHeight(board, column) < columnHeight(board, best)) best = column;
  }
  board.dropperColumn = best;
  return dropCurrent(board);
}

/**
 * Find a traceable word on the board: depth-first from every tile, following
 * dictionary prefixes. Prefers words of 5–7 letters; returns { path, word }.
 */
export function findTraceableWord(board, minLength = 5) {
  const used = new Set();
  const path = [];
  let bestFound = null;
  const key = (row, column) => row * COLUMNS + column;
  function search(row, column, word) {
    const next = word + board.cells[row][column];
    if (!isPrefix(next)) return;
    path.push({ row, column });
    used.add(key(row, column));
    if (next.length >= minLength && isWord(next)) {
      if (bestFound === null || next.length > bestFound.word.length) {
        bestFound = { path: [...path], word: next };
      }
    }
    if (next.length < 8 && (bestFound === null || bestFound.word.length < 7)) {
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const r = row + dr;
          const c = column + dc;
          if (r < 0 || r >= ROWS || c < 0 || c >= COLUMNS) continue;
          if (board.cells[r][c] === null || used.has(key(r, c))) continue;
          search(r, c, next);
        }
      }
    }
    path.pop();
    used.delete(key(row, column));
  }
  for (let row = ROWS - 1; row >= 0; row -= 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      if (board.cells[row][column] !== null) search(row, column, '');
    }
  }
  return bestFound;
}

/** Pop a found word for real: score it, list it, clear its tiles. */
function popFound(game, found) {
  const points = awardFor(found.word, game.combo);
  game.score += points;
  game.best = Math.max(game.best, game.score);
  game.found.push({ word: found.word, points });
  game.combo = comboAfterPop(game.combo);
  popCells(game.board, found.path);
}

/**
 * Stage the named scene on `game` (already reset with a seeded chute).
 * Returns which overlay main.js should show: 'title', 'over' or null.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    for (let i = 0; i < 30; i += 1) dropIntoShortest(game);
    for (let round = 0; round < 3; round += 1) {
      const found = findTraceableWord(game.board, 4);
      if (found === null) break;
      popFound(game, found);
      game.combo = 1;
      for (let i = 0; i < 7; i += 1) dropIntoShortest(game);
    }
    const staged = findTraceableWord(game.board, 5) ?? findTraceableWord(game.board, 3);
    if (staged !== null) game.trace.path = staged.path;
    return null;
  }
  if (name === 'end') {
    let guard = 0;
    while (!game.board.over && guard < 300) {
      guard += 1;
      if (guard % 9 === 0) {
        const found = findTraceableWord(game.board, 4);
        if (found !== null) { popFound(game, found); continue; }
      }
      if (!dropIntoShortest(game)) break;
    }
    game.board.over = true;
    return 'over';
  }
  for (let i = 0; i < 12; i += 1) dropIntoShortest(game);
  return 'title';
}
