/* Tracing: the path a player drags across neighbouring tiles. A step may go
   to any of the 8 surrounding tiles, never onto a tile already in the path;
   dragging back onto the previous tile undoes the last step, like every good
   word game lets you do. */

/** True when two cells touch, diagonals included, and are not the same cell. */
export function areNeighbours(a, b) {
  return Math.abs(a.row - b.row) <= 1 && Math.abs(a.column - b.column) <= 1
    && !(a.row === b.row && a.column === b.column);
}

/** Start a fresh, empty trace. */
export function createTrace() {
  return { path: [], active: false };
}

/** Begin tracing at a cell (pointer went down on a tile). */
export function beginTrace(trace, cell) {
  trace.path = [cell];
  trace.active = true;
}

/**
 * Extend (or rewind) the trace as the pointer moves over a cell.
 * Returns true when the path changed.
 */
export function extendTrace(trace, cell) {
  if (!trace.active || trace.path.length === 0) return false;
  const last = trace.path[trace.path.length - 1];
  if (cell.row === last.row && cell.column === last.column) return false;
  const beforeLast = trace.path[trace.path.length - 2];
  if (beforeLast && cell.row === beforeLast.row && cell.column === beforeLast.column) {
    trace.path.pop();
    return true;
  }
  if (trace.path.some((p) => p.row === cell.row && p.column === cell.column)) return false;
  if (!areNeighbours(last, cell)) return false;
  trace.path.push(cell);
  return true;
}

/** The word a path spells on a board, in path order. */
export function traceWord(board, trace) {
  return trace.path.map(({ row, column }) => board.cells[row][column] ?? '').join('');
}

/** End the current trace and hand back the path that was drawn. */
export function finishTrace(trace) {
  const path = trace.path;
  trace.path = [];
  trace.active = false;
  return path;
}

/** True when a cell is part of the current trace (so render can light it). */
export function isTraced(trace, row, column) {
  return trace.path.some((p) => p.row === row && p.column === column);
}
