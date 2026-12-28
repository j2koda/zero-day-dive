import { createInterface } from 'node:readline/promises';
import { newRun, answer } from './rules.js';
import { getPoints, pickQuestion } from './questions.js';

const terminal = createInterface({ input: process.stdin, output: process.stdout });
const run = newRun();
const usedIds = [];

while (run.status === 'playing') {
  const q = pickQuestion(run, usedIds);
  usedIds.push(q.id);

  const guess = await terminal.question(`\n${run.questionNumber}. ${q.prompt}\n> `);
  const points = getPoints(q, guess);
  answer(run, points);
  console.log(`${points} points | simple answers: ${run.simpleCount}`);
}

terminal.close();
console.log(`\nYou ${run.status}! Final score: ${run.score}`);