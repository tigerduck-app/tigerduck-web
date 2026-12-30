import assert from 'node:assert/strict';
import test from 'node:test';
import { contacts, step } from '../src/lib/rigid.ts';

const floor = { left: -1e4, top: 500, right: 1e4, bottom: 2000 };
const body = (over = {}) => ({ x: 0, y: 100, angle: 0.5, vx: 40, vy: 0, spin: 1, size: 100, ...over });
const run = (b, boxes, seconds) => {
  for (let i = 0; i < seconds * 240; i++) step(b, boxes, 1 / 240);
  return b;
};

test('it comes to rest flat on the floor', () => {
  const b = run(body(), [floor], 5);
  assert.ok(Math.abs(b.y - 450) < 1.5, `y ${b.y}`);
  assert.ok(Math.hypot(b.vx, b.vy) < 15, `speed ${Math.hypot(b.vx, b.vy)}`);
  const tilt = Math.abs(b.angle % (Math.PI / 2));
  assert.ok(Math.min(tilt, Math.PI / 2 - tilt) < 0.03, `tilt ${tilt}`);
});

test('it falls off a box that holds less than half of it, and stays out of it', () => {
  const box = { left: -200, top: 300, right: -10, bottom: 360 };
  const b = run(body({ angle: 0, vx: 0, spin: 0 }), [box, floor], 5);
  assert.ok(b.y > 440, `y ${b.y}`);
  assert.ok(contacts(b, box).every(({ depth }) => depth < 2));
});

test('it is never thrown through the floor, nor gains height', () => {
  for (let n = 0; n < 200; n++) {
    const b = body({ x: n * 7 - 700, angle: n, vx: (n % 9) * 300 - 1200, vy: (n % 5) * 600, spin: (n % 7) * 4 - 12 });
    let top = Infinity;
    for (let i = 0; i < 7 * 240; i++) {
      step(b, [floor, { left: -120, top: 300, right: 90, bottom: 340 }], 1 / 240);
      top = Math.min(top, b.y);
      assert.ok(b.y < 500, `through the floor in run ${n}`);
    }
    assert.ok(top > -900, `run ${n} went up to ${top}`);
    assert.ok(Math.hypot(b.vx, b.vy) < 60, `run ${n} still moves at ${Math.hypot(b.vx, b.vy)}`);
  }
});

test('a landing is told once as a knock from below, as hard as the fall was; lying there is none', () => {
  const body = { x: 0, y: -400, angle: 0, vx: 0, vy: 0, spin: 0, size: 100 };
  const floor = [{ left: -1000, right: 1000, top: 0, bottom: 1000 }];
  const knocks = [];
  for (let i = 0; i < 7 * 240; i++) {
    const fallen = body.vy;
    const knock = step(body, floor, 1 / 240);
    if (knock && knock.speed > 140) knocks.push({ ...knock, fallen });
  }
  assert.ok(knocks.length >= 1 && knocks.length < 8, `${knocks.length} knocks`);
  assert.equal(knocks[0].ny, -1);
  assert.ok(Math.abs(knocks[0].speed - knocks[0].fallen) < 10);
  assert.ok(step(body, floor, 1 / 240).speed < 10);
});
