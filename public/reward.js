// The overlay between questions: a stolen gem for a right answer, an empty case for a miss.
const el = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const LOOT = {
  simple:   { title: 'Simple',   sides: 6,  sparks: 14, note: 'Everyone grabs this one. It raises suspicion.' },
  student:  { title: 'Student',  sides: 8,  sparks: 34, note: 'A clean lift. Nobody looked up.' },
  engineer: { title: 'Engineer', sides: 10, sparks: 60, note: 'Few people would have thought of that.' },
  hacker:   { title: 'Hacker',   sides: 12, sparks: 110, note: 'Almost nobody finds this one.' }
};

// ---------- gem: a brilliant cut seen from above ----------
function drawGem(sides) {
  const at = (step, radius) => {
    const a = ((step + 0.5) / sides) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(a) * radius, Math.sin(a) * radius];
  };
  let glints = 0;
  const facet = (points, sparkle) => {
    const x = points.reduce((sum, p) => sum + p[0], 0) / points.length;
    const y = points.reduce((sum, p) => sum + p[1], 0) / points.length;
    const lit = (-x * 0.6 - y * 0.8) / 100;                  // light from the top left
    const uneven = Math.sin(x * 12.9 + y * 78.2) * 0.32;     // neighbouring facets differ
    const shade = Math.max(-0.8, Math.min(0.85, lit * 0.75 + uneven));
    const fill = `color-mix(in oklab, var(--gem), ${shade > 0 ? 'white' : 'var(--gem-deep)'} ${Math.round(Math.abs(shade) * 100)}%)`;
    const d = `M${points.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;
    const glint = sparkle ? `<path class="glint" style="animation-delay:${((glints++ * 0.37) % 2.6).toFixed(2)}s" d="${d}"/>` : '';
    return `<path style="fill:${fill}" d="${d}"/>${glint}`;
  };
  let art = '';
  for (let i = 0; i < sides; i += 1) {
    const mid = at(i + 0.5, 74);
    const rim = at(i + 0.5, 99);
    art += facet([mid, at(i, 100), rim], i % 2 === 0) + facet([mid, rim, at(i + 1, 100)], false);
    art += facet([at(i, 52), at(i - 0.5, 74), at(i, 100), mid], i % 3 === 0);
    art += facet([at(i, 52), mid, at(i + 1, 52)], i % 2 === 1);
    art += facet([[0, 0], at(i, 52), at(i + 0.5, 50)], i % 4 === 1) + facet([[0, 0], at(i + 0.5, 50), at(i + 1, 52)], false);
  }
  const outline = `M${Array.from({ length: sides }, (_, i) => at(i, 52).map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;
  return `<svg viewBox="-112 -112 224 224">${art}<path class="table" d="${outline}"/></svg>`;
}

// ---------- sparkles ----------
let sparks = [];
let raf = 0;

function star(ctx, s, alpha) {
  const long = s.size * (0.6 + 0.4 * alpha);
  const thin = long * 0.13;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = s.color;
  ctx.translate(s.x, s.y);
  ctx.rotate(s.turn);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? long : thin;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.fill();
  ctx.setTransform(ctx.scaleBy, 0, 0, ctx.scaleBy, 0, 0);
}

function startSparkles(count, color) {
  const canvas = el('sparkles');
  const ctx = canvas.getContext('2d');
  const scale = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  ctx.scaleBy = scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const box = el('gem').getBoundingClientRect();
  const size = el('gem').offsetWidth;
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const pick = () => (Math.random() < 0.45 ? '#ffffff' : Math.random() < 0.3 ? '#ffe3a1' : color);

  sparks = Array.from({ length: count }, () => {      // burst out of the gem
    const a = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 420;
    return { x: cx, y: cy, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, turn: Math.random(), size: 4 + Math.random() * 12, age: 0, life: 0.8 + Math.random() * 1.3, color: pick() };
  });

  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (Math.random() < dt * (3 + count / 7)) {       // then keep twinkling around it
      const a = Math.random() * Math.PI * 2;
      const r = size * (0.35 + Math.random() * 1.1);
      sparks.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.8, vx: 0, vy: -8, turn: 0, size: 5 + Math.random() * 13, age: 0, life: 0.7 + Math.random() * 0.8, color: pick() });
    }
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    sparks = sparks.filter((s) => (s.age += dt) < s.life);
    for (const s of sparks) {
      const drag = Math.exp(-2.4 * dt);
      s.vx *= drag; s.vy = s.vy * drag + 26 * dt;
      s.x += s.vx * dt; s.y += s.vy * dt; s.turn += dt * 0.6;
      star(ctx, s, Math.sin((s.age / s.life) * Math.PI));
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
}

function countUp(node, to) {
  if (calm.matches) { node.textContent = `+${to}`; return; }
  const begin = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - begin) / 750);
    node.textContent = `+${Math.round(to * (1 - (1 - t) ** 3))}`;
    if (t < 1 && !el('reward').hidden) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- open and close ----------
let focusTimer = 0;

export function showReward({ tier, points, answer, score, missed, button }) {
  const loot = LOOT[tier];
  const box = el('reward');
  box.dataset.tier = loot ? tier : 'miss';
  el('gem').innerHTML = drawGem(loot ? loot.sides : 8);
  el('reward-title').textContent = loot ? loot.title : missed;
  el('reward-answer').textContent = loot ? answer : '';
  el('reward-note').textContent = loot ? loot.note : 'The case is empty. No points this time.';
  el('reward-score').textContent = `Score ${score}`;
  el('next-label').textContent = button;
  document.querySelector('main').inert = true;
  box.hidden = false;
  box.scrollTop = 0;
  if (loot) {
    countUp(el('reward-points'), points);
    if (!calm.matches) startSparkles(loot.sparks, getComputedStyle(box).getPropertyValue('--gem').trim());
  } else {
    el('reward-points').textContent = '';
  }
  // A short wait, so the Enter that sent the answer can't also press Next.
  el('next').disabled = true;
  focusTimer = setTimeout(() => { el('next').disabled = false; el('next').focus({ preventScroll: true }); }, 500);
}

export function hideReward() {
  clearTimeout(focusTimer);
  cancelAnimationFrame(raf);
  sparks = [];
  el('reward').hidden = true;
  document.querySelector('main').inert = false;
}
