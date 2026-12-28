// The side view of the building, the spy and the guard.
const ROOM = 320;
const LEAD = 330; // how far behind the guard starts
const H = 260;
const FLOOR = 222;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const each = (list, draw) => list.map(draw).join('');
const box = (x, y, w, h, r = 3) => `<rect class="solid" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const line = (d) => `<path class="ln" d="${d}"/>`;
const lit = (x, y, w, h = 4) => `<rect class="lit" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const led = (x, y, i = 0, r = 3) => `<circle class="lit blink" style="animation-delay:${-(i * 0.7) % 3}s" cx="${x}" cy="${y}" r="${r}"/>`;

const rack = (x) => box(x, 80, 44, 142) + each([94, 114, 134, 154, 174, 194], (y, i) => line(`M${x + 8} ${y}h18`) + led(x + 34, y, i + x));
const cabinet = (x) => box(x, 112, 46, 110) + line(`M${x} 149h46M${x} 186h46M${x + 17} 130h12M${x + 17} 167h12M${x + 17} 204h12`);
const desk = (x, w) => line(`M${x} 170h${w}M${x + 10} 170v52M${x + w - 10} 170v52`);
const jar = (x, i) => box(x, 108, 34, 92, 8) + `<rect class="fluid" x="${x + 4}" y="136" width="26" height="60" rx="5"/>`
  + `<circle class="lit bubble" style="animation-delay:${-i}s" cx="${x + 12}" cy="186" r="3"/><circle class="lit bubble" style="animation-delay:${-i - 1.4}s" cx="${x + 23}" cy="186" r="2"/>`
  + line(`M${x - 4} 200h42v22h-42z`);
const switchBox = (x, y, n) => box(x, y, 92, 34) + each([...Array(12).keys()], (i) => {
  const px = x + 9 + (i % 6) * 13;
  const py = y + 8 + Math.floor(i / 6) * 12;
  return (i * 5 + n) % 3 ? `<rect class="lit blink" style="animation-delay:${-((i * 1.3 + n) % 3)}s" x="${px}" y="${py}" width="8" height="6"/>` : `<rect class="port" x="${px}" y="${py}" width="8" height="6"/>`;
});

const ROOMS = {
  perimeter: ['Perimeter', box(30, 70, 84, 80, 0) + line('M72 70v80M30 110h84') + '<circle class="moon" cx="94" cy="90" r="9"/>'
    + line(`M72 70C60 120 82 160 66 ${FLOOR}`) + box(244, 190, 52, 32) + line('M258 190v-10h24v10M244 204h52')],
  lobby: ['Reception', box(24, 158, 122, 64) + line('M24 172h122') + box(44, 132, 40, 26) + lit(50, 139, 22) + lit(50, 147, 14)
    + line('M100 156h30M104 150q11-12 22 0') + box(246, 150, 18, 72) + line('M264 166h42M264 184h42') + led(255, 162, 1, 4) + box(46, 66, 76, 34) + lit(56, 78, 56) + lit(56, 87, 34)],
  recon: ['Lookout', '<circle class="solid" cx="82" cy="126" r="50"/><circle class="ln" cx="82" cy="126" r="32"/><circle class="ln" cx="82" cy="126" r="14"/>'
    + '<path class="sweep" d="M82 126L82 78A48 48 0 0 1 116 92z"/>' + led(104, 106, 1, 4) + led(62, 144, 2, 4)
    + line(`M272 150L252 ${FLOOR}M272 150V${FLOOR}M272 150L292 ${FLOOR}`) + '<path class="solid" d="M236 146l58-28 8 16-58 28z"/>'],
  malware: ['Malware lab', jar(26, 0) + jar(74, 1) + jar(122, 2) + box(236, 84, 66, 56) + '<path class="hazard" d="M269 94l20 34h-40z"/><path class="mark" d="M269 106v10M269 121v1"/>' + line('M269 140v30M244 170h52M250 170v52M290 170v52')],
  terminal: ['Terminal room', each([24, 98], (x, i) => box(x, 104, 64, 50) + `<path class="ln bright" d="M${x + 9} 114l7 6-7 6"/><rect class="lit blink" style="animation-delay:${-i}s" x="${x + 21}" y="122" width="11" height="4"/>` + lit(x + 9, 134, 40, 3) + lit(x + 9, 142, 26, 3) + line(`M${x + 32} 154v16M${x + 12} 166h40`)) + desk(16, 154)
    + box(240, 72, 62, 98) + each([84, 95, 106, 117, 128, 139, 150], (y, i) => lit(249, y, 18 + ((i * 17) % 28), 3))],
  network: ['Network closet', switchBox(24, 74, 0) + switchBox(24, 116, 1) + switchBox(24, 158, 2)
    + line(`M36 108C10 150 60 180 40 ${FLOOR}M62 150C80 180 70 200 84 ${FLOOR}M100 192C120 200 110 210 122 ${FLOOR}`) + rack(248)],
  security: ['Security office', each([0, 1, 2, 3], (i) => { const x = 22 + (i % 2) * 66; const y = 66 + Math.floor(i / 2) * 48; return box(x, y, 60, 42) + lit(x + 8, y + 9, 20 + i * 5, 3) + line(`M${x + 8} ${y + 32}l12-10 10 6 16-12`) + led(x + 51, y + 9, i, 2.5); }) + desk(18, 140)
    + '<path class="solid" d="M270 78l30 11v26c0 22-14 34-30 42-16-8-30-20-30-42V89z"/>' + '<path class="ln bright" d="M257 114l10 11 18-22"/>'],
  vault: ['Vault', '<circle class="solid" cx="86" cy="142" r="60"/><circle class="ln" cx="86" cy="142" r="44"/><g class="wheel"><circle class="solid" cx="86" cy="142" r="15"/><path class="ln" d="M86 112v60M56 142h60M65 121l42 42M107 121l-42 42"/></g>'
    + box(244, 112, 40, 58) + lit(251, 119, 26, 9) + each([0, 1, 2, 3, 4, 5], (i) => led(254 + (i % 3) * 10, 141 + Math.floor(i / 3) * 12, i, 2.5))],
  servers: ['Server room', rack(24) + rack(76) + rack(246)],
  evidence: ['Records', cabinet(22) + cabinet(74) + box(130, 176, 40, 46) + line('M138 176v-12h24v12M138 190h24M140 198v14M147 198v14M154 198v14M161 198v14') + box(30, 58, 96, 40) + line('M42 70h22M42 80h30M84 70h28M84 82h18')],
  comms: ['Comms room', `<path class="solid" d="M44 78a52 52 0 0 0 72 72z"/>` + line(`M80 114l28-28M80 146v${FLOOR - 146}M54 ${FLOOR}h52`) + led(110, 84, 0, 5)
    + '<path class="ln bright signal" d="M122 86a16 16 0 0 0-14-14"/><path class="ln bright signal late" d="M136 86a30 30 0 0 0-28-28"/>' + box(20, 176, 34, 46) + led(30, 188, 1) + led(42, 188, 2) + line('M27 202h20M27 211h20')]
};
const EXIT = box(244, 92, 62, 130) + line('M254 160h12') + '<rect class="lit" x="247" y="62" width="56" height="20" rx="2"/><text x="275" y="77" text-anchor="middle" class="exit">EXIT</text>';

const room = (i) => `<g class="room unlit" data-room="${i}" transform="translate(${i * ROOM} 0)">
  <rect class="wall ${i % 2 ? 'alt' : ''}" y="28" width="${ROOM}" height="${FLOOR - 28}"/>
  <g class="lamp" style="animation-delay:${-i * 1.7}s"><path class="pool" d="M136 36L60 ${FLOOR}H260L184 36z"/><rect class="bulb" x="136" y="30" width="48" height="6" rx="2"/></g>
  <text class="sign" x="12" y="50"></text><g class="props"></g>
  <g class="lasers" clip-path="url(#inside)">${each([50, 150, 262], (x, n) => `<g transform="translate(${x} 28)"><path class="laser l${n}" d="M0 0V330"/><rect class="emitter" x="-5" width="10" height="6"/></g>`)}</g>
  <path class="slab" d="M${ROOM - 5} 28h10v52h-10z"/></g>`;

const world = `
<defs><linearGradient id="light"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></linearGradient>
<clipPath id="inside"><rect y="28" width="${ROOM}" height="${FLOOR - 28}"/></clipPath></defs>
<g id="world">
  <rect class="sky" x="-1600" width="5600" height="${H}"/>
  <circle class="moon" cx="-250" cy="62" r="24"/>
  ${each([...Array(7).keys()], room)}
  <path class="slab" d="M-10 14H${ROOM * 7 + 10}V30H-10zM-6 28h8v${FLOOR - 118}h-8z"/>
  <rect class="ground" x="-1600" y="${FLOOR}" width="5600" height="60"/>
  <g id="guard"><path class="leg a" d="M0 -32L-5 -2"/><path class="leg b" d="M0 -32L6 -2"/>
    <path class="uniform" d="M-12 -70Q0 -77 12 -70L13 -28H-13z"/><circle class="skin" cy="-83" r="9"/>
    <path class="uniform" d="M-11 -86Q-9 -98 2 -98 11 -97 11 -88L18 -86H-11z"/>
    <g id="torch"><path id="beam" fill="url(#light)" d="M20 -52L190 -96V-8z"/><path class="ln" style="stroke-width:6" d="M2 -62L18 -52"/></g></g>
  <g id="spy"><path class="leg a" d="M0 -32L-6 -2"/><path class="leg b" d="M0 -32L7 -2"/>
    <path class="dark" d="M-11 -70Q0 -77 11 -70L17 -20H-17z"/><circle class="skin" cy="-83" r="9"/>
    <path class="scarf" d="M-10 -76H10V-68H-4L-20 -60-10 -70z"/>
    <path class="dark" d="M-18 -88H18V-85H-18zM-10 -88L-8 -101Q0 -105 8 -101L10 -88z"/><path class="scarf" d="M-10 -91H10V-88H-10z"/></g>
</g>`;

export function drawScene(frame) {
  frame.innerHTML = `<svg preserveAspectRatio="xMinYMid slice">${world}</svg>`;
  const svg = frame.firstElementChild;
  const find = (selector) => svg.querySelector(selector);
  const spy = find('#spy');
  const guard = find('#guard');
  let spyX = -120;
  let guardX = -700;
  let guardGoal = -700;
  let last = performance.now();
  let resting = 0;

  const move = (node, x, y) => { node.style.transform = `translate(${x}px, ${y}px)`; };

  function place() {
    if (!frame.clientHeight) return;
    const width = (frame.clientWidth / frame.clientHeight) * H;
    svg.setAttribute('viewBox', `0 0 ${width} ${H}`);
    move(find('#world'), width * 0.7 - spyX, 0);
    move(spy, spyX, FLOOR);
  }
  function walkTo(x) {
    spyX = x;
    spy.classList.add('run');
    clearTimeout(resting);
    resting = setTimeout(() => spy.classList.remove('run'), 900);
    place();
  }
  // rooms stay dark until the player walks in
  function darken() {
    svg.querySelectorAll('.room').forEach((node) => {
      node.classList.add('unlit');
      node.querySelector('.props').innerHTML = '';
      node.querySelector('.sign').textContent = '';
    });
  }
  function furnish(i, theme) {
    const [name, equipment] = Object.hasOwn(ROOMS, theme ?? '') ? ROOMS[theme] : ROOMS.servers;
    const node = find(`[data-room="${i}"]`);
    node.querySelector('.props').innerHTML = equipment + (i === 6 ? EXIT : '');
    node.querySelector('.sign').textContent = `${i + 1}  ${name}`;
    node.classList.remove('unlit');
  }
  new ResizeObserver(place).observe(frame);

  return {
    reset() { darken(); guardGoal = -700; guardX = -700; frame.classList.remove('close'); walkTo(-120); },
    enterRoom(i, theme) {
      const x = i * ROOM + 190;
      if (i === 0) { darken(); guardX = x - LEAD - 200; }
      furnish(i, theme);
      if (x !== spyX) walkTo(x);
      guardGoal = x - LEAD;
      guard.classList.add('run');
    },
    chase(done) {
      guardGoal = spyX - LEAD + (LEAD - 34) * done;
      frame.classList.toggle('close', done > 0.8);
    },
    escape() { guard.classList.remove('run'); walkTo(ROOM * 7 + 160); },
    caught() { guardGoal = spyX - 30; frame.classList.add('close'); setTimeout(() => guard.classList.remove('run'), 900); },
    frame() {
      const now = performance.now();
      const ease = still ? 1 : Math.min(1, ((now - last) / 1000) * 5);
      last = now;
      guardX += (guardGoal - guardX) * ease;
      move(guard, guardX, FLOOR);
    }
  };
}
