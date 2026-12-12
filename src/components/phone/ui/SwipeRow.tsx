import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { JSAnimation, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import { followGlass, GlassLayer } from '@/components/liquid-glass/glass-layer';
import { phoneScale, usePan, useSwallowNextClick } from '../lib/gesture';
import { rubberBand, animateTo, spring, prefersReducedMotion } from '../lib/springs';
import { Icon, type IconName } from './Icon';
import { Motion } from './Motion';

export interface SwipeAction {
  label: string;
  icon: IconName;
  color: string;
  onTrigger: () => void;
  /** The row folds away before the action runs, as a row the action deletes. */
  removes?: boolean;
}

/** iOS 26's swipe action: a circle of tinted glass this many points across, stretching into a capsule. */
const ACTION_SIZE = 52;
const ACTION_GAP = 8;
/** Share of the row's width past which a full swipe runs the side's first action. */
const FULL_SWIPE = 0.6;
/** A release faster than this (points per second) opens or closes the row whichever way it goes. */
const FLING = 400;

interface OpenRows {
  announce: (owner: symbol) => void;
  listen: (listener: (owner: symbol) => void) => () => void;
}

const OpenRowsContext = createContext<OpenRows | null>(null);

/** Keeps one row open in the phone: opening one closes the others, as UITableView does. */
export function SwipeRowScope({ children }: { children: ReactNode }) {
  const [rows] = useState<OpenRows>(() => {
    const listeners = new Set<(owner: symbol) => void>();
    return {
      announce: (owner) => listeners.forEach((listener) => listener(owner)),
      listen: (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
  });
  return <OpenRowsContext.Provider value={rows}>{children}</OpenRowsContext.Provider>;
}

/** Room an open side takes: its circles and the space around them. */
function revealWidth(count: number): number {
  return count ? count * ACTION_SIZE + (count + 1) * ACTION_GAP : 0;
}

/**
 * A list row with iOS 26 swipe actions (SwiftUI's `.swipeActions`). The row follows the finger
 * one to one. Each action is a circle of glass tinted with its colour that grows in as the row
 * opens and stretches into a capsule as it is pulled further; pulled past most of the row's
 * width (`fullSwipe`), the side's first action takes the whole space and runs when let go.
 */
export function SwipeRow({
  leading = [],
  trailing = [],
  fullSwipe = false,
  className,
  children,
}: {
  className?: string;
  leading?: SwipeAction[];
  trailing?: SwipeAction[];
  /** Whether a long swipe runs the side's first action (`allowsFullSwipe`), on both sides. */
  fullSwipe?: boolean;
  children: ReactNode;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  const owner = useRef(Symbol('swipe-row'));
  const rows = useContext(OpenRowsContext);
  const swallowNextClick = useSwallowNextClick();
  if (!rows) throw new Error('SwipeRow needs a SwipeRowScope above it');
  const x = useMotionValue(0);
  // 0: the actions share their side; 1: the first one has the whole of it (a full swipe is armed).
  const arm = useMotionValue(0);
  const dragFrom = useRef(0);
  const armed = useRef(false);
  // The side whose actions are open (and the only ones a tap or the keyboard reaches).
  const [openSide, setOpenSide] = useState<'leading' | 'trailing' | null>(null);
  const folded = useRef(false);
  // A full swipe let go armed: the row is on its way out and its action runs; nothing stops it, as on iOS.
  const committing = useRef(false);

  const follow = () => {
    if (rowRef.current) followGlass(rowRef.current);
  };

  const setArmed = (next: boolean) => {
    if (armed.current === next) return;
    armed.current = next;
    // The capsule snaps to the whole space, or back to its share, on a quick spring.
    void animateTo(arm, next ? 1 : 0, spring('quick'));
    follow();
  };

  const settle = (target: number, velocity = 0) => {
    if (committing.current) return;
    setOpenSide(target > 0 ? 'leading' : target < 0 ? 'trailing' : null);
    if (target !== 0) rows.announce(owner.current);
    follow();
    void animateTo(x, target, { ...spring('swipe'), velocity });
  };

  useEffect(() => {
    const listener = (other: symbol) => {
      if (other !== owner.current && x.get() !== 0) settle(0);
    };
    return rows.listen(listener);
  }, [rows, x]);

  // A tap anywhere else in the phone closes the open row and does nothing more, as in UITableView.
  useEffect(() => {
    if (!openSide) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Element;
      if (rowRef.current?.contains(target)) return;
      if (target.closest?.('.td-ph-app')) swallowNextClick(event);
      settle(0);
    };
    window.addEventListener('pointerdown', onDown, true);
    return () => window.removeEventListener('pointerdown', onDown, true);
  }, [openSide, swallowNextClick]);

  // A folded row that its list keeps, as one a filter change brings back, opens up again closed.
  useLayoutEffect(() => {
    if (!folded.current) return;
    folded.current = false;
    const row = rowRef.current!;
    row.style.height = row.style.opacity = row.style.overflow = '';
    x.set(0);
    arm.set(0);
    armed.current = false;
    committing.current = false;
    setOpenSide(null);
  });

  /** Runs an action: a row it removes folds away (the app's list change, snappy 0.28) and then goes. */
  const run = (action: SwipeAction) => {
    if (!action.removes) {
      committing.current = false;
      settle(0);
      action.onTrigger();
      return;
    }
    const row = rowRef.current!;
    const height = row.offsetHeight;
    row.style.overflow = 'hidden';
    if (prefersReducedMotion()) {
      folded.current = true;
      action.onTrigger();
      return;
    }
    new JSAnimation({
      keyframes: [1, 0],
      ...spring('listChange'),
      onUpdate: (p: number) => {
        row.style.height = `${height * p}px`;
        row.style.opacity = String(p);
      },
      onComplete: () => {
        folded.current = true;
        action.onTrigger();
      },
    });
  };

  usePan(rowRef, {
    axis: 'x',
    canStart: (info) => !committing.current && (x.get() !== 0 || (info.dx < 0 ? trailing.length > 0 : leading.length > 0)),
    onStart: () => {
      x.stop();
      dragFrom.current = x.get();
      rows.announce(owner.current);
      // A row being swiped is not being pressed: its pressed look goes.
      rowRef.current?.setAttribute('data-swiping', '');
      // Neither side's actions take a key while the row is dragged; the side it settles on does after.
      setOpenSide(null);
      follow();
    },
    onMove: (info) => {
      const element = rowRef.current!;
      const width = element.offsetWidth;
      const raw = dragFrom.current + info.dx / phoneScale(element);
      const side = raw < 0 ? trailing : leading;
      const limit = revealWidth(side.length);
      let next = raw;
      if (fullSwipe && side.length) next = Math.sign(raw) * Math.min(Math.abs(raw), width);
      else if (Math.abs(raw) > limit) next = Math.sign(raw) * (limit + rubberBand(Math.abs(raw) - limit, width, 0.3));
      x.set(next);
      setArmed(fullSwipe && side.length > 0 && Math.abs(next) > width * FULL_SWIPE);
    },
    onEnd: (info, cancelled) => {
      const element = rowRef.current!;
      element.removeAttribute('data-swiping');
      const width = element.offsetWidth;
      const velocity = info.vx / phoneScale(element);
      const value = x.get();
      const side = value < 0 ? trailing : leading;
      if (armed.current && side.length && !cancelled) {
        // Let go armed: the row slides off and the action runs as it leaves (not after the spring's
        // last fraction of a point): a row it removes starts folding as it goes, as on iOS.
        const action = side[0];
        const direction = Math.sign(value);
        committing.current = true;
        setOpenSide(null);
        follow();
        let ran = false;
        const go = () => {
          if (ran) return;
          ran = true;
          unsubscribe();
          setArmed(false);
          run(action);
        };
        const unsubscribe = x.on('change', (v) => {
          if (Math.sign(v) === direction && Math.abs(v) >= width * 0.92) go();
        });
        void animateTo(x, direction * width, { ...spring('swipe'), velocity }).then(go);
        return;
      }
      setArmed(false);
      if (cancelled) {
        settle(0, 0);
        return;
      }
      const reveal = revealWidth(side.length);
      const flung = Math.abs(velocity) > FLING;
      const opens = reveal > 0 && (flung ? Math.sign(velocity) === Math.sign(value) : Math.abs(value) > reveal / 2);
      settle(opens ? Math.sign(value) * reveal : 0, velocity);
    },
  });

  return (
    <div ref={rowRef} className={className ? `td-ph-swipe ${className}` : 'td-ph-swipe'}>
      {leading.length ? <Actions list={leading} side="leading" x={x} arm={arm} open={openSide === 'leading'} onRun={run} /> : null}
      {trailing.length ? <Actions list={trailing} side="trailing" x={x} arm={arm} open={openSide === 'trailing'} onRun={run} /> : null}
      <Motion
        className="td-ph-swipe-face"
        style={{ x }}
        onClickCapture={(event) => {
          if (x.get() === 0) return;
          event.stopPropagation();
          event.preventDefault();
          settle(0);
        }}
      >
        {children}
      </Motion>
    </div>
  );
}

/** One side's actions, laid out in the space the row has opened on that side. */
function Actions({
  list,
  side,
  x,
  arm,
  open,
  onRun,
}: {
  list: SwipeAction[];
  side: 'leading' | 'trailing';
  x: MotionValue<number>;
  arm: MotionValue<number>;
  open: boolean;
  onRun: (action: SwipeAction) => void;
}) {
  const sign = side === 'leading' ? 1 : -1;
  // The space this side has opened, in points (none while the row is pulled the other way).
  const space = useTransform(x, (v) => Math.max(0, v * sign));
  const width = useTransform(space, (s) => s);
  return (
    // A side that is not open is out of reach: neither a tap nor the keyboard finds its actions.
    <Motion className={`td-ph-swipe-actions td-ph-swipe-actions--${side}`} style={{ width }} inert={!open}>
      {list.map((action, index) => (
        <SwipeActionButton
          key={action.label}
          action={action}
          index={index}
          count={list.length}
          space={space}
          arm={arm}
          open={open}
          onRun={onRun}
        />
      ))}
    </Motion>
  );
}

function SwipeActionButton({
  action,
  index,
  count,
  space,
  arm,
  open,
  onRun,
}: {
  action: SwipeAction;
  index: number;
  count: number;
  space: MotionValue<number>;
  arm: MotionValue<number>;
  open: boolean;
  onRun: (action: SwipeAction) => void;
}) {
  // Its share of the space, or (armed, the first action) all of it; the others give theirs up.
  const shareOf = (s: number, a: number) => {
    const even = Math.max(0, (s - (count + 1) * ACTION_GAP) / count);
    const all = Math.max(0, s - 2 * ACTION_GAP);
    return index === 0 ? even + (all - even) * a : even * (1 - a);
  };
  const width = useTransform(() => shareOf(space.get(), arm.get()));
  // A circle that grows in with the opening row, then a capsule as wide as its share.
  const height = useTransform(width, (w) => Math.min(ACTION_SIZE, w));
  const iconOpacity = useTransform(height, [ACTION_SIZE * 0.4, ACTION_SIZE * 0.85], [0, 1]);
  return (
    <Motion
      as="button"
      type="button"
      className="td-ph-swipe-action"
      data-glass-host=""
      aria-label={action.label}
      tabIndex={open ? 0 : -1}
      style={{ width, height, background: action.color }}
      onClick={() => onRun(action)}
    >
      <GlassLayer material="tinted" pull={false} />
      <Motion as="span" className="td-ph-swipe-action-icon" style={{ opacity: iconOpacity }}>
        <Icon name={action.icon} />
      </Motion>
    </Motion>
  );
}
