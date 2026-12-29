# Zero Day Dive

**Play it: https://zero-day-dive-production.up.railway.app**

A daily security trivia game with a heist theme. Every question has many right answers, and the rarer yours is, the more it scores.

You break into a building one room at a time. Each room asks one question, and you have 25 seconds before the guard catches up.

## Rules

- There are seven questions a day, and everyone who plays on the same path gets the same ones.
- Question 1 gets you in. A wrong or simple answer switches the game to harder questions.
- Question 7 gets you out. A wrong answer gets you caught and costs 50 points.
- Simple answers raise suspicion. The fourth one sets off the alarm.
- If the timer runs out, that question scores 0 and you keep going.

| Points | Tier |
|---|---|
| 10–30 | Simple |
| 31–55 | Student |
| 56–80 | Engineer |
| 81–100 | Hacker |

## How it works

| File | Job |
|---|---|
| `server.js` | Express API. Holds each game, its timer and its score |
| `rules.js` | Game rules, tiers and the rarity formula |
| `questions.js` | Picks the daily questions and matches guesses to answers |
| `db.js` | Saves accepted answers and rejected guesses in SQLite |
| `limit.js` | Limits requests per IP address |
| `public/` | The browser game: animated scene, sounds and overlays |

**The server decides everything.** The browser sends a guess and gets back a result. It never receives the answer list, and it can't set its own score or time.

**Rarity comes from real answers.** Each question starts with hand-set points. Once it has 50 saved answers, the score depends on how an answer compares with the most popular one:

```
points = round(100 - 90 * (times given / times the top answer was given))
```

**Small typos still count.** A guess can be one letter off if the answer has at least five characters and no digits. If it could match two answers, it gets the lower score.

**Daily questions need no schedule.** A SHA-256 hash of the UTC date and question number picks from the pool, so every player gets the same choice.

## Run it

You need Node.js 24 or newer.

```
npm install
cp questions.example.json questions.json
npm start
```

Then open http://localhost:3000. Run the tests with `npm test`.

The real `questions.json` isn't in this repo because it holds every answer. The example file has a few sample questions, enough to play and pass the tests.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port to listen on |
| `DB_PATH` | `game.db` | Where the SQLite database is kept |
| `QUESTIONS_PATH` | `questions.json` | Where the questions are read from |

Set `NODE_ENV=production` on a live server so errors don't show stack traces.

## API

| Request | Body | What it does |
|---|---|---|
| `POST /api/start` | none | Starts a game and returns its ID and first question |
| `POST /api/guess` | `id`, `guess` | Scores a guess |
| `POST /api/next` | `id` | Moves to the next question and starts its timer |

## Security

[THREAT_MODEL.md](THREAT_MODEL.md) covers how someone could cheat or attack the game, what stops them, and what is still open.

## How it was built

I designed the game and its rules, and wrote the backend with AI guidance. AI wrote the front end from my design, and drafted the question bank and these documents.
