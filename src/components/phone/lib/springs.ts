import { JSAnimation, type MotionValue, type Transition } from 'motion/react';

/**
 * SwiftUI's `spring(response:dampingFraction:)` for a unit mass: stiffness (2π/response)²,
 * damping 4π·dampingFraction/response.
 */
function swiftSpring(response: number, dampingFraction: number): Transition {
  return {
    type: 'spring',
    stiffness: (2 * Math.PI / response) ** 2,
    damping: (4 * Math.PI * dampingFraction) / response,
    mass: 1,
  };
}

/**
 * Every animation the phone runs, so they can be tuned together. Each is the TigerDuck iOS app's
 * own where it sets one (swift/TigerDuck, read-only reference) and iOS 26's system timing where
 * the app leaves it to UIKit; the comments say which.
 */
export const SPRINGS = {
  /** The app's `Animation.smoothSpring` (UI/Theme/Animation+Spring.swift): spring(response: 0.35, dampingFraction: 0.8). */
  smooth: swiftSpring(0.35, 0.8),
  /** The app's `Animation.quickSpring`: spring(response: 0.25, dampingFraction: 0.7). */
  quick: swiftSpring(0.25, 0.7),
  /**
   * A marked, ignored or archived assignment leaving the list: the app's
   * `.snappy(duration: 0.28, extraBounce: 0)` (HomeViewModel, UpcomingAssignmentsView), a spring of
   * response 0.28 with SwiftUI's snappy bounce of 0.15.
   */
  listChange: swiftSpring(0.28, 0.85),
  /** The calendar's month turn: the app's `Animation.pageTurn`, `.smooth(duration: 0.4)` (no bounce). */
  pageTurn: swiftSpring(0.4, 1),
  /** The time machine's return to now: the app's `.bouncy(duration: 0.6)` (TimeSliderViewModel.returnToNow), bounce 0.3. */
  returnToNow: swiftSpring(0.6, 0.7),
  /** UINavigationController's push and pop: UIKit's 0.35 s transition, without overshoot. */
  navigation: swiftSpring(0.35, 1),
  /** A released edge swipe finishes or returns on the same 0.35 s curve, carrying the finger's speed. */
  swipeBack: swiftSpring(0.35, 1),
  /** UISheetPresentationController presenting, dismissing and changing detent: about 0.5 s, no visible overshoot. */
  sheet: swiftSpring(0.5, 0.9),
  /** A swipe row settling open or closed (UITableView's swipe actions). */
  swipe: swiftSpring(0.32, 1),
  /** A pulled list springing back after release (UIScrollView's bounce). */
  rubber: swiftSpring(0.4, 1),
} satisfies Record<string, Transition>;

export type SpringName = keyof typeof SPRINGS;

const reducedQuery =
  typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : undefined;

export function prefersReducedMotion(): boolean {
  return reducedQuery?.matches ?? false;
}

/** The named spring, or an instant change when the visitor asks for reduced motion. */
export function spring(name: SpringName): Transition {
  return prefersReducedMotion() ? { duration: 0 } : SPRINGS[name];
}

/** iOS's rubber band: the farther past the edge, the less the content follows. */
export function rubberBand(distance: number, dimension: number, constant = 0.55): number {
  const sign = Math.sign(distance);
  const d = Math.abs(distance);
  return sign * (1 - 1 / ((d * constant) / dimension + 1)) * dimension;
}

type Options = Transition & { velocity?: number; onComplete?: () => void };

/**
 * Runs one value animation on a motion value. Motion's own `animate` also handles elements and
 * sequences, which the phone never uses and which triple the library's share of the bundle.
 * Without a `velocity`, it carries on only the speed of an animation it interrupts: a value
 * just moved with `set`, as a pushed page placed off screen, would report that jump as speed.
 */
export function animateTo(value: MotionValue<number>, to: number, options: Options): Promise<void> {
  const { onComplete, ...transition } = options;
  // Read before `start`, which stops the running animation first.
  const velocity = value.isAnimating() ? value.getVelocity() : 0;
  return value.start(
    (complete) =>
      new JSAnimation({
        keyframes: [value.get(), to],
        velocity,
        ...transition,
        motionValue: value,
        onUpdate: (latest: number) => value.set(latest),
        onComplete: () => {
          complete();
          onComplete?.();
        },
      } as ConstructorParameters<typeof JSAnimation<number>>[0])
  );
}

/** A fling that slows to a stop, bouncing back inside `min`..`max`. */
export function decay(value: MotionValue<number>, options: Transition & { velocity: number }): void {
  value.start(
    (complete) =>
      new JSAnimation({
        keyframes: [value.get()],
        ...options,
        type: 'inertia',
        motionValue: value,
        onUpdate: (latest: number) => value.set(latest),
        onComplete: complete,
      } as ConstructorParameters<typeof JSAnimation<number>>[0])
  );
}
