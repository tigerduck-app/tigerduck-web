import { useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { applyRouteScroll, getPath, subscribe } from '@/lib/router';

/** Every platform's privacy policy is one page: it stays as the reader goes from one to another. */
export function pageOf(path: string): string {
  return path.startsWith('/privacy-policy/') ? '/privacy-policy' : path;
}

/** `start` is the page to begin with where there is no address to read, in the build (src/prerender.tsx). */
export function useRoute(start?: string): string {
  const [path, setPath] = useState<string>(() => start ?? getPath());

  useEffect(() => {
    let shown = getPath();
    return subscribe((event) => {
      const from = shown;
      shown = getPath();
      const show = () => setPath(getPath());
      // One page fades into the next, unless the browser has shown a transition of its own (a swipe back).
      if (
        pageOf(from) === pageOf(shown) ||
        !document.startViewTransition ||
        document.hidden ||
        (event as PopStateEvent).hasUAVisualTransition ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        show();
        return;
      }
      // Rejects when it is skipped, for the next one or a hidden page; the page is shown all the same.
      document.startViewTransition(() => flushSync(show)).ready.catch(() => {});
    });
  }, []);

  // After the new page has rendered and before the browser paints it: back, forward and a reload
  // land where the visitor left that page, a new page starts at its #hash target or the top.
  useLayoutEffect(() => {
    applyRouteScroll(path);
  }, [path]);

  return path;
}
