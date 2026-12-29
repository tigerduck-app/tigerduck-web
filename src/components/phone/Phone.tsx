import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import expandIcon from '@phosphor-icons/core/assets/bold/arrows-out-simple-bold.svg?raw';
import closeIcon from '@phosphor-icons/core/assets/bold/x-bold.svg?raw';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';
import { PhoneHint } from './PhoneHint';
import { DEVICE, loadSimulator, pictureOf, type SimulatorElement } from './simulator';
import './phone.css';

/** Below this width the 300px frame is over half the viewport, so most swipes would land on it. */
const PREVIEW_QUERY = '(max-width: 600px)';
const HISTORY_KEY = 'tdPhone';

function useMatches(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

/** The site's own light or dark choice, which the phone follows. */
function useSiteIsDark(): boolean {
  const read = () => {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'dark' || (theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  };
  const [dark, setDark] = useState(read);
  useEffect(() => {
    const update = () => setDark(read());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', update);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', update);
    };
  }, []);
  return dark;
}

/** Marks everything outside `element` inert and returns a function that undoes it. */
function isolate(element: HTMLElement): () => void {
  const changed: HTMLElement[] = [];
  for (let node: HTMLElement | null = element; node && node !== document.body; node = node.parentElement) {
    for (const sibling of node.parentElement?.children ?? []) {
      if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
        sibling.inert = true;
        changed.push(sibling);
      }
    }
  }
  return () => changed.forEach((sibling) => (sibling.inert = false));
}

/** Animates `host` from (or, reversed, to) the rect `other`, as one rect scaling into the other. */
function morph(host: HTMLElement, other: DOMRect, reverse: boolean): Animation {
  const own = host.getBoundingClientRect();
  const away = `translate(${other.left - own.left}px, ${other.top - own.top}px) scale(${other.width / own.width})`;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return host.animate([{ transform: reverse ? 'none' : away }, { transform: reverse ? away : 'none' }], {
    duration: reduce ? 0 : reverse ? 320 : 460,
    easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)',
    fill: 'forwards',
  });
}

/**
 * The TigerDuck app in a device frame, open on `screen`; it goes to another one when that changes.
 * On narrow screens it is a picture the page scrolls over, and a tap opens it full screen and runs
 * the app. `hint` shows a visitor that it can be touched.
 */
export function Phone({ screen = 'home', label, hint = false }: { screen?: string; label: string; hint?: boolean }) {
  const { locale } = useLocale();
  const messages = tFor(locale).hero;
  const theme = useSiteIsDark() ? 'dark' : 'light';
  const slotRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<SimulatorElement>(null);
  const [ready, setReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const narrow = useMatches(PREVIEW_QUERY);
  const [full, setFull] = useState(false);
  const preview = narrow && !full;
  // The hint runs until the visitor first touches, clicks, scrolls, types on or focuses the phone.
  const [hinting, setHinting] = useState(hint);
  // Its light would go on turning, frame after frame, with the phone scrolled away.
  const [inView, setInView] = useState(false);
  const showHint = hinting && !full && inView;

  // Read once, as the element is put on the page.
  const [loading] = useState<'tap' | 'visible'>(narrow ? 'tap' : 'visible');
  const wasPreview = useRef(preview);

  useEffect(() => {
    void loadSimulator().catch(() => {});
    const phone = phoneRef.current!;
    const onReady = () => setReady(true);
    phone.addEventListener('ready', onReady);
    return () => phone.removeEventListener('ready', onReady);
  }, []);

  // The picture of a narrow screen becomes the app once it is opened, or the page has room for it.
  useEffect(() => {
    if (wasPreview.current && !preview) void loadSimulator().then(() => phoneRef.current?.start(), () => {});
    wasPreview.current = preview;
  }, [preview]);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || !hinting) return;
    const stop = () => setHinting(false);
    // What happens in the phone stays in its own document, which tells of its first use.
    const events = ['pointerdown', 'wheel', 'keydown', 'focusin'] as const;
    events.forEach((name) => slot.addEventListener(name, stop, { capture: true, passive: true }));
    slot.addEventListener('touched', stop, { capture: true });
    return () => {
      events.forEach((name) => slot.removeEventListener(name, stop, { capture: true }));
      slot.removeEventListener('touched', stop, { capture: true });
    };
  }, [hinting]);

  useEffect(() => {
    if (!hinting) return;
    const observer = new IntersectionObserver((entries) => setInView(entries[entries.length - 1].isIntersecting));
    observer.observe(slotRef.current!);
    return () => observer.disconnect();
  }, [hinting]);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const fit = () => host.style.setProperty('--td-phone-scale', String(host.clientWidth / DEVICE.width));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (phoneRef.current) phoneRef.current.inert = preview;
  }, [preview]);

  // Shrinks the phone back into its slot; every way of closing ends here.
  const shrink = useRef(() => {});
  // Opening adds a history entry, so the browser's back gesture or button closes the phone too.
  const close = () => {
    if ((history.state as Record<string, unknown> | null)?.[HISTORY_KEY]) history.back();
    else shrink.current();
  };
  const open = () => {
    history.pushState({ ...(history.state as object | null), [HISTORY_KEY]: true }, '');
    setFull(true);
  };

  // Past the preview width the phone sits in the page again, so a full-screen phone closes.
  useEffect(() => {
    if (full && !narrow) close();
  }, [full, narrow]);

  useLayoutEffect(() => {
    if (!full) return;
    const host = hostRef.current!;
    const stage = stageRef.current!;
    const slot = slotRef.current!;
    const grow = morph(host, slot.getBoundingClientRect(), false);
    void grow.finished.then(() => grow.cancel());

    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    const restore = isolate(stage);
    stage.focus({ preventScroll: true });

    let closing = false;
    shrink.current = () => {
      if (closing) return;
      closing = true;
      stage.classList.add('td-phone-stage--closing');
      const animation = morph(host, slot.getBoundingClientRect(), true);
      void animation.finished.then(() => {
        flushSync(() => setFull(false));
        animation.cancel();
        openRef.current?.focus({ preventScroll: true });
      });
    };
    const onPopState = () => shrink.current();
    const onKeyDown = (event: KeyboardEvent) => {
      // The app takes Escape first: an open menu, sheet or pushed page closes before the phone.
      if (event.key === 'Escape' && !event.defaultPrevented) close();
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('keydown', onKeyDown);
      root.style.overflow = overflow;
      restore();
    };
  }, [full]);

  // Escape pressed in the phone closes the full-screen phone too, once the app passed on it.
  useEffect(() => {
    const phone = phoneRef.current;
    if (!full || !phone) return;
    phone.addEventListener('escape', close);
    return () => phone.removeEventListener('escape', close);
  }, [full]);

  return (
    <div ref={slotRef} className="td-phone-slot" role="region" aria-label={label}>
      <div
        ref={stageRef}
        className={full ? 'td-phone-stage td-phone-stage--full' : 'td-phone-stage'}
        role={full ? 'dialog' : undefined}
        aria-modal={full ? true : undefined}
        aria-label={full ? label : undefined}
        tabIndex={full ? -1 : undefined}
      >
        <div ref={hostRef} className="td-phone-host" style={{ '--td-phone-scale': 0.78 } as CSSProperties}>
          {hint ? <span className={showHint ? 'td-phone-glow td-phone-glow--on' : 'td-phone-glow'} aria-hidden="true" /> : null}
          {/* Seen until the app stands over it, and by the sweep of a link (lib/linkSweep.ts), which cannot look into the app. */}
          <div className={showHint ? 'td-phone-device td-phone-device--hint' : 'td-phone-device'}>
            <span className="td-phone-glass" />
            {/* Asked for so that the sweep may read it. */}
            <img className="td-phone-picture" src={pictureOf(screen, locale, theme)} crossOrigin="anonymous" alt="" loading={hint ? 'eager' : 'lazy'} decoding="async" />
            <span className="td-phone-island" />
            {hint ? <span className="td-phone-ring" aria-hidden="true" /> : null}
          </div>
          <tigerduck-simulator
            ref={phoneRef}
            className="td-phone-app"
            platform="ios"
            screen={screen}
            lang={locale}
            theme={theme}
            loading={loading}
            label={label}
          />
          {hint ? <PhoneHint hostRef={hostRef} preview={preview} active={showHint && (preview || (ready && screen === 'home'))} /> : null}
          {preview ? (
            <button
              ref={openRef}
              type="button"
              className="td-phone-open"
              aria-label={messages.phoneOpenLabel}
              aria-haspopup="dialog"
              onClick={open}
            >
              <span className="td-phone-open-badge" aria-hidden="true" dangerouslySetInnerHTML={{ __html: expandIcon }} />
            </button>
          ) : null}
        </div>
        {full ? (
          <button
            type="button"
            className="td-phone-close"
            aria-label={messages.phoneCloseLabel}
            onClick={close}
            dangerouslySetInnerHTML={{ __html: closeIcon }}
          />
        ) : null}
      </div>
    </div>
  );
}
