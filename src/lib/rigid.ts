/** One square with round corners among upright rectangles that do not move: all the physics the falling icon needs. */
export interface Body {
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  spin: number;
  size: number;
}

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface Contact {
  /** Where they touch. */
  x: number;
  y: number;
  /** The way out for the body. */
  nx: number;
  ny: number;
  depth: number;
}

const GRAVITY = 1400;
const BOUNCE = 0.5;
/** Slower than this it does not bounce: it would tremble for ever. */
const BOUNCE_SPEED = 130;
const FRICTION = 0.45;
/** The corners of the icon, as a part of its side. */
const ROUND = 0.27;

/** The hardest knock of a step: how fast, and the way it pushed the body. */
export interface Knock {
  nx: number;
  ny: number;
  speed: number;
}

export function contacts(body: Body, box: Box): Contact[] {
  const half = body.size / 2;
  const round = body.size * ROUND;
  const reach = half * 1.42;
  if (body.x + reach < box.left || body.x - reach > box.right || body.y + reach < box.top || body.y - reach > box.bottom) {
    return [];
  }
  const cos = Math.cos(body.angle);
  const sin = Math.sin(body.angle);
  const found: Contact[] = [];
  // The round corners of the body against the box.
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const lx = sx * (half - round);
    const ly = sy * (half - round);
    const cx = body.x + lx * cos - ly * sin;
    const cy = body.y + lx * sin + ly * cos;
    const x = Math.min(Math.max(cx, box.left), box.right);
    const y = Math.min(Math.max(cy, box.top), box.bottom);
    const away = Math.hypot(cx - x, cy - y);
    if (away >= round) continue;
    if (away > 0) {
      found.push({ x, y, nx: (cx - x) / away, ny: (cy - y) / away, depth: round - away });
      continue;
    }
    // Its centre is inside: out by the nearest side.
    const sides = [
      { nx: 0, ny: -1, depth: cy - box.top },
      { nx: 0, ny: 1, depth: box.bottom - cy },
      { nx: -1, ny: 0, depth: cx - box.left },
      { nx: 1, ny: 0, depth: box.right - cx },
    ];
    const side = sides.reduce((a, b) => (b.depth < a.depth ? b : a));
    found.push({ x, y, ...side, depth: side.depth + round });
  }
  // The corners of the box against the flat sides of the body.
  for (const [x, y] of [[box.left, box.top], [box.right, box.top], [box.right, box.bottom], [box.left, box.bottom]]) {
    const lx = (x - body.x) * cos + (y - body.y) * sin;
    const ly = (y - body.y) * cos - (x - body.x) * sin;
    const inX = half - Math.abs(lx);
    const inY = half - Math.abs(ly);
    if (inX <= 0 || inY <= 0 || (inX < round && inY < round)) continue;
    const [nx, ny] = inX < inY ? [-Math.sign(lx), 0] : [0, -Math.sign(ly)];
    found.push({ x, y, nx: nx * cos - ny * sin, ny: nx * sin + ny * cos, depth: Math.min(inX, inY) });
  }
  return found;
}

/** Moves the body on by `dt` seconds, a 240th or less, and off the boxes. */
export function step(body: Body, boxes: Box[], dt: number): Knock | null {
  body.vy += GRAVITY * dt;
  body.vx *= 1 - 0.25 * dt;
  body.spin *= 1 - 0.9 * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
  body.angle += body.spin * dt;

  // Per unit of mass.
  const inertia = (body.size * body.size) / 6.5;
  let knock: Knock | null = null;
  for (const box of boxes) {
    for (const { x, y, nx, ny, depth } of contacts(body, box)) {
      const rx = x - body.x;
      const ry = y - body.y;
      const along = (body.vx - body.spin * ry) * nx + (body.vy + body.spin * rx) * ny;
      if (along < 0) {
        if (!knock || -along > knock.speed) knock = { nx, ny, speed: -along };
        const lever = rx * ny - ry * nx;
        const push = (-along * (along < -BOUNCE_SPEED ? 1 + BOUNCE : 1)) / (1 + (lever * lever) / inertia);
        body.vx += push * nx;
        body.vy += push * ny;
        body.spin += (push * lever) / inertia;

        const slip = -(body.vx - body.spin * ry) * ny + (body.vy + body.spin * rx) * nx;
        const slipLever = rx * nx + ry * ny;
        const most = FRICTION * push;
        const rub = Math.max(-most, Math.min(most, -slip / (1 + (slipLever * slipLever) / inertia)));
        body.vx -= rub * ny;
        body.vy += rub * nx;
        body.spin += (rub * slipLever) / inertia;
      }
      // Half of the way out at a time, for another contact may have done the rest, and never with a jump.
      const out = Math.min(Math.max(depth - 0.4, 0) * 0.5, 4);
      body.x += nx * out;
      body.y += ny * out;
    }
  }
  return knock;
}
