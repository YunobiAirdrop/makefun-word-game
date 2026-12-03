/* Letterfall's controller: owns the game state, wires mouse, touch and
   keyboard to the board, and runs the drop → trace → pop loop. With ?shot= in
   the address it stages a screenshot scene instead of starting a live game. */
import { COLUMNS, createBoard, dropCurrent, popCells, startBoard } from './board.js';
import { createRandom } from './random.js';
import { createTrace, beginTrace, extendTrace, finishTrace, traceWord } from './trace.js';
import { isWord } from './dictionary.js';
import { awardFor, comboAfterPop, praiseFor } from './scoring.js';
import {
  announce, renderBoard, renderChute, renderFound, renderHud, renderOverlay,
  renderTraceBar, showBanner,
} from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? (shotName ? 1 : Date.now() % 2147483647));

const game = {
  board: createBoard(createRandom(seed)),
  trace: createTrace(),
  score: 0,
  best: 0,
  combo: 1,
  found: [],
  started: false,
};
startBoard(game.board);

function renderAll() {
  renderBoard(game.board, game.trace);
  renderChute(game.board);
  renderHud(game);
  renderTraceBar(game.board, game.trace, game.combo);
  renderFound(game);
}

function cellFromEvent(event) {
  const cell = event.target.closest('.cell');
  if (!cell) return null;
  return { row: Number(cell.dataset.row), column: Number(cell.dataset.column) };
}

function doDrop() {
  if (!game.started || game.board.over) return;
  game.combo = 1;
  if (!dropCurrent(game.board)) {
    renderAll();
    endGame();
    return;
  }
  renderAll();
}

function doPop(path) {
  const word = traceWord(game.board, { path });
  if (!isWord(word)) {
    if (word.length >= 3) announce(`${word} is not in the dictionary`);
    return;
  }
  const points = awardFor(word, game.combo);
  game.score += points;
  game.best = Math.max(game.best, game.score);
  game.found.push({ word, points });
  showBanner(`${praiseFor(word)} ${word}<small>+${points} points · combo ×${game.combo}</small>`);
  announce(`${word} popped for ${points} points`);
  game.combo = comboAfterPop(game.combo);
  popCells(game.board, path);
}

function endGame() {
  game.best = Math.max(game.best, game.score);
  const bestWord = game.found.reduce((a, b) => (b.points > (a?.points ?? -1) ? b : a), null);
  renderOverlay({
    show: true,
    title: 'BURIED!',
    text: `The avalanche wins this time. You scored <b>${game.score}</b> with `
      + `<b>${game.found.length}</b> words in ${game.board.drops} drops.`
      + (bestWord ? `<br>Best word: <b>${bestWord.word}</b> for ${bestWord.points} points.` : ''),
    button: 'Play again',
  });
  announce(`Game over. Final score ${game.score}.`);
}

function startGame() {
  game.score = 0;
  game.combo = 1;
  game.found = [];
  game.board = createBoard(createRandom(Date.now() % 2147483647));
  startBoard(game.board);
  game.trace = createTrace();
  game.started = true;
  renderOverlay({ show: false });
  renderAll();
}

const boardEl = document.getElementById('board');
boardEl.addEventListener('pointerdown', (event) => {
  if (!game.started || game.board.over) return;
  const cell = cellFromEvent(event);
  if (!cell) return;
  game.board.dropperColumn = cell.column;
  if (game.board.cells[cell.row][cell.column] !== null) {
    beginTrace(game.trace, cell);
  } else {
    doDrop();
    return;
  }
  renderAll();
});
boardEl.addEventListener('pointerover', (event) => {
  const cell = cellFromEvent(event);
  if (!cell) return;
  if (game.trace.active) {
    if (extendTrace(game.trace, cell)) renderAll();
  } else if (game.started && !game.board.over) {
    game.board.dropperColumn = cell.column;
    renderChute(game.board);
  }
});
window.addEventListener('pointerup', () => {
  if (!game.trace.active) return;
  const path = finishTrace(game.trace);
  if (game.started && !game.board.over && path.length > 0) doPop(path);
  renderAll();
});
window.addEventListener('keydown', (event) => {
  if (!game.started || game.board.over) return;
  if (event.key === 'ArrowLeft') game.board.dropperColumn = Math.max(0, game.board.dropperColumn - 1);
  else if (event.key === 'ArrowRight') game.board.dropperColumn = Math.min(COLUMNS - 1, game.board.dropperColumn + 1);
  else if (event.key === ' ' || event.key === 'ArrowDown') { doDrop(); event.preventDefault(); return; }
  else return;
  renderChute(game.board);
});
document.getElementById('play-button').addEventListener('click', startGame);

if (shotName) {
  game.started = true;
  const overlay = stageShot(shotName, game);
  if (overlay === 'title') {
    renderOverlay({
      show: true, title: 'LETTERFALL',
      text: 'The word game where the pile fights back.',
      button: 'Play',
    });
  } else if (overlay === 'over') {
    game.best = Math.max(game.best, game.score);
  }
  renderAll();
  if (overlay === 'over') endGame();
} else {
  renderOverlay({
    show: true, title: 'LETTERFALL',
    text: 'The word game where the pile fights back.',
    button: 'Play',
  });
  renderAll();
}
