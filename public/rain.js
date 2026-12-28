// Green code falling behind the escaped screen.
const GLYPHS = '0123456789ABCDEF<>/{}[]$#&*+=;:';
let timer = 0;

export function startRain(canvas) {
  stopRain();
  const ctx = canvas.getContext('2d');
  const size = 18;
  let drops = [];
  const draw = () => {
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      drops = Array.from({ length: Math.ceil(innerWidth / size) }, () => -Math.random() * 50);
    }
    // fade old letters to transparent so the game stays visible behind them
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgb(0 0 0 / .14)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#4dff9a';
    ctx.font = `${size - 2}px Consolas, monospace`;
    drops.forEach((y, i) => {
      ctx.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], i * size, y * size);
      drops[i] = y * size > canvas.height && Math.random() > 0.96 ? 0 : y + 1;
    });
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (let i = 0; i < 70; i++) draw();
  } else {
    timer = setInterval(draw, 60);
  }
}

export function stopRain() { clearInterval(timer); }
