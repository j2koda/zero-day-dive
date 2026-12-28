import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, answer } from './rules.js';

// plays a full game and returns how it ended
function play(allPoints) {
  const run = newRun();
  for (const points of allPoints) {
    if (run.status === 'playing') answer(run, points);
  }
  return run;
}

test('a simple way in turns on hard mode', () => {
  assert.equal(play([20]).hardMode, true);
  assert.equal(play([80]).hardMode, false);
});

test('the fourth simple answer gets you caught', () => {
  assert.equal(play([20, 20, 20]).status, 'playing');
  assert.equal(play([20, 20, 20, 20]).status, 'caught');
});

test('a wrong way out costs 50 points', () => {
  const run = play([80, 80, 80, 80, 80, 80, 0]);
  assert.equal(run.status, 'caught');
  assert.equal(run.score, 430);
});

test('a clean run escapes', () => {
  const run = play([80, 80, 80, 80, 80, 80, 80]);
  // check the status and the score
  assert.equal(run.status, 'escaped');
  assert.equal(run.score, 560);
});