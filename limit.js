const MAX_PER_MINUTE = 60;
const hits = new Map(); // ip address -> requests this minute

setInterval(() => hits.clear(), 60_000);

export function rateLimit(req, res, next) {
    const ip = req.get('x-real-ip') ?? req.ip;
  const count = (hits.get(ip) ?? 0) + 1;
  hits.set(ip, count);
  if (count > MAX_PER_MINUTE) return res.status(429).json({ error: 'Too many requests' });
  next();
}