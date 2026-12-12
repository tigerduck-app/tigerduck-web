import { useEffect, useRef } from 'react';
import { GlassLens } from '@/components/liquid-glass/glass-lens';
import { Icon, type IconName } from './Icon';
import { useLongPress } from './Menu';
import { BarGlass } from './glass';

/** How far above or below the bar a press may be let go and still choose (CSS px). */
const RELEASE_SLOP = 44;
/** A click this soon after a pointer's release (ms) belongs to that press. */
const CLICK_AFTER_RELEASE_MS = 250;

export interface TabItem<T extends string> {
  id: T;
  label: string;
  icon: IconName;
}

/**
 * iOS 26's floating tab bar: a capsule of clear liquid glass over the page. The selected tab sits
 * on a flat highlight that, when the selection changes, lifts into a lens of clear glass, travels
 * (magnifying the tabs it passes) and settles on the new tab. A press on a tab lifts the lens
 * under the finger, and it lands there when the finger lifts; it can be dragged to another tab.
 * A tab with a menu (`menuTabs`) opens it on a long press, and is chosen as well.
 *
 * The finger lifting chooses the tab, not the click after it: the kit's lens waits for a click to
 * settle where it grew, but a long press on a phone brings none (Chrome fires `contextmenu` in its
 * place, Safari drops it), and the lens went back to the old tab. So a pointer chooses on its
 * release alone: the tab nearest to where it lifts, as the lens does, unless it lifts well away
 * from the bar (a press taken back). The click only serves the keyboard and assistive technology,
 * and the click the lens itself sends after a drag is left to the release.
 */
export function TabBar<T extends string>({
  tabs,
  selected,
  onSelect,
  menuTabs = [],
  onLongPress,
  label,
}: {
  tabs: TabItem<T>[];
  selected: T;
  onSelect: (id: T) => void;
  /** The tabs that open a menu on a long press; on the others a long press is a press. */
  menuTabs?: T[];
  onLongPress?: (id: T, anchor: HTMLElement) => void;
  label: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const index = Math.max(0, tabs.findIndex((tab) => tab.id === selected));
  const pressedTab = useRef<T | null>(null);
  // The press the bar follows, until its finger lifts; `menu` once a long press opened a tab's menu.
  const press = useRef<{ pointerId: number; menu: boolean } | null>(null);
  // When the last pointer press on the bar ended: a click right after it is that press's own.
  const releasedAt = useRef(-Infinity);
  const latest = useRef({ tabs, onSelect });
  useEffect(() => {
    latest.current = { tabs, onSelect };
  });
  const longPress = useLongPress((target) => {
    const id = pressedTab.current;
    if (!id || !onLongPress) return;
    if (press.current) press.current.menu = true;
    onSelect(id);
    onLongPress(id, target);
  });

  useEffect(() => {
    const end = (event: PointerEvent) => {
      const current = press.current;
      if (!current || event.pointerId !== current.pointerId) return;
      press.current = null;
      releasedAt.current = performance.now();
      // Cancelled (the browser took the touch), or the tab's menu is open: nothing more is chosen.
      if (event.type !== 'pointerup' || current.menu) return;
      const bar = listRef.current?.getBoundingClientRect();
      // Let go well above or below the bar: the press is taken back.
      if (!bar || event.clientY < bar.top - RELEASE_SLOP || event.clientY > bar.bottom + RELEASE_SLOP) return;
      const buttons = [...(listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])];
      if (!buttons.length) return;
      // The tab nearest to where the finger lifts, as the lens chooses after a drag.
      const centre = (el: HTMLElement) => {
        const rect = el.getBoundingClientRect();
        return rect.left + rect.width / 2;
      };
      const nearest = buttons.reduce((best, el) =>
        Math.abs(centre(el) - event.clientX) < Math.abs(centre(best) - event.clientX) ? el : best
      );
      const { tabs: list, onSelect: select } = latest.current;
      const tab = list[buttons.indexOf(nearest)];
      if (tab) select(tab.id);
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    return () => {
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
  }, []);

  return (
    <div className="td-ph-tabbar">
      {/* The bar's glass lies beside the tabs, not around them: a press on a tab lights the lens, not the whole bar. */}
      <div className="td-ph-tabbar-glass" data-glass-host="" data-td-floating="" aria-hidden="true">
        <BarGlass floating />
      </div>
      <div
        ref={listRef}
        className="td-ph-tabbar-list"
        role="tablist"
        aria-label={label}
        aria-orientation="horizontal"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          // A new press replaces one whose release the phone never saw (let go outside the frame).
          press.current =
            event.target instanceof Element && event.target.closest('[role="tab"]') ? { pointerId: event.pointerId, menu: false } : null;
        }}
        // A long press on a tab is the tab's own (its lens, or its menu): never the browser's menu.
        onContextMenu={(event) => event.preventDefault()}
        data-glass-host=""
        // The tabs lie over the bar's glass: it must not picture them (its rim would show them).
        data-glass-skip=""
        onKeyDown={(event) => {
          if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
          event.preventDefault();
          const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          onSelect(tabs[next].id);
          listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
        }}
      >
        <GlassLens value={selected} orientation="horizontal" />
        {tabs.map((tab, i) => {
          const withMenu = menuTabs.includes(tab.id) && onLongPress !== undefined;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab.id === selected}
              tabIndex={i === index ? 0 : -1}
              className="td-ph-tab-item"
              {...(withMenu ? longPress.handlers : null)}
              onPointerDown={(event) => {
                pressedTab.current = tab.id;
                if (withMenu) longPress.handlers.onPointerDown(event);
              }}
              onClick={(event) => {
                if (withMenu && longPress.consumeFired()) return;
                // A pointer's press has chosen on its release (above): its click, or the one the
                // lens sends after a drag, chooses nothing more.
                if (event.detail > 0 || performance.now() - releasedAt.current < CLICK_AFTER_RELEASE_MS) return;
                onSelect(tab.id);
              }}
            >
              {tab.id === selected ? <span className="td-ph-tabbar-highlight" data-glass-highlight="" aria-hidden="true" /> : null}
              {/* One height for every symbol, as UIKit's tab bar: the labels share a line whatever the symbol's shape. */}
              <span className="td-ph-tab-symbol">
                <Icon name={tab.icon} />
              </span>
              <small>{tab.label}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
