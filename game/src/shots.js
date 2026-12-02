// The screenshot scenes behind ?shot=start|play|win|end. Each one plays the
// real heist forward from a fresh seed, steered by a simple autopilot that
// guesses a shifted word first and then the true word, so the frame is what
// a short game really looks like and the same seed always gives the same
// frame. Nothing here is a mock-up: the scenes run the same submitGuess,
// buyRansom and scoring as a human game.
import { SCREEN_OVER } from './game.js';
import { buyRansom, nextWord, startHeist, submitGuess } from './game.js';

/** Every letter moved one step on: a wrong guess of the same length. */
function shifted(word) {
  return [...word]
    .map((letter) => (letter === 'Z' ? 'A' : String.fromCharCode(letter.charCodeAt(0) + 1)))
    .join('');
}

/** Win the current word on the second guess: one miss, then the word. */
function winWord(heist) {
  submitGuess(heist, shifted(heist.round.word));
  submitGuess(heist, heist.round.word);
}

export function stageShot(name, heist) {
  if (name !== 'play' && name !== 'win' && name !== 'end') return;
  startHeist(heist);
  if (name === 'win') {
    winWord(heist);
    return;
  }
  if (name === 'end') {
    while (heist.screen !== SCREEN_OVER) {
      winWord(heist);
      if (heist.screen !== SCREEN_OVER) nextWord(heist);
    }
    return;
  }
  // play: catch the first word, then open the second one mid-fight — one
  // wrong guess, one vowel bought back, a different wrong guess.
  winWord(heist);
  nextWord(heist);
  submitGuess(heist, shifted(heist.round.word));
  buyRansom(heist);
  submitGuess(heist, shifted(shifted(heist.round.word)));
}
