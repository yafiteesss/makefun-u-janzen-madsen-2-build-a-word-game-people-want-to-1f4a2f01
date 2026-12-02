// Vowel Thief — the controls: physical keyboard plus the on-screen keys.
// One keydown handler, routed by the screen the heist is on. `getHeist`
// is a function because a restart swaps the heist object out.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE } from './game.js';

export function installInput(getHeist, handlers) {
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const heist = getHeist();
    const key = event.key;
    if (heist.screen === SCREEN_TITLE) {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        handlers.onStart();
      }
      return;
    }
    if (heist.screen === SCREEN_ROUND) {
      if (key === 'Enter' || key === 'n' || key === 'N') handlers.onNext();
      return;
    }
    if (heist.screen === SCREEN_OVER) {
      if (key === 'Enter') handlers.onRestart();
      return;
    }
    if (heist.screen !== SCREEN_PLAY) return;
    if (/^[a-zA-Z]$/.test(key)) handlers.onKey(key.toUpperCase());
    else if (key === 'Backspace') handlers.onBackspace();
    else if (key === 'Enter') handlers.onEnter();
    else if (key === 'r' || key === 'R') handlers.onRansom();
    else if (key === 'h' || key === 'H') handlers.onHowTo();
  });
}
