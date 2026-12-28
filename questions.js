import questions from './questions.json' with { type: 'json' };
import { LAST_QUESTION } from './rules.js';
export { questions };
import { createHash } from 'node:crypto';

function oneLetterOff(guess, target) {
  let i = 0;
  while (i < guess.length && guess[i] === target[i]) i += 1; // find the first difference

  // wrong letter: skip one in both
  if (guess.length === target.length) return guess.slice(i + 1) === target.slice(i + 1);
  // missing letter: skip one in target
  if (guess.length === target.length - 1) return guess.slice(i) === target.slice(i + 1);
  // extra letter: skip one in guess
  if (guess.length === target.length + 1) return guess.slice(i + 1) === target.slice(i);
  return false;
}

export function getPoints(question, guess) {
  // 1. clean up the guess: remove outer spaces, make it lowercase
  let clean = guess.trim().toLowerCase();

if (Object.hasOwn(question.aliases, clean)) {
    clean = question.aliases[clean];
  }
  // 2. if it's one of the answers, return its points
  if (Object.hasOwn(question.answers, clean)) {
  return question.answers[clean];
}
  let best = 0;
for (const [name, points] of Object.entries(question.answers)) {
  const allowTypos = name.length >= 5 && !/\d/.test(name); // 5+ letters, no numbers
  if (allowTypos && oneLetterOff(clean, name)) {
    if (best === 0 || points < best) best = points;
  }
}
return best;
}

function dailyIndex(text, size) {
  const hash = createHash('sha256').update(text).digest();
  return hash.readUInt32BE(0) % size;
}
export function pickQuestion(run, usedIds, today = new Date().toISOString().slice(0, 10)) {
  let role = 'middle';
 if (run.questionNumber === 1) {
  role = 'getIn';
} else if (run.questionNumber === LAST_QUESTION) {
  role = 'getOut';
} else if (run.hardMode) {
  role = 'hard';
}
  const pool = questions.filter((q) => q.role === role && !usedIds.includes(q.id));
    const index = dailyIndex(`${today}-${run.questionNumber}`, pool.length);
  return pool[index];
}