import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../lib/springs';
import { panClaims, useClaimPointers } from '../lib/gesture';
import { usePhoneLocale } from '../lib/i18n';
import { trapTab } from '../lib/focus';
import { Icon, type IconName } from './Icon';
import { GlassSurface, remeasureGlass } from './glass';

export type MenuEntry =
  | { label: string; icon?: IconName; checked?: boolean; destructive?: boolean; onSelect: () => void }
  | 'divider';

interface Open {
  anchor: HTMLElement;
  entries: MenuEntry[];
  /** The control's box, in the host's points. */
  from: { left: number; top: number; width: number; height: number };
  x: number;
  y: number;
  originX: 'left' | 'right';
  originY: 'top' | 'bottom';
  /** The menu grows out of the control and covers it (a button); otherwise it opens beside it (a long-pressed row). */
  cover: boolean;
}

type OpenMenu = (anchor: HTMLElement, entries: MenuEntry[]) => void;

const MenuContext = createContext<OpenMenu>(() => {});

export function useMenu(): OpenMenu {
  return useContext(MenuContext);
}

const MENU_WIDTH = 250;
const GAP = 8;
/** A button no taller than this grows into its menu; a taller control (a list row) has it open beside it. */
const BUTTON_HEIGHT = 64;
/** The menu's spring (0.4, 0.8) as an easing where the browser has `linear()`, else a close ease-out. */
const MENU_IN = { duration: 520 };
const MENU_OUT = { duration: 240, easing: 'cubic-bezier(0.4, 0, 0.7, 0.2)' };

function menuEasing(element: Element): string {
  const value = getComputedStyle(element).getPropertyValue('--ph-ease-menu').trim();
  return value && CSS.supports('animation-timing-function', value) ? value : 'cubic-bezier(0.2, 0.9, 0.25, 1)';
}

/**
 * iOS 26's menu, opened from a button or a long press: a pane of frosted liquid glass. Out of a
 * button it grows from the button itself (the button's box becomes the menu, which keeps the
 * button's corner on the side it opens from: a button at the top right opens down and to the
 * left) and shrinks back into it; out of a long press it opens beside what was pressed.
 */
export function MenuHost({ children }: { children: ReactNode }) {
  const { locale } = usePhoneLocale();
  const [open, setOpen] = useState<Open | null>(null);
  // A language switch returns every tab to its root (PhoneApp): a menu opened from a page that has
  // gone (its words, its actions) goes with it at once.
  const [openedIn, setOpenedIn] = useState(locale);
  if (openedIn !== locale) {
    setOpenedIn(locale);
    setOpen(null);
  }
  const layerRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);

  const openMenu = useCallback<OpenMenu>((anchor, entries) => {
    const host = hostRef.current;
    if (!host) return;
    const hostRect = host.getBoundingClientRect();
    const scale = hostRect.width / host.offsetWidth;
    const rect = anchor.getBoundingClientRect();
    const left = (rect.left - hostRect.left) / scale;
    const right = (rect.right - hostRect.left) / scale;
    const top = (rect.top - hostRect.top) / scale;
    const bottom = (rect.bottom - hostRect.top) / scale;
    const originX = left + (right - left) / 2 > host.offsetWidth / 2 ? 'right' : 'left';
    const originY = top > host.offsetHeight / 2 ? 'bottom' : 'top';
    // A toolbar button grows into a menu that opens down over it; a control low on the screen (a tab) has it open above.
    const cover = anchor instanceof HTMLButtonElement && bottom - top <= BUTTON_HEIGHT && originY === 'top';
    const x = originX === 'right' ? Math.max(16, right - MENU_WIDTH) : Math.min(left, host.offsetWidth - MENU_WIDTH - 16);
    const y =
      originY === 'top'
        ? cover
          ? top
          : bottom + GAP
        : cover
          ? host.offsetHeight - bottom
          : host.offsetHeight - top + GAP;
    closing.current = false;
    setOpen({ anchor, entries, from: { left, top, width: right - left, height: bottom - top }, x, y, originX, originY, cover });
  }, []);

  /** The transform that puts the menu (origin at its top left) over where it grows from. */
  const startTransform = (current: Open, menu: HTMLElement) => {
    const width = menu.offsetWidth;
    const height = menu.offsetHeight;
    const host = hostRef.current!;
    const menuTop = current.originY === 'top' ? current.y : host.offsetHeight - current.y - height;
    // Out of a button: the button's own box. Out of a long press: a small box at the menu's corner nearest it.
    const box = current.cover
      ? current.from
      : {
          width: width * 0.3,
          height: height * 0.3,
          left: current.originX === 'right' ? current.x + width * 0.7 : current.x,
          top: current.originY === 'top' ? menuTop : menuTop + height * 0.7,
        };
    return `translate(${box.left - current.x}px, ${box.top - menuTop}px) scale(${box.width / width}, ${box.height / height})`;
  };

  // Grows the menu out of its control as it mounts.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    const items = itemsRef.current;
    if (!open || !menu || !items) return;
    const reduce = prefersReducedMotion();
    const timing = { duration: reduce ? 0 : MENU_IN.duration, easing: menuEasing(menu) };
    const grow = menu.animate([{ transform: startTransform(open, menu), opacity: open.cover ? 1 : 0 }, { transform: 'none', opacity: 1 }], timing);
    // The words come in as the glass opens over them.
    items.animate([{ opacity: 0 }, { opacity: 0, offset: 0.2 }, { opacity: 1, offset: 0.55 }, { opacity: 1 }], timing);
    void grow.finished.then(
      () => remeasureGlass(menu),
      () => {}
    );
    layerRef.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus({ preventScroll: true });
    return () => grow.cancel();
  }, [open]);

  // Shrinks the menu back into its control, then removes it.
  const openRef = useRef(open);
  openRef.current = open;
  const close = useCallback(() => {
    const current = openRef.current;
    const menu = menuRef.current;
    const items = itemsRef.current;
    if (!current || closing.current) return;
    closing.current = true;
    const done = () => {
      current.anchor.focus({ preventScroll: true });
      setOpen((now) => (now === current ? null : now));
    };
    if (!menu || !items || prefersReducedMotion()) {
      done();
      return;
    }
    items.animate([{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], { duration: MENU_OUT.duration, fill: 'forwards' });
    const shrink = menu.animate(
      [{ transform: 'none', opacity: 1 }, { transform: startTransform(current, menu), opacity: current.cover ? 0.6 : 0 }],
      { duration: MENU_OUT.duration, easing: MENU_OUT.easing, fill: 'forwards' }
    );
    void shrink.finished.then(done, done);
  }, []);

  return (
    <MenuContext.Provider value={openMenu}>
      <div ref={hostRef} style={{ position: 'absolute', inset: 0 }}>
        {children}
        {open ? (
            <div
              ref={layerRef}
              key="menu"
              className="td-ph-menu-layer"
              // No glass pictures a menu: it stands over the screen (the menu's own glass pictures what is under it).
              data-glass-skip=""
              onPointerDown={(event) => {
                if (event.target === event.currentTarget) close();
              }}
              onKeyDown={(event) => {
                if (trapTab(event, event.currentTarget)) return;
                if (event.key === 'Escape') {
                  event.preventDefault();
                  event.stopPropagation();
                  close();
                }
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  event.preventDefault();
                  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
                  const at = items.indexOf(document.activeElement as HTMLElement);
                  const next = (at + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
                  items[next]?.focus();
                }
              }}
            >
              <GlassSurface
                kind="menu"
                ref={menuRef}
                className="td-ph-menu"
                role="menu"
                style={{
                  width: MENU_WIDTH,
                  left: open.x,
                  ...(open.originY === 'top' ? { top: open.y } : { bottom: open.y }),
                }}
              >
                <div ref={itemsRef} className="td-ph-menu-items">
                  {open.entries.map((entry, index) =>
                    entry === 'divider' ? (
                      <hr key={index} />
                    ) : (
                      <button
                        key={index}
                        type="button"
                        role={entry.checked === undefined ? 'menuitem' : 'menuitemradio'}
                        aria-checked={entry.checked}
                        className={
                          entry.destructive ? 'td-ph-menu-item td-ph-menu-item--destructive' : 'td-ph-menu-item'
                        }
                        onClick={() => {
                          // One choice per menu: an item pressed again while the menu closes does nothing.
                          if (closing.current) return;
                          close();
                          entry.onSelect();
                        }}
                      >
                        {entry.checked !== undefined ? (
                          <span className="td-ph-check">{entry.checked ? <Icon name="check" /> : null}</span>
                        ) : null}
                        <span>{entry.label}</span>
                        {entry.icon ? <Icon name={entry.icon} /> : null}
                      </button>
                    )
                  )}
                </div>
              </GlassSurface>
            </div>
          ) : null}
      </div>
    </MenuContext.Provider>
  );
}

/** How far a finger may drift during a long press, in screen pixels, before it counts as a drag. */
const LONG_PRESS_SLOP = 8;

/** Opens a menu from a long press, as the tab bar and list rows do. */
export function useLongPress(onLongPress: (target: HTMLElement) => void, ms = 450) {
  const timer = useRef(0);
  const fired = useRef(false);
  const start = useRef({ x: 0, y: 0 });
  const stopWatching = useRef(() => {});
  const claimPointers = useClaimPointers();
  // The latest callback, read when the press fires: the handlers stay the same from render to render.
  const callback = useRef(onLongPress);
  useLayoutEffect(() => {
    callback.current = onLongPress;
  });
  const handlers = useMemo(() => {
    const cancel = () => {
      window.clearTimeout(timer.current);
      stopWatching.current();
    };
    return {
      handlers: {
        onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
          fired.current = false;
          start.current = { x: event.clientX, y: event.clientY };
          const target = event.currentTarget;
          cancel();
          timer.current = window.setTimeout(() => {
            stopWatching.current();
            fired.current = true;
            // The press has opened a menu: moving the finger now swipes nothing behind it.
            claimPointers();
            callback.current(target);
          }, ms);
          // A drag that takes this pointer (a row swiped, a page scrolled) is not a long press.
          panClaims.addEventListener('claim', cancel);
          stopWatching.current = () => panClaims.removeEventListener('claim', cancel);
        },
        onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
          if (Math.hypot(event.clientX - start.current.x, event.clientY - start.current.y) > LONG_PRESS_SLOP) cancel();
        },
        onPointerUp: cancel,
        onPointerLeave: cancel,
        onPointerCancel: cancel,
        onContextMenu: (event: React.MouseEvent<HTMLElement>) => {
          event.preventDefault();
          // A touch held on a phone: the long press has opened the menu already (Chrome fires this after it).
          if (fired.current) return;
          cancel();
          fired.current = true;
          claimPointers();
          callback.current(event.currentTarget);
        },
      },
      cancel,
      /** True once, right after a long press, so the click that ends it is ignored. */
      consumeFired: () => {
        const was = fired.current;
        fired.current = false;
        return was;
      },
    };
  }, [ms, claimPointers]);
  // A press still held when its row goes (a language switch, a list change) opens nothing.
  useEffect(() => handlers.cancel, [handlers]);
  return handlers;
}
