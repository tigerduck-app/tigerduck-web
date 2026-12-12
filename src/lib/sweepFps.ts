/**
 * `?sweepfps` in the URL: a readout of a link sweep's frames on the screen (lib/linkSweep.ts), for
 * a phone nobody can measure from a desk. Off unless the URL asks for it; nothing leaves the page.
 * With it the link does not open when its sweep ends, so that the readout stays to be read.
 *
 * The phases, by the frames that end in them: `press` is the click's own work up to the first
 * frame after it, `gather` the page leaning in, `turn` the two frames in which the kit takes its
 * pictures and starts its view transition, `spray` the ring and its specks while that transition is
 * up, and `tail` the rest of the ring, over the page itself, until its canvas goes.
 */
export const SWEEP_FPS = typeof location !== 'undefined' && /[?&]sweepfps\b/.test(location.search);

export interface SweepProbe {
  /** The press's own work is done; `played` is whether the kit's sweep began. */
  started: (played: boolean) => void;
  /** A line to show with the numbers (the sweep gave up, the link would open). */
  note: (text: string) => void;
  /** The press is over: the readout ends now if no ring has begun. */
  stop: () => void;
}

const stats = (frames: number[]) => {
  if (!frames.length) return '-';
  const sorted = [...frames].sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1];
  const total = frames.reduce((sum, ms) => sum + ms, 0);
  return `${String(frames.length).padStart(3)} fr  med ${median.toFixed(1)}  worst ${sorted[sorted.length - 1].toFixed(1)}  ${((1000 * frames.length) / total).toFixed(0)} fps`;
};

const sizeOf = (selector: string) => {
  const canvas = document.querySelector<HTMLCanvasElement>(selector);
  return canvas ? `${canvas.width}x${canvas.height}` : '';
};

/** Starts a readout for one press; `facts` are lines about the sweep's settings, read as it ends. */
export function probeSweep(facts: () => string[]): SweepProbe {
  const began = performance.now();
  const root = document.documentElement;
  let startedAt = Infinity;
  let turnAt = Infinity;
  let turnEnd = Infinity;
  let stopped = false;
  let lean = '';
  let wave = '';
  /** The settings, as they are while the sweep plays (the press lets go of them when the link opens). */
  let seen: string[] = [];
  const frames: number[] = [];
  const notes: string[] = [];
  document.querySelector('pre[data-td-sweep-fps]')?.remove();
  const box = document.createElement('pre');
  box.setAttribute('data-td-sweep-fps', '');
  box.setAttribute('data-glass-skip', '');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText =
    'position:fixed;left:8px;top:max(8px,env(safe-area-inset-top));z-index:2147483647;margin:0;padding:6px 8px;' +
    'font:11px/1.35 ui-monospace,Menlo,monospace;color:#fff;background:rgba(0,0,0,.78);border-radius:8px;pointer-events:none;white-space:pre';
  document.body.appendChild(box);
  const watch = new MutationObserver(() => {
    if (turnAt === Infinity && root.hasAttribute('data-sweep')) turnAt = performance.now();
    else if (turnAt < Infinity && turnEnd === Infinity && !root.hasAttribute('data-sweep')) turnEnd = performance.now();
  });
  watch.observe(root, { attributes: true, attributeFilter: ['data-sweep'] });

  const show = (done: boolean) => {
    const phases: Record<'gather' | 'turn' | 'spray' | 'tail', number[]> = { gather: [], turn: [], spray: [], tail: [] };
    let turned = 0;
    for (let i = 1; i < frames.length; i++) {
      const ms = frames[i] - frames[i - 1];
      if (frames[i] <= turnAt) phases.gather.push(ms);
      else if (turned++ < 2) phases.turn.push(ms);
      else if (frames[i] <= turnEnd) phases.spray.push(ms);
      else phases.tail.push(ms);
    }
    const press = frames.length ? frames[0] - began : 0;
    box.textContent = [
      `link sweep${done ? '' : ' ...'}`,
      ...seen,
      `lean ${lean || '-'}  wave ${wave || '-'}`,
      `press  ${press.toFixed(0)} ms (to its first frame; work ${Number.isFinite(startedAt) ? (startedAt - began).toFixed(0) : '-'} ms)`,
      `gather ${stats(phases.gather)}`,
      `turn   ${stats(phases.turn)}`,
      `spray  ${stats(phases.spray)}`,
      `tail   ${stats(phases.tail)}`,
      ...notes,
    ].join('\n');
  };

  const tick = (now: number) => {
    frames.push(now);
    // The kit's canvases, while they are in the page.
    lean ||= sizeOf('canvas[data-glass-gather]');
    if (now > turnAt && !wave) {
      wave = sizeOf('canvas[data-sweep-band]');
      seen = facts();
    } else if (turnAt === Infinity && !stopped && frames.length % 10 === 1) seen = facts();
    const over = (wave !== '' && !document.querySelector('canvas[data-sweep-band]')) || (stopped && turnAt === Infinity) || now - began > 9000;
    if (over || frames.length % 20 === 0) show(over);
    if (over) watch.disconnect();
    else requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return {
    started: (played) => {
      startedAt = performance.now();
      if (!played) notes.push('the kit did not play (no WebGL2, view transitions or motion)');
    },
    note: (text) => {
      notes.push(`${((performance.now() - began) / 1000).toFixed(2)} s  ${text}`);
    },
    stop: () => {
      stopped = true;
    },
  };
}
