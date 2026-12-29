import express from 'express';
import { randomUUID } from 'node:crypto';
import { pickQuestion, findAnswer } from './questions.js';
import { saveAnswer, countAnswers, saveRejected } from './db.js';
import { newRun, answer, getTier, rarityPoints } from './rules.js';
import { rateLimit } from './limit.js';
const TIME_LIMIT_MS = 25_000;
const games = new Map(); // game id -> game
const GAME_EXPIRES_MS = 60 * 60 * 1000; // one hour

setInterval(() => {
  const cutoff = Date.now() - GAME_EXPIRES_MS;
  for (const [id, game] of games) {
    if (game.deadline < cutoff) games.delete(id);
  }
}, 60_000);

const app = express();
app.use('/api', rateLimit);
app.use(express.json()); // reads JSON sent by the browser
app.use(express.static('public'));
function askNext(game) {
  game.question = pickQuestion(game.run, game.usedIds);
  game.usedIds.push(game.question.id);
  game.deadline = Date.now() + TIME_LIMIT_MS;
  game.waiting = false;
}
function publicView(game) {
  return {
    questionNumber: game.run.questionNumber,
    score: game.run.score,
    status: game.run.status,
    simpleCount: game.run.simpleCount,
    hardMode: game.run.hardMode,
    prompt: game.question.prompt,
    room: game.question.room,
    msLeft: game.deadline - Date.now()
  };
}

app.post('/api/start', (req, res) => {
  const id = randomUUID();
  const game = { run: newRun(), usedIds: [], question: null, deadline: 0, missed: [] };
  askNext(game);
  games.set(id, game);
  res.json({ id, ...publicView(game) });
});

app.post('/api/guess', (req, res) => {
  const { id, guess } = req.body ?? {};
  const game = games.get(id);

  if (!game) return res.status(404).json({ error: 'Game not found' });
  if (typeof guess !== 'string' || guess.length > 60) {
    return res.status(400).json({ error: 'Invalid guess' });
  }
  if (game.run.status !== 'playing') return res.status(409).json({ error: 'Game is over' });
    if (game.waiting) return res.status(409).json({ error: 'Already answered' });
    const late = Date.now() > game.deadline;
  const name = late ? null : findAnswer(game.question, guess);
  let points = 0;
  if (name !== null) {
    const counts = countAnswers(game.question.id);
    points = rarityPoints(game.question.answers[name], counts, name);
    saveAnswer(game.question.id, name);
  } else if (!late && guess.trim() !== '') {
    saveRejected(game.question.id, guess.trim().toLowerCase());
  }

  answer(game.run, points);
  if (points === 0) game.missed.push(game.question.study);
   game.waiting = game.run.status === 'playing';

  const study = game.run.status === 'playing' ? [] : game.missed;
    res.json({ points, late, answer: name, tier: getTier(points), study, ...publicView(game) });
});
app.post('/api/next', (req, res) => {
  const { id } = req.body ?? {};
  const game = games.get(id);

  if (!game) return res.status(404).json({ error: 'Game not found' });
  if (!game.waiting) return res.status(409).json({ error: 'Nothing to continue' });

  askNext(game);
  res.json(publicView(game));
});
const PORT = process.env.PORT ?? 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
