import test from 'node:test';
import assert from 'node:assert/strict';
import { rarityPoints } from './rules.js';

test('too few answers keeps the starting points', () => {
  const counts = [{ answer: 'ssh', times: 1 }];
  assert.equal(rarityPoints(25, counts, 'ssh'), 25);
});

test('rare answers are worth more than popular ones', () => {
  const counts = [{ answer: 'ssh', times: 80 }, { answer: 'rdp', times: 40 }, { answer: 'wmi', times: 10 }];
  assert.equal(rarityPoints(25, counts, 'ssh'), 10);
  assert.equal(rarityPoints(25, counts, 'wmi'), 89);
});