# makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yafiteesss/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yafiteesss/makefun-u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Vowel Thief** — a thief stole every vowel. Steal them back. A small, complete word game that runs in any desktop browser from static files — no install, no network. One heist is ten words; three keys are your lives.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Or open `game/index.html` directly.

# Vowel Thief

## The twist

Every word is shown with its vowels stolen. You see only the consonant skeleton — `CR__M` could be CREAM, CRUMB or CRIME — and you must restore the word in six guesses. The skeleton is a clue, not a gift: it tells you the shape of the word and nothing about its vowels, so every guess is a bet on which vowels fit.

## Rules

1. The thief shows a word with its vowels stolen — only the consonants remain.
2. Type a full-word guess. **Green** means the right letter in the right spot, **amber** the right letter in the wrong spot, **grey** means it is not in the word.
3. Six guesses per word. Catch the word to score; miss it and you lose a key.
4. **Ransom:** pay 25 points to buy back one stolen vowel, once per word.
5. Ten words make a heist. Lose all three keys and you are busted.

## Scoring

- Catching a word: 100 points, plus 25 for each unused guess, plus 10 per word in your current streak.
- A ransom costs 25 points.
- Your best score is kept on this browser.

## Controls

- Type letters on the keyboard, **Enter** to guess, **Backspace** to erase.
- **R** buys back a vowel, **H** shows how to play, **N** moves to the next word.
- Or tap the on-screen keys with the mouse — every button works.

## Play it

Serve `game/` with any static server and open `index.html`, for example:

```sh
node serve.ts
# open http://localhost:8080
```

`?seed=N` fixes the heist's words, so the same seed always steals the same words.

## Files

- `game/index.html` — the page
- `game/style.css` — the night-heist look
- `game/src/game.js` — heist state, guesses, feedback, ransom, scoring
- `game/src/words.js` — the thief's word hoard (1,326 everyday words)
- `game/src/render.js` — the painter: HUD, skeleton, grid, keyboard, overlays
- `game/src/input.js` — keyboard controls
- `game/src/shots.js` — the deterministic screenshot scenes
- `game/src/random.js` — seeded random source
- `game/src/config.js` — tuning
- `main.ts` — hands the game in: copies `game/` and `screenshots/`, writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun dossier library (unchanged, from the kit)

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=tgs239he&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
