# Threat model

This covers the Zero Day Dive server, its database and the browser game. It lists what's worth protecting, how someone could attack it, what stops them today, and what is still open.

## What needs protecting

1. **The answer list.** Anyone who has it can get a top score.
2. **Scores and timing.** Players shouldn't be able to set their own.
3. **The rarity data.** Saved answers decide everyone's points.
4. **The server.** One person shouldn't be able to take the game down.
5. **What players type.** Rejected guesses are saved, and could contain anything.

The game has no accounts, passwords or payments. It doesn't save IP addresses to the database; the rate limiter keeps them in memory for up to a minute.

## Trust boundaries

- **Browser to server:** nothing from the browser is trusted. This is the main boundary.
- **Server to database:** guesses are untrusted text, even after they're saved.
- **Repo to live server:** the code can be read by others, so the answers are delivered separately.

## Cheating

| Threat | What stops it |
|---|---|
| Changing the score or tier in the browser | The server works out both. The browser only displays them |
| Stopping the timer in the browser | The server stores the deadline and gives late answers 0 |
| Reading the answers from the page or network traffic | Responses only include chosen fields. The one answer sent back is the one the player just got right |
| Downloading `questions.json`, the code or the database | Only the `public` folder is served, and the questions file is kept out of Git |
| Sending the same right answer twice | Once a question is answered, more guesses get a 409 until the next one starts |
| Taking over someone else's game | Game IDs are random UUIDs |

## Attacks on the server

| Threat | What stops it |
|---|---|
| SQL injection through a guess | Every query that includes player data is a prepared statement |
| Script injection (XSS) through a guess | The page shows guesses with `textContent`, never as HTML |
| Typing a built-in object key such as `constructor` | Lookups use `Object.hasOwn`, so inherited keys don't match |
| Sending the wrong type or a huge guess | Guesses must be text of 60 characters or fewer, and Express rejects large request bodies |
| Flooding the server | Each IP address gets 60 API requests a minute |
| Faking an IP address to get around the limit | The live site uses the `X-Real-IP` header from Railway's proxy, which ignored fake values sent by a client |
| Filling memory with abandoned games | Games are deleted an hour after their last deadline |

## Still open

These are known and not fixed yet, roughly in order of importance.

| Risk | Why it matters | Possible fix |
|---|---|---|
| **Poisoned rarity data** | Scores compare each answer with the most popular one. Repeating the popular answer makes nearly everything else look rare. Repeating a rare one makes it worth less | Count each answer once per player per day, and watch for sudden spikes |
| **Unlimited replays** | The questions are the same all day, so a player can learn from one game and score higher in the next | Count only the first game of the day |
| **Rate limiting by IP** | A VPN or botnet gets around it, while people sharing a school or office network share one limit | Add a limit per game or browser session |
| **Rejected guesses are kept forever** | They could include personal details, and the table keeps growing | Delete them after 30 days |
| **No security headers** | Nothing limits the damage if a script injection bug is added later | Add a Content Security Policy and remove `X-Powered-By` |
| **Detailed errors outside production** | Without `NODE_ENV=production`, malformed JSON returns a stack trace with file paths. The live site sets it | Add an error handler that never shows details |
| **Predictable questions** | Anyone who gets the questions file can work out future days | Mix a secret value into the daily hash |

## What was tested

Checked against a local server on 29 December 2026:

- A SQL injection string sent as a guess was saved as plain text, and the tables were unharmed.
- HTML typed as a guess appeared as text.
- A second guess on an answered question returned 409.
- 65 quick requests gave 60 successes and five 429 responses.
- Requests for `questions.json`, `server.js`, `game.db` and `.git/config` returned 404.
- `npm audit` found no known vulnerabilities.

Checked against the live site on Railway the same day:

- 70 requests, each claiming a different IP address, were still limited as one client.
- Malformed JSON returned a plain "Bad Request" with no file paths.
- Requests for `questions.json`, `server.js` and `game.db` returned 404.

These checks were run by hand. The automated tests cover the game rules, scoring, typo matching and daily questions, but not the API.
