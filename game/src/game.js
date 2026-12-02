// Vowel Thief — the heist: state, guesses, feedback, ransom and scoring.
// A thief steals every vowel from a word. The player sees only the
// consonant skeleton and must restore the word in six guesses. One heist
// is ten words; three keys are the player's lives.
import { createRandom } from './random.js';
import { pickHeistWords } from './words.js';
import {
  KEYS,
  MAX_GUESSES,
  RANSOM_COST,
  STREAK_BONUS,
  VOWELS,
  WIN_BASE_POINTS,
  WIN_GUESS_BONUS,
  WORDS_PER_HEIST,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_OVER = 'over';

/** The skeleton of `word`: consonants shown, vowels blanked out. */
export function skeletonOf(word) {
  return [...word].map((letter) => (VOWELS.has(letter) ? null : letter));
}

/**
 * Wordle-style marks for `guess` against `target`: 'hit' for the right
 * letter in the right place, 'near' for a right letter in the wrong place,
 * 'miss' otherwise. Two passes, so a repeated letter is never marked twice.
 */
export function scoreGuess(guess, target) {
  const marks = new Array(guess.length).fill('miss');
  const left = new Map();
  for (let index = 0; index < target.length; index += 1) {
    if (guess[index] === target[index]) marks[index] = 'hit';
    else left.set(target[index], (left.get(target[index]) ?? 0) + 1);
  }
  for (let index = 0; index < guess.length; index += 1) {
    if (marks[index] === 'hit') continue;
    const count = left.get(guess[index]) ?? 0;
    if (count > 0) {
      marks[index] = 'near';
      left.set(guess[index], count - 1);
    }
  }
  return marks;
}

/** A fresh heist from a seed: the same seed always steals the same words. */
export function createHeist(seed) {
  return {
    seed,
    words: pickHeistWords(createRandom(seed)),
    wordIndex: 0,
    score: 0,
    keys: KEYS,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    screen: SCREEN_TITLE,
    round: null,
    lastRound: null,
    over: null,
  };
}

/** Open the current word: blank skeleton, no guesses, ransom unused. */
export function startWord(heist) {
  const word = heist.words[heist.wordIndex];
  heist.round = {
    word,
    skeleton: skeletonOf(word),
    revealed: new Set(),
    guesses: [],
    current: '',
    ransomed: false,
  };
  heist.screen = SCREEN_PLAY;
  return heist.round;
}

/** Start the heist from its title screen. */
export function startHeist(heist) {
  heist.wordIndex = 0;
  heist.score = 0;
  heist.keys = KEYS;
  heist.streak = 0;
  heist.bestStreak = 0;
  heist.solved = 0;
  heist.lastRound = null;
  heist.over = null;
  startWord(heist);
}

/** What the skeleton shows now: consonants, ransomed vowels, blanks. */
export function shownSkeleton(round) {
  return round.skeleton.map((letter, index) => {
    if (letter !== null) return letter;
    return round.revealed.has(index) ? round.word[index] : null;
  });
}

/**
 * Buy back one stolen vowel: the leftmost still-hidden vowel is revealed
 * for RANSOM_COST points, once per word. Returns false when it cannot run.
 */
export function buyRansom(heist) {
  const round = heist.round;
  if (heist.screen !== SCREEN_PLAY || round.ransomed) return false;
  if (heist.score < RANSOM_COST) return false;
  for (let index = 0; index < round.word.length; index += 1) {
    if (round.skeleton[index] === null && !round.revealed.has(index)) {
      round.revealed.add(index);
      round.ransomed = true;
      heist.score -= RANSOM_COST;
      return true;
    }
  }
  return false;
}

/**
 * Submit the typed guess. Returns { ok } on a played guess, or
 * { error: 'short' | 'done' } when the guess cannot be played.
 */
export function submitGuess(heist, guess) {
  const round = heist.round;
  if (heist.screen !== SCREEN_PLAY) return { error: 'done' };
  if (guess.length !== round.word.length) return { error: 'short' };
  const marks = scoreGuess(guess, round.word);
  round.guesses.push({ word: guess, marks });
  round.current = '';
  if (guess === round.word) {
    const used = round.guesses.length;
    const points =
      WIN_BASE_POINTS +
      WIN_GUESS_BONUS * (MAX_GUESSES - used) +
      STREAK_BONUS * heist.streak;
    heist.score += points;
    heist.streak += 1;
    heist.bestStreak = Math.max(heist.bestStreak, heist.streak);
    heist.solved += 1;
    heist.lastRound = { won: true, word: round.word, points, used };
    heist.screen =
      heist.wordIndex + 1 >= WORDS_PER_HEIST ? SCREEN_OVER : SCREEN_ROUND;
    if (heist.screen === SCREEN_OVER) {
      heist.over = { won: true };
    }
    return { ok: true, won: true, points };
  }
  if (round.guesses.length >= MAX_GUESSES) {
    heist.keys -= 1;
    heist.streak = 0;
    heist.lastRound = { won: false, word: round.word, points: 0, used: MAX_GUESSES };
    heist.screen = heist.keys <= 0 ? SCREEN_OVER : SCREEN_ROUND;
    if (heist.screen === SCREEN_OVER) {
      heist.over = { won: false };
    }
    return { ok: true, won: false };
  }
  return { ok: true, won: false };
}

/** Move on after a round: next word, or nothing when the heist is over. */
export function nextWord(heist) {
  if (heist.screen !== SCREEN_ROUND) return false;
  heist.wordIndex += 1;
  startWord(heist);
  return true;
}

/** The best letter mark a letter earned across all guesses, for the keyboard. */
export function letterMarks(round) {
  const best = new Map();
  const rank = { miss: 0, near: 1, hit: 2 };
  for (const guess of round.guesses) {
    for (let index = 0; index < guess.word.length; index += 1) {
      const letter = guess.word[index];
      const mark = guess.marks[index];
      if ((rank[best.get(letter)] ?? -1) < rank[mark]) best.set(letter, mark);
    }
  }
  return best;
}
