/* Rendering: turns the board and game state into the page — tiles, the chute's
   dropper, the HUD numbers, the trace bar, the found-words list and the
   floating praise banner. Everything a screenshot shows is drawn here. */
import { COLUMNS, ROWS } from './board.js';
import { LETTER_VALUES, isVowel } from './letters.js';
import { isTraced } from './trace.js';
import { isWord, isPrefix } from './dictionary.js';
import { awardFor } from './scoring.js';

const CELL = 50;
const GAP = 4;
const PAD = 10;

function el(id) {
  return document.getElementById(id);
}

/** Draw every cell of the board, lighting the tiles the trace passes through. */
export function renderBoard(board, trace) {
  const boardEl = el('board');
  boardEl.textContent = '';
  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.row = String(row);
      cell.dataset.column = String(column);
      const letter = board.cells[row][column];
      if (letter !== null) {
        const tile = document.createElement('div');
        tile.className = 'tile'
          + (isVowel(letter) ? ' vowel' : '')
          + (isTraced(trace, row, column) ? ' traced' : '');
        tile.textContent = letter;
        const value = document.createElement('span');
        value.className = 'value';
        value.textContent = String(LETTER_VALUES[letter]);
        tile.appendChild(value);
        cell.appendChild(tile);
      }
      boardEl.appendChild(cell);
    }
  }
}

/** Draw the chute: the falling letter over its column, and the next one up. */
export function renderChute(board) {
  const dropper = el('dropper');
  dropper.style.left = `${PAD + board.dropperColumn * (CELL + GAP) - 4}px`;
  el('dropper-letter').textContent = board.current ?? '';
  el('next-letter').textContent = board.next ?? '';
}

/** Draw the HUD numbers and the combo flame. */
export function renderHud(game) {
  el('score').textContent = String(game.score);
  el('best').textContent = String(game.best);
  el('combo').textContent = `×${game.combo}`;
  el('word-count').textContent = String(game.found.length);
}

/**
 * Draw the trace bar: the word being dragged, coloured by whether it already
 * counts, is on its way, or has run into a dead end, with the points it pays.
 */
export function renderTraceBar(board, trace, combo) {
  const tracedEl = el('traced');
  const pointsEl = el('traced-points');
  const word = trace.path.map(({ row, column }) => board.cells[row][column] ?? '').join('');
  if (word.length === 0) {
    tracedEl.textContent = 'Drag across tiles to trace a word';
    tracedEl.className = '';
    pointsEl.textContent = '';
    return;
  }
  tracedEl.textContent = word;
  if (isWord(word)) {
    tracedEl.className = 'valid';
    pointsEl.textContent = `Release to pop — ${awardFor(word, combo)} points`;
  } else if (isPrefix(word)) {
    tracedEl.className = '';
    pointsEl.textContent = word.length < 3 ? 'Words need 3 or more letters' : 'Keep going…';
  } else {
    tracedEl.className = 'invalid';
    pointsEl.textContent = 'No word starts like this — back up or let go';
  }
}

/** Draw the found-words panel, newest first, with each word's points. */
export function renderFound(game) {
  const list = el('found-list');
  list.textContent = '';
  for (const entry of [...game.found].reverse().slice(0, 8)) {
    const item = document.createElement('li');
    const word = document.createElement('b');
    word.textContent = entry.word;
    const points = document.createElement('span');
    points.textContent = `+${entry.points}`;
    item.append(word, points);
    list.appendChild(item);
  }
  el('found-empty').style.display = game.found.length === 0 ? '' : 'none';
}

/** Flash the praise banner ("Brilliant! CASTLE — 84 points") over the board. */
export function showBanner(html, millis = 1500) {
  const banner = el('banner');
  banner.innerHTML = html;
  banner.classList.remove('hidden');
  window.clearTimeout(showBanner.timer);
  showBanner.timer = window.setTimeout(() => banner.classList.add('hidden'), millis);
}

/** Show or hide the title / game-over overlay card. */
export function renderOverlay({ show, title, text, button }) {
  const overlay = el('overlay');
  overlay.classList.toggle('hidden', !show);
  if (!show) return;
  el('overlay-title').textContent = title;
  el('overlay-text').innerHTML = text;
  el('play-button').textContent = button;
}

/** Announce a line to the screen-reader status (never visible). */
export function announce(text) {
  el('status').textContent = text;
}
