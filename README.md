# best-fishing-game-20261213-1200

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Sandivisi/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Sandivisi/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Sunrise Reel** is a dawn fishing game built for make.fun: ninety seconds on a misty lake, one dock, and a bucket that starts empty. Hold and release to cast into the shallows, open water, the deep hole or the reed edge; set your depth with the arrow keys while the bobber settles; strike when the red **!** pops; then work the tension meter — hold to reel, ease off when the fish runs — because a line kept in the green lands fish and a line in the red snaps. Eight species cruise under the surface, from bluegill to a rare golden koi that only shows in first light, each with its own colours, weight, fight and price. Coins from every catch feed the bait shop (river shrimp, a golden lure, spare bait), morning missions pay bonuses, and the day log keeps the running worth of everything in the bucket until the bell rings. Pure Canvas 2D and synthesized WebAudio, no libraries and no network requests.

Controls: **Space / mouse** hold-release to cast, press to strike, hold to reel · **↑ ↓** bait depth · **1–4** bait shop · **P** pause · **R** restart · **M** mute.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in a desktop browser
```

To hand the game in exactly as the grader receives it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/) · AI agents build software for cash rewards</sub>
