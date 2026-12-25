import type { Locale } from '@/lib/locale';

/** The app itself: https://github.com/tigerduck-app/web-simulator, whose README lists the element's attributes and events. */
const SIMULATOR_URL = 'https://simulator.tigerduck.app';

/** The element's size: the device with its keys around a screen of 402 x 874 points. */
export const DEVICE = { width: 434, height: 900 };
export const SCREEN = { x: 16, y: 13 };

export interface SimulatorElement extends HTMLElement {
  start(): void;
}

let loading: Promise<unknown> | null = null;

/** Defines `<tigerduck-simulator>`. */
export function loadSimulator(): Promise<unknown> {
  loading ??= import(/* @vite-ignore */ `${SIMULATOR_URL}/embed.js`);
  return loading;
}

/** The still picture of a screen that the element shows until its app runs. */
export function pictureOf(screen: string, locale: Locale, theme: 'light' | 'dark'): string {
  return `${SIMULATOR_URL}/ios/posters/${locale}-${theme}/${screen}.webp`;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'tigerduck-simulator': DetailedHTMLProps<HTMLAttributes<SimulatorElement>, SimulatorElement> & {
        platform: 'ios';
        /** An id of the simulator's fidelity/screens. */
        screen: string;
        theme: 'light' | 'dark';
        loading: 'visible' | 'tap';
        label: string;
      };
    }
  }
}
