import { drawScene } from './scene.js';
import { sounds } from './sounds.js';
import { startRain, stopRain } from './rain.js';
import { showReward, hideReward } from './reward.js';

const el = (id) => document.getElementById(id);
const scene = drawScene(el('scene'));

let gameId = null;
let deadline = 0;
let total = 25000;
let expiry = 0;
let busy = false;
let playing = false;
let waiting = false;   // answered, and the next question hasn't been asked for yet
let afterReward = null; // what the Next button does

// ---------- server ----------
async function post(path, body = {}) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error), { status: response.status });
  return data;
}

function fail(error) {
  if (error.status === 404 || error.status === 409) {
    goToStart();
    el('error').textContent = 'That game has ended or expired. Start a new one.';
  } else if (error.status === 429) {
    el('error').textContent = 'Too many requests. Wait a minute, then try again.';
  } else if (error.status) {
    el('error').textContent = 'The server hit an error. Check its terminal for details.';
  } else {
    el('error').textContent = "Can't reach the server. Check that it's running, then try again.";
  }
}

// ---------- play ----------
function goToStart() {
  playing = false;
  waiting = false;
  hideReward();
  document.querySelector('main').inert = false;
  stopRain();
  clearTimeout(expiry);
  el('game-screen').hidden = true;
  el('ending').hidden = true;
  el('start-screen').hidden = false;
  setHard(false);
  scene.reset();
}

function setHard(on) {
  el('alert').hidden = !on;
  el('scene').classList.toggle('hard', on);
}

function setSuspicion(count) {
  const meter = document.querySelector('.meter');
  meter.querySelectorAll('i').forEach((bar, i) => bar.classList.toggle('on', i < count));
  meter.classList.toggle('full', count > 3);
  el('suspicion-text').textContent = `Suspicion ${Math.min(count, 3)} of 3`;
}

function showQuestion(view) {
  waiting = false;
  el('room').textContent = `Room ${view.questionNumber} of 7`;
  el('score').textContent = view.score;
  setSuspicion(view.simpleCount ?? 0);
  if (view.hardMode && el('alert').hidden) sounds.alert();
  setHard(Boolean(view.hardMode));
  el('prompt').textContent = view.prompt;
  scene.enterRoom(view.questionNumber - 1, view.room);

  total = view.msLeft;
  deadline = performance.now() + view.msLeft;
  clearTimeout(expiry);
  expiry = setTimeout(() => submit('', true), view.msLeft);
  el('guess').value = '';
  el('guess').focus({ preventScroll: true });
}

function reward(view, guess, timedOut) {
  const typed = guess.trim();
  let missed = typed ? `"${typed}" isn't on the list` : 'No answer given';
  if (timedOut || view.late) missed = 'The guard caught up with you';
  const escaped = view.status === 'escaped';
  afterReward = escaped ? () => { hideReward(); finish(view); } : next;
  el('score').textContent = view.score;
  setSuspicion(view.simpleCount ?? 0);
  showReward({
    tier: view.tier, points: view.points, answer: view.answer ?? typed, score: view.score, missed,
    button: escaped ? 'Make your exit' : 'Next question'
  });
  if (view.tier) sounds.reward(view.tier); else sounds.miss();
}

async function next() {
  if (busy) return;
  busy = true;
  try {
    const view = await post('/api/next', { id: gameId });
    hideReward();
    showQuestion(view);
  } catch (error) {
    if (error.status && error.status !== 429) goToStart();
    fail(error);
    el('reward-error').textContent = el('error').textContent;
  } finally {
    busy = false;
  }
}

async function submit(guess, timedOut = false) {
  if (busy || !playing || waiting) return;
  busy = true;
  el('submit').disabled = true;
  el('error').textContent = '';
  try {
    const view = await post('/api/guess', { id: gameId, guess });
    clearTimeout(expiry);
    waiting = true;
    if (view.status === 'caught') finish(view);
    else reward(view, guess, timedOut);
  } catch (error) {
    fail(error);
    if (playing && timedOut) expiry = setTimeout(() => submit('', true), 3000);
  } finally {
    busy = false;
    el('submit').disabled = false;
  }
}

function finish(view) {
  playing = false;
  clearTimeout(expiry);
  el('score').textContent = view.score;
  setSuspicion(view.simpleCount ?? 0);
  const escaped = view.status === 'escaped';
  if (escaped) scene.escape();
  else scene.caught();
  setTimeout(() => showEnding(view, escaped), 900);
}

function showEnding(view, escaped) {
  el('ending').className = escaped ? 'escaped' : 'caught';
  el('ending-title').textContent = escaped ? 'Escaped' : 'Game over';
  if (escaped) {
    el('ending-reason').textContent = 'You got in, got the data and got out.';
  } else if (view.questionNumber === 7 && view.points === 0) {
    el('ending-reason').textContent = 'Your way out failed. You passed the data to your team, but they caught you at the door. 50 points lost.';
  } else {
    el('ending-reason').textContent = `Your fourth simple answer set off the alarm in room ${view.questionNumber}.`;
  }
  el('final-score').textContent = view.score;
  const study = view.study ?? [];
  el('study').hidden = study.length === 0;
  el('study-list').replaceChildren(...study.map((topic) => {
    const item = document.createElement('li');
    item.textContent = topic;
    return item;
  }));
  document.querySelector('main').inert = true;
  el('ending').hidden = false;
  el('ending-title').focus();
  if (escaped) { startRain(el('rain')); sounds.escaped(); } else sounds.caught();
}

async function start() {
  if (busy) return;
  busy = true;
  sounds.unlock();
  sounds.stop();
  stopRain();
  el('error').textContent = '';
  try {
    const view = await post('/api/start');
    gameId = view.id;
    playing = true;
    document.querySelector('main').inert = false;
    el('ending').hidden = true;
    el('start-screen').hidden = true;
    el('game-screen').hidden = false;
    showQuestion(view);
  } catch (error) {
    if (!el('ending').hidden) goToStart();
    fail(error);
  } finally {
    busy = false;
  }
}

function tick() {
  if (playing && !waiting) {
    const left = Math.max(0, deadline - performance.now());
    const seconds = Math.ceil(left / 1000);
    if (el('seconds').textContent !== String(seconds)) el('seconds').textContent = seconds;
    document.querySelector('.clock').classList.toggle('low', seconds <= 5);
    scene.chase(1 - left / total);
  }
  scene.frame();
  requestAnimationFrame(tick);
}

el('start').addEventListener('click', start);
el('again').addEventListener('click', start);
el('next').addEventListener('click', () => { el('reward-error').textContent = ''; afterReward?.(); });
el('guess-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (el('guess').value.trim()) submit(el('guess').value);
});

// ---------- settings ----------
const saved = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* private mode */ } };

function setTheme(name) {
  document.documentElement.dataset.theme = name;
  save('theme', name);
}
document.querySelectorAll('[name="theme"]').forEach((input) => {
  if (input.value === saved('theme')) { input.checked = true; setTheme(input.value); }
  input.addEventListener('change', () => setTheme(input.value));
});

function setMuted(muted) {
  sounds.mute(muted);
  el('mute').textContent = muted ? 'Sound off' : 'Sound on';
  el('mute').setAttribute('aria-pressed', String(muted));
  save('muted', muted ? '1' : '0');
}
setMuted(saved('muted') === '1');
el('mute').addEventListener('click', () => setMuted(el('mute').getAttribute('aria-pressed') !== 'true'));

requestAnimationFrame(tick);
