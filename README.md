# best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Voidscap/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Voidscap/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Postcards** — a spot-the-difference game. Two postcards arrived in the mail; they look identical… almost. Six hand-painted postcard scenes (a harbor at dusk, a garden tea party, a cozy kitchen, a mountain camp, a city rooftop and an aquarium) each hide exactly **7 differences** — a missing cat, a changed sail number, a swung telescope, a full moon where a crescent used to be. Find them all before the clock runs out.

Every scene is painted twice from the same original vector code, so the twin differs only where it should. Found differences get a ring on **both** postcards, the big counter always shows how many are left, and a star row tracks your progress.

How to play:

- **Mouse:** click a difference on either postcard. A wrong click costs 5 seconds and 50 points.
- **Keyboard:** arrow keys / WASD move the magnifier (mirrored on both pictures), Enter or Space marks a spot, **H** spends a hint (3 per postcard, a pulsing circle on both copies), **P** pauses, **R** restarts, **M** mutes, **Esc** returns to the postcard rack.
- Chain finds without a mistake to build a combo worth bonus points; finishing with time to spare earns 5 points per second left. Clean, hint-free rounds earn 3 stars. Progress, stars and best score are saved in `localStorage`.
- All art is procedural canvas drawing and all sound (music-box loop, chimes, win jingle) is synthesized with WebAudio — no image, font or audio files, no network requests, no build step.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
node serve.ts --port 8791   # or pick a port
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=qsepttqp&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
