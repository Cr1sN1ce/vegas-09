# Vegas ’09

A fictional casino built as an interactive frontend portfolio project. Three games share a chip balance and a player record across four static pages. The design draws on late-2000s Las Vegas, with burgundy dice tables, green felt and a single-zero roulette wheel.

[Play Vegas ’09](https://vegas-09.pages.dev/)

![The casino lobby](screenshots/index.jpg)

## Play locally

Clone the repository and run the following from its root with Python 3 installed.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [the lobby](http://127.0.0.1:8000/). Use localhost or HTTPS in a browser with localStorage and Web Locks enabled. No installation or build step is required.

## At the tables

Start with $1,000 in fictional chips. Type a stake or choose a quarter, half or all of your available chips. One round can be open at a time. Use the lobby to resume it. Reset clears the balance, history and open round.

| Royal Dice | Blackjack | Roulette |
| --- | --- | --- |
| [![Royal Dice table](screenshots/dice.jpg)](screenshots/dice.jpg) | [![Blackjack hand](screenshots/blackjack.jpg)](screenshots/blackjack.jpg) | [![Roulette wheel](screenshots/roulette.jpg)](screenshots/roulette.jpg) |

- **Royal Dice** — An opening 7 or 11 returns 2×. A 2, 3 or 12 loses. Otherwise match the point within three more rolls for 4×. Seven loses and three misses refund the stake.
- **Blackjack** — Each round uses a fresh 52-card deck. Aces count as 1 or 11. Hit, stand or double on the first two cards if you can cover the extra stake. Doubling gives one final card. The dealer stands on all 17s. Ordinary wins pay even money, naturals pay 3:2 with half cents rounded up, and ties return the stake.
- **Roulette** — Red and black return 2×. Green covers zero and returns 36×. The saved pocket determines where the animated wheel stops.

## Implementation

Vanilla HTML5, CSS and JavaScript. The static site lives in `public/`. Shared rendering and storage live in `app.js`, rules in `games.js`, and die faces in `dice.js`. CSS and Web Animations respect reduced motion.

Stakes are tracked in cents. Web Locks serialize changes across tabs, and localStorage keeps the current round, per-game results, highest balance and 20 recent outcomes on this browser and origin. Pushes count as refunds. Clearing site data removes the record.

The simulator uses client-side randomness and fictional chips. There are no payments, deposits, withdrawals or real-money prizes.

[MIT license](LICENSE)
