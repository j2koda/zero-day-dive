import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(process.env.DB_PATH ?? 'game.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY,
    question_id TEXT NOT NULL,
    answer TEXT NOT NULL,
    answered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);
const insertAnswer = db.prepare('INSERT INTO answers (question_id, answer) VALUES (?, ?)');

export function saveAnswer(questionId, answer) {
  insertAnswer.run(questionId, answer);
}

const answerCounts = db.prepare(`
  SELECT answer, COUNT(*) AS times
  FROM answers
  WHERE question_id = ?
  GROUP BY answer
  ORDER BY times DESC
`);

export function countAnswers(questionId) {
  return answerCounts.all(questionId);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS rejected (
    id INTEGER PRIMARY KEY,
    question_id TEXT NOT NULL,
    guess TEXT NOT NULL,
    guessed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

const insertRejected = db.prepare('INSERT INTO rejected (question_id, guess) VALUES (?, ?)');

export function saveRejected(questionId, guess) {
  insertRejected.run(questionId, guess);
}