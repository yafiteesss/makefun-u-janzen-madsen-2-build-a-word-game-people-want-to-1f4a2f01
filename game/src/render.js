// Vowel Thief — the painter: turns heist state into DOM. Every screen the
// player sees is built here: the HUD, the skeleton, the guess grid, the
// on-screen keyboard and the title / round / game-over overlays.
import { MAX_GUESSES, RANSOM_COST, WORDS_PER_HEIST } from './config.js';
import {
  SCREEN_OVER,
  SCREEN_PLAY,
  SCREEN_ROUND,
  SCREEN_TITLE,
  letterMarks,
  shownSkeleton,
} from './game.js';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function tile(letter, className) {
  const node = el('span', `tile ${className}`);
  node.textContent = letter ?? '';
  return node;
}

/** The top bar: score, keys, word number and streak. */
export function renderHud(heist, hud) {
  hud.replaceChildren();
  const score = el('div', 'hud-item', `SCORE ${heist.score}`);
  const keys = el('div', 'hud-item keys');
  keys.append(el('span', 'hud-label', 'KEYS '));
  for (let index = 0; index < 3; index += 1) {
    keys.append(el('span', index < heist.keys ? 'key on' : 'key off', '●'));
  }
  const word = el('div', 'hud-item', `WORD ${heist.wordIndex + 1} / ${WORDS_PER_HEIST}`);
  const streak = el('div', 'hud-item', `STREAK ×${heist.streak}`);
  hud.append(score, keys, word, streak);
}

/** The skeleton, the guess grid, the message line and the action buttons. */
export function renderBoard(heist, board, handlers) {
  board.replaceChildren();
  const round = heist.round;
  if (!round) return;

  const skeleton = el('div', 'skeleton');
  skeleton.append(el('div', 'skeleton-label', 'THE THIEF LEFT YOU:'));
  const tiles = el('div', 'skeleton-tiles');
  for (const letter of shownSkeleton(round)) {
    tiles.append(tile(letter, letter === null ? 'blank' : 'known'));
  }
  skeleton.append(tiles);
  board.append(skeleton);

  const grid = el('div', 'grid');
  for (let row = 0; row < MAX_GUESSES; row += 1) {
    const guess = round.guesses[row];
    const line = el('div', 'guess-row');
    for (let index = 0; index < round.word.length; index += 1) {
      if (guess) line.append(tile(guess.word[index], guess.marks[index]));
      else if (row === round.guesses.length) {
        line.append(tile(round.current[index] ?? null, 'typing'));
      } else line.append(tile(null, 'empty'));
    }
    grid.append(line);
  }
  board.append(grid);

  const message = el('div', 'message', heist.message ?? '');
  board.append(message);

  const actions = el('div', 'actions');
  const ransom = el(
    'button',
    'action ransom',
    `RANSOM A VOWEL — ${RANSOM_COST} PTS (R)`,
  );
  ransom.disabled =
    heist.screen !== SCREEN_PLAY ||
    round.ransomed ||
    heist.score < RANSOM_COST;
  ransom.addEventListener('click', handlers.onRansom);
  const howto = el('button', 'action howto', 'HOW TO PLAY (H)');
  howto.addEventListener('click', handlers.onHowTo);
  actions.append(ransom, howto);
  board.append(actions);

  const keyboard = el('div', 'keyboard');
  const marks = letterMarks(round);
  for (const row of KEY_ROWS) {
    const rowEl = el('div', 'key-row');
    for (const letter of row) {
      const key = el('button', `key ${marks.get(letter) ?? ''}`, letter);
      key.addEventListener('click', () => handlers.onKey(letter));
      rowEl.append(key);
    }
    if (row === 'ZXCVBNM') {
      const enter = el('button', 'key wide', 'ENTER');
      enter.addEventListener('click', handlers.onEnter);
      const back = el('button', 'key wide', '⌫');
      back.addEventListener('click', handlers.onBackspace);
      rowEl.append(enter, back);
    }
    keyboard.append(rowEl);
  }
  board.append(keyboard);
}

/** The full-screen overlay for the title, round-end and game-over screens. */
export function renderOverlay(heist, overlay, handlers, best) {
  overlay.replaceChildren();
  if (heist.screen === SCREEN_TITLE) {
    const panel = el('div', 'panel title-panel');
    panel.append(el('div', 'thief-word', 'V_W_L TH__F'));
    panel.append(el('h1', 'game-title', 'VOWEL THIEF'));
    panel.append(
      el('p', 'tagline', 'A thief stole every vowel. Steal them back.'),
    );
    const rules = el('ol', 'rules');
    const steps = [
      'The thief shows a word with its vowels stolen — only the consonants remain.',
      'Type a full-word guess. Green means the right letter in the right spot, amber the right letter in the wrong spot, grey means it is not in the word.',
      'Six guesses per word. Catch the word to score; miss it and you lose a key.',
      'Ransom: pay 25 points to buy back one stolen vowel, once per word.',
      `Ten words make a heist. Lose all three keys and you are busted.`,
    ];
    for (const step of steps) rules.append(el('li', null, step));
    panel.append(rules);
    panel.append(
      el(
        'p',
        'controls',
        'Controls: type letters · Enter to guess · Backspace to erase · R to ransom · or tap the keys below.',
      ),
    );
    const start = el(
      'button',
      'big-button',
      heist.helpOpen ? 'BACK TO THE HEIST' : 'START THE HEIST',
    );
    start.addEventListener('click', handlers.onStart);
    panel.append(start);
    overlay.append(panel);
    return;
  }
  if (heist.screen === SCREEN_ROUND) {
    const last = heist.lastRound;
    const panel = el('div', 'panel round-panel');
    if (last.won) {
      panel.append(el('h2', 'round-win', 'WORD CAUGHT!'));
      panel.append(el('p', 'round-word', last.word));
      panel.append(
        el(
          'p',
          'round-points',
          `+${last.points} points · ${last.used} of ${MAX_GUESSES} guesses · streak ×${heist.streak}`,
        ),
      );
    } else {
      panel.append(el('h2', 'round-lose', 'THE WORD ESCAPED'));
      panel.append(el('p', 'round-word', last.word));
      panel.append(
        el('p', 'round-points', `Out of guesses — a key is gone. ${heist.keys} left.`),
      );
    }
    const next = el('button', 'big-button', 'NEXT WORD →');
    next.addEventListener('click', handlers.onNext);
    panel.append(next);
    overlay.append(panel);
    return;
  }
  if (heist.screen === SCREEN_OVER) {
    const panel = el('div', 'panel over-panel');
    if (heist.over.won) {
      panel.append(el('h2', 'over-win', 'HEIST COMPLETE!'));
      panel.append(
        el('p', 'over-line', 'Every word restored. The thief is out of vowels.'),
      );
    } else {
      panel.append(el('h2', 'over-lose', 'BUSTED!'));
      panel.append(
        el('p', 'over-line', 'Out of keys — the thief keeps the vowels.'),
      );
    }
    const stats = el('div', 'stats');
    stats.append(el('div', 'stat', `FINAL SCORE  ${heist.score}`));
    stats.append(
      el('div', 'stat', `WORDS CAUGHT  ${heist.solved} / ${WORDS_PER_HEIST}`),
    );
    stats.append(el('div', 'stat', `BEST STREAK  ×${heist.bestStreak}`));
    stats.append(el('div', 'stat', `KEYS LEFT  ${heist.keys}`));
    if (best > 0) stats.append(el('div', 'stat', `BEST SCORE  ${best}`));
    panel.append(stats);
    const again = el('button', 'big-button', 'PLAY AGAIN');
    again.addEventListener('click', handlers.onRestart);
    panel.append(again);
    overlay.append(panel);
  }
}
