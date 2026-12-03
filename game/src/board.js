/* The board: a grid of letter tiles, COLUMNS wide and ROWS tall, row 0 at the
   top. Dropping puts a tile on top of a column's stack; popping removes tiles
   and lets everything above them tumble down. Pure state, no DOM in here. */
import { createChute } from './letters.js';

export const COLUMNS = 8;
export const ROWS = 11;

/** An empty board: every cell null, ready for the first drop. */
export function createBoard(nextRandom) {
  return {
    cells: Array.from({ length: ROWS }, () => Array(COLUMNS).fill(null)),
    chute: createChute(nextRandom),
    current: null,
    next: null,
    dropperColumn: 3,
    drops: 0,
    over: false,
  };
}

/** Deal the first two chute letters (the falling one and the one after it). */
export function startBoard(board) {
  board.current = board.chute.nextLetter();
  board.next = board.chute.nextLetter();
}

/** The row a tile dropped in `column` would land on, or -1 when it is full. */
export function landingRow(board, column) {
  for (let row = ROWS - 1; row >= 0; row -= 1) {
    if (board.cells[row][column] === null) return row;
  }
  return -1;
}

/** How many tiles already sit in a column. */
export function columnHeight(board, column) {
  let height = 0;
  for (let row = 0; row < ROWS; row += 1) if (board.cells[row][column] !== null) height += 1;
  return height;
}

/**
 * Drop the current letter into the dropper's column. Returns false and ends
 * the game when the column is already full to the top — the avalanche wins.
 */
export function dropCurrent(board) {
  const row = landingRow(board, board.dropperColumn);
  if (row === -1) {
    board.over = true;
    return false;
  }
  board.cells[row][board.dropperColumn] = board.current;
  board.current = board.next;
  board.next = board.chute.nextLetter();
  board.drops += 1;
  return true;
}

/** Remove the traced cells and let each column's tiles above them fall. */
export function popCells(board, path) {
  for (const { row, column } of path) board.cells[row][column] = null;
  for (let column = 0; column < COLUMNS; column += 1) {
    const stack = [];
    for (let row = ROWS - 1; row >= 0; row -= 1) {
      if (board.cells[row][column] !== null) stack.push(board.cells[row][column]);
    }
    for (let row = ROWS - 1; row >= 0; row -= 1) {
      board.cells[row][column] = stack[ROWS - 1 - row] ?? null;
    }
  }
}

/** The tallest column on the board (how close the avalanche is). */
export function tallestColumn(board) {
  let tallest = 0;
  for (let column = 0; column < COLUMNS; column += 1) {
    tallest = Math.max(tallest, columnHeight(board, column));
  }
  return tallest;
}
