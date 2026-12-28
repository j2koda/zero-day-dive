import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun } from './rules.js';
import { questions, getPoints, pickQuestion } from './questions.js';

const byId = (id) => questions.find((q) => q.id === id);

test('question 7 is getOut even in hard mode', () => {
  const run = { ...newRun(), questionNumber: 7, hardMode: true };
  assert.equal(pickQuestion(run, []).role, 'getOut');
});

test('one-letter typos count', () => {
  const q = byId('mid-attacks');
  assert.equal(getPoints(q, 'ransomwre'), 15);   // missing
  assert.equal(getPoints(q, 'ransomwarre'), 15); // extra
  assert.equal(getPoints(q, 'ransomwaze'), 15);  // wrong
  assert.equal(getPoints(q, 'sqi'), 0);          // abbreviation
});

test('a tie gives the lower score', () => {
  assert.equal(getPoints(byId('in-social'), 'pishing'), 10);
});

test('everyone gets the same question on the same day', () => {
  const first = pickQuestion(newRun(), [], '2027-01-01');
  const second = pickQuestion(newRun(), [], '2027-01-01');
  assert.equal(first.id, second.id);
});