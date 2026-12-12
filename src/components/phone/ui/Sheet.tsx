import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useMotionValue, useTransform } from 'motion/react';
import { followGlass } from '@/components/liquid-glass/glass-layer';
import { trapTab } from '../lib/focus';
import { phoneScale, usePan } from '../lib/gesture';
import { rubberBand, animateTo, spring } from '../lib/springs';
import {
  InSheetContext,
  PresenterContext,
  type Detent,
  type InSheet,
  type Presenter,
  type SheetOptions,
} from './sheetContext';
import { Motion } from './Motion';
import { GLASS_SCOPE_CLASS, SurfaceGlass } from './glass';

const SCREEN_HEIGHT = 874;
const DETENT_Y: Record<Detent, number> = { large: 64, medium: SCREEN_HEIGHT / 2 };
const CLOSED_Y = SCREEN_HEIGHT;
/** iOS 26 floats a sheet at a partial detent this far in from the display's edges, in points. */
const FLOAT_INSET = 8;
/** The display's corner radius, in points. */
const DISPLAY_RADIUS = 57;
/** A floating sheet's corners follow the display's, that much further in. */
const FLOAT_RADIUS = DISPLAY_RADIUS - FLOAT_INSET;
/** At the large detent the sheet meets the display's edges, its top corners rounded this much. */
const LARGE_RADIUS = 38;
/** How far into the travel from large to medium a point `y` is: 0 at large, 1 at medium and below. */
const floating = (y: number) => Math.min(1, Math.max(0, (y - DETENT_Y.large) / (DETENT_Y.medium - DETENT_Y.large)));
/** The sheet's height at `y`: down to the inset bottom edge while it floats, a medium sheet's height as it slides away. */
function heightAt(y: number): number {
  const at = Math.min(y, DETENT_Y.medium);
  return SCREEN_HEIGHT - FLOAT_INSET * floating(at) - at;
}
/**
 * Room above and below the sheet's glass in its one picture of the screen, in points: enough for
 * it to rise to the medium detent and be dragged a good way on, read from one picture.
 */
const SHEET_SLACK = 480;
/** How far a release's velocity carries the sheet before it picks a detent, in seconds. */
const PROJECTION_S = 0.18;

interface Shown {
  key: number;
  content: ReactNode;
  detents: Detent[];
  returnFocus: Element | null;
}

/**
 * Hosts the app's stage and one sheet over it, with detents, drag to dismiss, the dimmed
 * backdrop and the stage stepping back at the large detent.
 */
export function SheetHost({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<Shown | null>(null);
  const y = useMotionValue(CLOSED_Y);
  const sheetRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const nextKey = useRef(0);
  const dragStart = useRef(0);
  const shownRef = useRef(shown);
  shownRef.current = shown;
  // Where focus goes once a closed sheet has left and the stage takes focus again.
  const returnFocus = useRef<Element | null>(null);

  const largest = shown?.detents.includes('large') ? DETENT_Y.large : DETENT_Y.medium;
  const backdrop = useTransform(y, [DETENT_Y.medium, CLOSED_Y], [1, 0]);
  const stageScale = useTransform(y, [DETENT_Y.large, DETENT_Y.medium], [0.92, 1]);
  const stageRadius = useTransform(y, [DETENT_Y.large, DETENT_Y.medium], [40, 0]);
  const stageY = useTransform(y, [DETENT_Y.large, DETENT_Y.medium], [12, 0]);
  const inset = useTransform(y, (v) => FLOAT_INSET * floating(v));
  const height = useTransform(y, heightAt);
  const topRadius = useTransform(y, (v) => LARGE_RADIUS + (FLOAT_RADIUS - LARGE_RADIUS) * floating(v));
  // Large, the sheet's bottom corners are the display's own.
  const bottomRadius = useTransform(y, (v) => DISPLAY_RADIUS - FLOAT_INSET * floating(v));
  // Frosted glass while it floats; the system background once it is large, as iOS 26's sheets are.
  const fill = useTransform(y, [DETENT_Y.large, DETENT_Y.medium], [1, 0]);

  // Set while the sheet leaves: a drag that started before (or after) the dismissal no longer moves it.
  const closing = useRef(false);

  const settle = useCallback(
    (target: number, velocity = 0) => {
      closing.current = target === CLOSED_Y;
      // A sheet on its way out takes no more presses or keys (a row in it pushing a page would expand it again).
      if (closing.current && sheetRef.current) sheetRef.current.inert = true;
      // The sheet's glass is measured on every frame it moves, so it draws where the sheet is.
      if (sheetRef.current) followGlass(sheetRef.current);
      animateTo(y, target, {
        ...spring('sheet'),
        velocity,
        onComplete: () => {
          if (target !== CLOSED_Y) return;
          returnFocus.current = shownRef.current?.returnFocus ?? null;
          setShown(null);
        },
      });
    },
    [y]
  );

  const present = useCallback<Presenter['present']>(
    (content, options: SheetOptions = {}) => {
      const detents = options.detents ?? ['medium', 'large'];
      const initial = options.initial ?? detents[0];
      y.set(CLOSED_Y);
      closing.current = false;
      if (sheetRef.current) sheetRef.current.inert = false;
      setShown({ key: nextKey.current++, content, detents, returnFocus: document.activeElement });
      requestAnimationFrame(() => {
        sheetRef.current?.focus({ preventScroll: true });
        settle(DETENT_Y[initial]);
      });
    },
    [settle, y]
  );

  const release = useCallback(
    (velocity: number) => {
      const current = shownRef.current;
      if (!current || closing.current) return;
      const projected = y.get() + velocity * PROJECTION_S;
      const stops = [...current.detents.map((d) => DETENT_Y[d]), CLOSED_Y];
      const target = stops.reduce((best, stop) =>
        Math.abs(stop - projected) < Math.abs(best - projected) ? stop : best
      );
      settle(target, velocity);
    },
    [settle, y]
  );

  const move = useCallback(
    (dy: number) => {
      if (closing.current) return;
      const next = dragStart.current + dy;
      y.set(next < largest ? largest - rubberBand(largest - next, SCREEN_HEIGHT) : next);
    },
    [largest, y]
  );

  const inSheet = useMemo<InSheet>(
    () => ({
      dismiss: () => settle(CLOSED_Y),
      expand: () => {
        if (!closing.current && shownRef.current?.detents.includes('large')) settle(DETENT_Y.large);
      },
      isAtLargest: () => Math.abs(y.get() - largest) < 1,
      drag: {
        start: () => {
          if (closing.current) return;
          y.stop();
          dragStart.current = y.get();
          if (sheetRef.current) followGlass(sheetRef.current);
        },
        move,
        end: release,
      },
    }),
    [largest, move, release, settle, y]
  );

  usePan(sheetRef, {
    axis: 'y',
    canStart: (info) =>
      !closing.current &&
      (info.pointerType !== 'touch' ||
        (info.target instanceof Element && info.target.closest('.td-ph-sheet-grabber, .td-ph-bar') !== null)),
    onStart: () => inSheet.drag.start(),
    onMove: (info) => {
      if (sheetRef.current) move(info.dy / phoneScale(sheetRef.current));
    },
    onEnd: (info) => {
      if (sheetRef.current) release(info.vy / phoneScale(sheetRef.current));
    },
  }, { enabled: shown !== null });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.inert = shown !== null;
    // The browser ignores focus() into an inert subtree, so it waits until the stage is live.
    const target = returnFocus.current;
    returnFocus.current = null;
    if (!shown && target instanceof HTMLElement && target.isConnected) target.focus({ preventScroll: true });
  }, [shown]);

  return (
    <PresenterContext.Provider value={useMemo(() => ({ present }), [present])}>
      <Motion
        ref={stageRef}
        className={`td-ph-stage ${GLASS_SCOPE_CLASS}`}
        style={{ scale: stageScale, borderRadius: stageRadius, y: stageY }}
      >
        {children}
      </Motion>
      {shown ? (
        <>
          <Motion className="td-ph-backdrop" data-glass-skip="" style={{ opacity: backdrop }} onClick={() => settle(CLOSED_Y)} />
          <Motion
            ref={sheetRef}
            className="td-ph-sheet"
            role="dialog"
            aria-modal="true"
            tabIndex={-1}
            data-glass-host=""
            style={{
              y,
              left: inset,
              right: inset,
              height,
              borderTopLeftRadius: topRadius,
              borderTopRightRadius: topRadius,
              borderBottomLeftRadius: bottomRadius,
              borderBottomRightRadius: bottomRadius,
            }}
            onKeyDown={(event) => {
              if (sheetRef.current && trapTab(event, sheetRef.current)) return;
              if (event.key === 'Escape' && !event.defaultPrevented) {
                event.preventDefault();
                settle(CLOSED_Y);
              }
            }}
          >
            {/* Glass that travels with the sheet reads one picture of the screen, taken with room for its travel. */}
            <SurfaceGlass kind="sheet" slack={{ x: FLOAT_INSET * 2, y: SHEET_SLACK }} />
            {/* The sheet's inside is the layer the glass on it pictures: its background, never the screen under the sheet. */}
            <div className={`td-ph-sheet-body ${GLASS_SCOPE_CLASS}`}>
              <Motion className="td-ph-sheet-fill" style={{ opacity: fill }} aria-hidden="true" />
              {shown.detents.length > 1 ? <div className="td-ph-sheet-grabber" aria-hidden="true" /> : null}
              <InSheetContext.Provider key={shown.key} value={inSheet}>
                {shown.content}
              </InSheetContext.Provider>
            </div>
          </Motion>
        </>
      ) : null}
    </PresenterContext.Provider>
  );
}
