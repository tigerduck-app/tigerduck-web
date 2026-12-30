import { useEffect, useRef } from 'react';
import { AppIcon } from '@/components/AppIcon';
import { useMatches } from '@/hooks/useMatches';
import { contacts, step, type Body, type Box } from '@/lib/rigid';

/** What it must not lie on; the button over the whole phone is too large to be hidden by it. */
const CONTROL = 'a, button:not(.td-phone-open)';
/** What it falls on. A title is as wide as its lines are. */
const SOLID = `${CONTROL}, .td-hero .td-wordmark, h2, .td-phone-slot, .td-why li, .td-features, .td-feature-names, .td-facts h3`;
/** Above this much of a scroll the icon is at its place in the hero. */
const HOME = 24;
const DT = 1 / 240;
const MAX_THROW = 2600;
/** A knock softer than this, in pixels a second, does not dent it. */
const DENT_SPEED = 140;
/** So long after the last scroll or touch it stops wherever it is. */
const REST_AFTER = 8000;

type Where = 'home' | 'free' | 'dock';

function boxesOf(element: Element, dx: number, dy: number): Box[] {
  const text = element.matches('h2, h3, .td-wordmark');
  const range = text ? document.createRange() : null;
  range?.selectNodeContents(element);
  return [...(range ?? element).getClientRects()].map((r) => {
    // A line is higher than its letters.
    const inset = text ? r.height * 0.16 : 0;
    return { left: r.left - dx, right: r.right - dx, top: r.top + inset - dy, bottom: r.bottom - inset - dy };
  });
}

/**
 * The icon of the hero comes loose as the page scrolls, falls down the page over what is in its way, can be caught
 * and thrown with the mouse, and takes the place of the icon of the closing call once that is in view. The two
 * places are images of the page ([data-duck]); this one shows only while it is on its way between them.
 */
export function FallingDuck() {
  const layerRef = useRef<HTMLDivElement>(null);
  const duckRef = useRef<HTMLImageElement>(null);
  const still = useMatches('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    const layer = layerRef.current;
    const duck = duckRef.current;
    const page = layer?.parentElement;
    const home = page?.querySelector<HTMLElement>('[data-duck="home"]');
    const dock = page?.querySelector<HTMLElement>('[data-duck="dock"]');
    if (!layer || !duck || !page || !home || !dock || still) return;

    const body: Body = { x: 0, y: 0, angle: 0, vx: 0, vy: 0, spin: 0, size: 0 };
    // Asked for anew each time: another language makes new elements.
    const solids = () => [...page.querySelectorAll(SOLID)];
    /** What it is falling through: it was carried out of the window on it, or let go over it. */
    const through = new Set<Element>();
    /** How far it is pressed flat, as a part of its size, by a knock from the direction `nx`, `ny`: a spring. */
    const dent = { depth: 0, speed: 0, nx: 0, ny: -1 };
    /** The button it lay over, which it is rising from. */
    let under: Element | null = null;
    let where: Where = 'home';
    let floor = 0;
    let frame = 0;
    let last = 0;
    let stillFor = 0;
    let wokenAt = 0;
    /** A finger on it: a tap if it goes up near where it came down. */
    let tap: { id: number; x: number; y: number } | null = null;
    let held: { id: number; dx: number; dy: number; x: number; y: number; from: [number, number]; moved: boolean } | null = null;

    const placeOf = (image: HTMLElement) => {
      const origin = layer.getBoundingClientRect();
      const box = image.getBoundingClientRect();
      return {
        x: box.left + box.width / 2 - origin.left,
        y: box.top + box.height / 2 - origin.top,
        size: image.offsetWidth,
        angle: (parseFloat(getComputedStyle(image).rotate) || 0) * (Math.PI / 180),
      };
    };
    const put = (image: HTMLElement) => Object.assign(body, placeOf(image), { vx: 0, vy: 0, spin: 0 });
    const show = (flying: boolean) => {
      duck.style.visibility = flying ? 'visible' : 'hidden';
      home.style.visibility = !flying && where === 'home' ? '' : 'hidden';
      dock.style.visibility = !flying && where === 'dock' ? '' : 'hidden';
    };
    const draw = () => {
      duck.style.width = `${body.size}px`;
      const half = body.size / 2;
      const { depth, nx, ny } = dent;
      const way = Math.atan2(ny, nx);
      // Its struck side stays where it is and the rest comes nearer.
      duck.style.transform =
        `translate(${body.x - half - nx * depth * half}px, ${body.y - half - ny * depth * half}px) ` +
        (depth ? `rotate(${way}rad) scale(${1 - depth}, ${1 + depth * 0.6}) rotate(${body.angle - way}rad)` : `rotate(${body.angle}rad)`);
    };

    /** The window, in the layer's own coordinates, and the column of the page in it. */
    const windowBox = () => {
      const origin = layer.getBoundingClientRect();
      const bar = document.querySelector('.td-nav')?.getBoundingClientRect().bottom ?? 0;
      const column = page.querySelector('.td-container')?.getBoundingClientRect() ?? document.body.getBoundingClientRect();
      return {
        dx: origin.left,
        dy: origin.top,
        left: -origin.left,
        right: document.documentElement.clientWidth - origin.left,
        columnLeft: column.left - origin.left,
        columnRight: column.right - origin.left,
        top: Math.max(bar, 0) - origin.top,
        bottom: window.innerHeight - origin.top,
      };
    };

    /** Where the scroll says it belongs. Once docked it stays so until the top of the page. */
    const settleWhere = (view: ReturnType<typeof windowBox>): Where => {
      if (window.scrollY < HOME) return 'home';
      if (where === 'dock') return 'dock';
      const spot = placeOf(dock);
      return spot.y + spot.size < view.bottom ? 'dock' : 'free';
    };

    /** A spring to its place, over everything. True when it is there. */
    const fly = (image: HTMLElement, view: ReturnType<typeof windowBox>, seconds: number) => {
      const goal = placeOf(image);
      // From far away it comes in at the edge of the window.
      body.y = Math.min(
        Math.max(body.y, Math.min(view.top, goal.y) - body.size),
        Math.max(view.bottom, goal.y) + body.size,
      );
      const turn = Math.atan2(Math.sin(goal.angle - body.angle), Math.cos(goal.angle - body.angle));
      const ease = Math.exp(-13 * seconds);
      for (let t = 0; t < seconds; t += DT) {
        body.vx += ((goal.x - body.x) * 110 - body.vx * 15) * DT;
        body.vy += ((goal.y - body.y) * 110 - body.vy * 15) * DT;
        body.x += body.vx * DT;
        body.y += body.vy * DT;
      }
      body.angle += turn * (1 - ease);
      body.spin = 0;
      body.size = goal.size + (body.size - goal.size) * ease;
      return (
        Math.hypot(goal.x - body.x, goal.y - body.y) < 0.6 &&
        Math.hypot(body.vx, body.vy) < 12 &&
        Math.abs(turn) < 0.01 &&
        Math.abs(goal.size - body.size) < 0.5
      );
    };

    const fall = (view: ReturnType<typeof windowBox>, seconds: number) => {
      floor = Math.max(floor, view.bottom);
      // Left behind above the window, it drops in from its upper edge.
      if (body.y < view.top - body.size) {
        body.y = view.top - body.size;
        body.vy = Math.max(body.vy, 300);
        body.vx = (view.columnLeft + Math.random() * (view.columnRight - view.columnLeft) - body.x) * 0.9;
        body.spin = body.vx / 200;
      }
      const near = solids().map((element) => ({ element, boxes: boxesOf(element, view.dx, view.dy) }));
      for (const { element, boxes } of near) {
        const over = boxes.some((box) => contacts(body, box).length > 0);
        if (!over) through.delete(element);
        else if (body.y < view.top || under) through.add(element);
      }
      if (under && !through.has(under)) under = null;
      if (under) {
        body.y -= 520 * seconds;
        body.vx = body.vy = body.spin = 0;
        return false;
      }
      const far = 1e5;
      const boxes = [
        ...near.filter(({ element }) => !through.has(element)).flatMap((n) => n.boxes),
        { left: -far, right: far, top: floor, bottom: floor + far },
        { left: -far, right: view.left, top: -far, bottom: far },
        { left: view.right, right: far, top: -far, bottom: far },
      ];
      // On its way down beside the column it drifts in, or it would never meet anything again.
      const beside = Math.max(view.columnLeft - body.x, 0) + Math.min(view.columnRight - body.x, 0);
      if (Math.abs(body.vy) > 60) body.vx += Math.max(-450, Math.min(450, beside * 4)) * seconds;
      for (let t = 0; t < seconds; t += DT) {
        const knock = step(body, boxes, DT);
        if (knock && knock.speed > DENT_SPEED) {
          Object.assign(dent, { nx: knock.nx, ny: knock.ny, speed: dent.speed + Math.min(knock.speed * 0.0065, 7) });
        }
      }
      const slow = Math.hypot(body.vx, body.vy) < 25 && Math.abs(body.spin) < 0.2;
      stillFor = slow ? stillFor + seconds : 0;
      if (stillFor < 0.5) return false;
      stillFor = 0;
      // Lying over a button it fell through, it rises to lie on that, or falls on where there is no room above.
      const button = near.find(({ element }) => through.has(element) && element.matches(CONTROL));
      if (!button) return true;
      if (button.boxes[0].top - body.size > view.top) under = button.element;
      else {
        const around = { ...body, size: body.size + 6 };
        for (const { element, boxes } of near) if (boxes.some((box) => contacts(around, box).length > 0)) through.add(element);
      }
      return false;
    };

    const tick = (now: number) => {
      const seconds = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const view = windowBox();
      const next = settleWhere(view);
      if (next !== where) {
        if (where === 'home') {
          // A little push, so that it does not land the same way each time.
          body.vx = ((view.left + view.right) / 2 > body.x ? 1 : -1) * (180 + Math.random() * 220);
          body.spin = body.vx / 120;
          floor = view.bottom;
        }
        through.clear();
        under = null;
        stillFor = 0;
        where = next;
      }
      let done = false;
      if (held) {
        const ease = 1 - Math.exp(-28 * seconds);
        const [dx, dy] = [held.x - view.dx - held.dx - body.x, held.y - view.dy - held.dy - body.y];
        body.x += dx * ease;
        body.y += dy * ease;
        const mix = Math.min(seconds * 18, 1);
        body.vx += ((dx * ease) / Math.max(seconds, 0.001) - body.vx) * mix;
        body.vy += ((dy * ease) / Math.max(seconds, 0.001) - body.vy) * mix;
        body.spin = 0;
      } else if (where === 'free') done = fall(view, seconds);
      else done = fly(where === 'home' ? home : dock, view, seconds);
      if (where === 'free' && !held && now - wokenAt > REST_AFTER) done = true;
      for (let t = 0; t < seconds; t += DT) {
        dent.speed -= (dent.depth * 850 + dent.speed * 13) * DT;
        dent.depth = Math.min(dent.depth + dent.speed * DT, 0.24);
      }
      if (done) dent.depth = dent.speed = 0;
      draw();
      show(!done || where === 'free');
      frame = done ? 0 : requestAnimationFrame(tick);
    };
    /** Before it leaves its place, which may have moved since it came there. */
    const takeOver = () => {
      if (duck.style.visibility !== 'visible') put(where === 'home' ? home : dock);
    };
    const wake = () => {
      wokenAt = performance.now();
      if (frame) return;
      takeOver();
      stillFor = 0;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onDown = (event: PointerEvent) => {
      // A finger or a pen scrolls the page, and does not drag.
      if (event.pointerType !== 'mouse') tap = { id: event.pointerId, x: event.clientX, y: event.clientY };
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      event.preventDefault();
      takeOver();
      under = null;
      const view = windowBox();
      held = {
        id: event.pointerId,
        dx: event.clientX - view.dx - body.x,
        dy: event.clientY - view.dy - body.y,
        x: event.clientX,
        y: event.clientY,
        from: [event.clientX, event.clientY],
        moved: false,
      };
      document.documentElement.classList.add('td-dragging');
      wake();
    };
    const onMove = (event: PointerEvent) => {
      if (!held || event.pointerId !== held.id) return;
      // Firefox tells of a pointer leaving the window as a move to its corner without a button.
      if (!(event.target instanceof Element)) return;
      // Let go where the page could not see it, in another window.
      if (!event.buttons) return onUp(event);
      held.moved ||= Math.hypot(event.clientX - held.from[0], event.clientY - held.from[1]) > 3;
      held.x = event.clientX;
      held.y = event.clientY;
    };
    const hop = () => {
      takeOver();
      body.vy = -660;
      body.vx = (Math.random() - 0.5) * 500;
      body.spin = (Math.random() - 0.5) * 12;
      // On its way before the next frame takes its place again.
      show(true);
      wake();
    };
    // Not from a click: the image that was pressed is hidden by the time the button is up.
    const onUp = (event: PointerEvent) => {
      if (tap?.id === event.pointerId) {
        if (event.type === 'pointerup' && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) < 10) hop();
        tap = null;
      }
      if (!held || event.pointerId !== held.id) return;
      const { moved } = held;
      held = null;
      body.spin = body.vx / 400;
      document.documentElement.classList.remove('td-dragging');
      const speed = Math.hypot(body.vx, body.vy);
      if (speed > MAX_THROW) {
        body.vx *= MAX_THROW / speed;
        body.vy *= MAX_THROW / speed;
      }
      // Let go over something, it falls through that.
      const view = windowBox();
      for (const element of solids()) {
        if (boxesOf(element, view.dx, view.dy).some((box) => contacts(body, box).length > 0)) through.add(element);
      }
      if (moved) wake();
      else hop();
    };

    if (window.scrollY >= HOME) {
      const view = windowBox();
      put(home);
      where = settleWhere(view);
      if (where === 'dock') put(dock);
      else Object.assign(body, { x: (view.left + view.right) * 0.7, y: view.top - body.size });
    } else put(home);
    draw();
    show(where === 'free');
    if (where === 'free') wake();

    const grips = [duck, home, dock];
    for (const grip of grips) grip.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('scroll', wake, { passive: true });
    const resized = new ResizeObserver(() => where === 'free' && wake());
    resized.observe(page);
    return () => {
      cancelAnimationFrame(frame);
      for (const grip of grips) grip.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('scroll', wake);
      resized.disconnect();
      document.documentElement.classList.remove('td-dragging');
      duck.style.visibility = home.style.visibility = dock.style.visibility = '';
    };
  }, [still]);

  return (
    <div ref={layerRef} className="td-duck-layer" aria-hidden="true">
      <AppIcon ref={duckRef} className="td-duck" draggable={false} />
    </div>
  );
}
