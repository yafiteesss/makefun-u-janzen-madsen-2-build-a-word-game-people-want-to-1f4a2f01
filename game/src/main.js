// Vowel Thief — boot and wiring. The heist is event-driven: every key or
// click calls a game rule, then the renderer repaints. ?seed=N fixes the
// words; ?shot=start|play|win|end (with &seed=N) stages that scene instead
// of the title screen, paints it twice and sets window.__shotReady.
import { BEST_KEY, RANSOM_COST } from './config.js';
import {
  SCREEN_OVER,
  SCREEN_PLAY,
  SCREEN_TITLE,
  buyRansom,
  createHeist,
  nextWord,
  startHeist,
  submitGuess,
} from './game.js';
import { installInput } from './input.js';
import { renderBoard, renderHud, renderOverlay } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam)
  ? seedParam
  : Math.floor(Math.random() * 4294967296);

const hud = document.getElementById('hud');
const board = document.getElementById('board');
const overlay = document.getElementById('overlay');

const session = { heist: createHeist(seed) };
let best = readBest();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts one visit.
  }
}

function renderAll() {
  const heist = session.heist;
  renderHud(heist, hud);
  renderBoard(heist, board, handlers);
  renderOverlay(heist, overlay, handlers, best);
  if (heist.screen === SCREEN_OVER && heist.score > best) {
    best = heist.score;
    saveBest(best);
    renderOverlay(heist, overlay, handlers, best);
  }
}

const handlers = {
  onKey(letter) {
    const heist = session.heist;
    if (heist.screen !== SCREEN_PLAY) return;
    if (heist.round.current.length < heist.round.word.length) {
      heist.round.current += letter;
      heist.message = '';
      renderAll();
    }
  },
  onBackspace() {
    const heist = session.heist;
    if (heist.screen !== SCREEN_PLAY) return;
    heist.round.current = heist.round.current.slice(0, -1);
    renderAll();
  },
  onEnter() {
    const heist = session.heist;
    if (heist.screen !== SCREEN_PLAY) return;
    const round = heist.round;
    if (round.current.length !== round.word.length) {
      heist.message = `The word has ${round.word.length} letters — ${round.current.length} typed.`;
      renderAll();
      return;
    }
    const result = submitGuess(heist, round.current);
    if (result.ok) heist.message = '';
    renderAll();
  },
  onRansom() {
    const heist = session.heist;
    if (heist.screen !== SCREEN_PLAY) return;
    if (heist.round.ransomed) {
      heist.message = 'You already bought a vowel back for this word.';
    } else if (heist.score < RANSOM_COST) {
      heist.message = `A ransom costs ${RANSOM_COST} points — catch a word first.`;
    } else if (buyRansom(heist)) {
      heist.message = 'One vowel bought back from the thief.';
    }
    renderAll();
  },
  onHowTo() {
    const heist = session.heist;
    if (heist.screen !== SCREEN_PLAY) return;
    heist.helpOpen = true;
    heist.screen = SCREEN_TITLE;
    renderAll();
  },
  onStart() {
    const heist = session.heist;
    if (heist.helpOpen) {
      heist.helpOpen = false;
      heist.screen = SCREEN_PLAY;
    } else {
      startHeist(heist);
    }
    heist.message = '';
    renderAll();
  },
  onNext() {
    const heist = session.heist;
    if (nextWord(heist)) {
      heist.message = '';
      renderAll();
    }
  },
  onRestart() {
    session.heist = createHeist(Math.floor(Math.random() * 4294967296));
    startHeist(session.heist);
    session.heist.message = '';
    renderAll();
  },
};

if (shot) {
  stageShot(shot, session.heist);
  renderAll();
  window.__game = session.heist;
  let painted = 0;
  const paint = () => {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  renderAll();
  installInput(() => session.heist, handlers);
  window.__game = session.heist;
}
