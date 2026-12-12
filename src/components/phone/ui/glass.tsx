import { createContext, useContext, type ButtonHTMLAttributes, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { useLiveGlass } from '../lib/motion';
import { COHESION, GLOW, GLOW_SMALL, LIGHT } from '@/components/liquid-glass/engine';
import { GlassLayer, type GlassLayerProps, type GlassOptics } from '@/components/liquid-glass/glass-layer';

/**
 * The mock's liquid glass, all drawn by the kit in src/components/liquid-glass. Its materials
 * follow iOS 26: the floating bars are the clearer "regular" glass, and what holds text over the
 * page (sheets, menus, action sheets, a toast) is frosted, as Apple's own sheets and menus are.
 * Only props and classes are ours; the kit's files stay as they shipped.
 *
 * What a glass bends is a picture the kit paints of the page under it. The kit knows nothing of
 * what lies in front of a glass, so it would paint that too: a menu open over a card, a sheet over
 * the tab bar, the status bar. And clear glass paints its picture again every 120 ms while the
 * pointer is near it, so it took such a picture while the menu was open and showed the menu's
 * words once the menu had gone. Two rules keep each picture to what is really behind its glass:
 * - Every glass on a screen pictures only its own layer, the nearest `GLASS_SCOPE` around it: its
 *   page in the navigation stack (not the page pushed over it), the inside of its sheet, or the
 *   stage for the tab bar, which floats over the pages.
 * - What stands over everything (the status bar, the dimming, menus, action sheets, toasts) is
 *   `data-glass-skip`, which no glass pictures. The glass of a sheet, a menu or an action sheet
 *   pictures the whole screen under it, that left out.
 */

/** The class of the layers a glass pictures: a page of a navigation stack, a sheet's inside, the stage. */
export const GLASS_SCOPE_CLASS = 'td-ph-glass-scope';
/** The selector of those layers, as a glass's `backdrop`: the nearest one around it is what it pictures. */
export const GLASS_SCOPE = `.${GLASS_SCOPE_CLASS}`;

// The kit melts glass buttons that come within a few points of each other into one body. The
// mock stacks screens (a hidden tab, the page under a pushed one, the screen under a sheet) whose
// toolbar buttons sit at the same spot, and those melted into the one in front. No two of its
// buttons are meant to melt (a group shares one body by itself), so melting is off.
COHESION.on = false;

// A press lights the glass, and the kit lets that light hold a moment and fade over about a second
// after the finger lifts (GLOW, LIGHT). On iOS the pressed look ends as the finger lifts: the light
// goes in about a fifth of a second here, the same light while the press is held.
for (const glow of [GLOW, GLOW_SMALL]) {
  glow.hold = 0.04;
  glow.fadeSpeed = 16;
  glow.spreadSpeed = 14;
}
LIGHT.fade = 0.2;

/** The tab bar and floating toolbars: clear enough to see the page scroll under them. */
export const BAR_GLASS: Pick<GlassLayerProps, 'tint' | 'blur' | 'optics'> = {
  tint: 0.42,
  blur: 1.5,
  optics: { saturation: 1.6, dark: { tint: 0.32 } },
};

/**
 * Frosted glass that holds text: the kit's own card glass (GlassCard), its rim pulling the page
 * towards the middle, with a heavier frost so a sheet's text reads over any page.
 */
const SURFACE_OPTICS: GlassOptics = {
  bendMode: 'radial',
  borderColor: '#000000',
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: '#000000',
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.7,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
  dark: { tintColor: '#262628', tint: 0.74, borderColor: '#ffffff', borderAlpha: 0.22, outlineColor: '#000000', outlineAlpha: 0.17 },
};

export type SurfaceKind = 'sheet' | 'menu' | 'dialog' | 'toast';

const SURFACES: Record<SurfaceKind, { tint: number; blur: number }> = {
  /** iOS 26's sheet at a partial detent: frosted, the page behind still showing through. */
  sheet: { tint: 0.72, blur: 10 },
  /** A pull-down or context menu. */
  menu: { tint: 0.68, blur: 8 },
  /** An action sheet's groups. */
  dialog: { tint: 0.74, blur: 8 },
  toast: { tint: 0.6, blur: 6 },
};

type SurfaceLayerProps = Omit<GlassLayerProps, 'material' | 'optics' | 'tint' | 'blur' | 'backdrop'> & { kind: SurfaceKind };

/**
 * The glass of a frosted surface, for an element of the mock's own (put it first, and mark the
 * element `data-glass-host`). A toast pictures its own page; a sheet, a menu or an action sheet,
 * which stand over the whole screen, picture all of it.
 */
export function SurfaceGlass({ kind, ...rest }: SurfaceLayerProps) {
  const { tint, blur } = SURFACES[kind];
  return (
    <GlassLayer
      material="clear"
      swell={false}
      pull={false}
      tint={tint}
      blur={blur}
      optics={SURFACE_OPTICS}
      backdrop={kind === 'toast' ? GLASS_SCOPE : undefined}
      {...rest}
    />
  );
}

/**
 * Glass that floats over content moving under it (a page's bar, its floating toolbar, the tab
 * bar). The kit pictures the page behind a still glass at most every 120 ms; while the screen
 * moves (lib/motion.ts) such glass gets a second, `live` glass laid over it that pictures the
 * page on every frame. It is a glass of its own rather than the first one switched to `live`:
 * the kit builds a glass anew when `live` changes, and the glass is gone for a frame or two.
 * Laid over, the live glass shows nothing until its first frame, so the still one shows through.
 * Glass in the content moves with it and keeps the picture it has.
 */
export const FloatingGlass = createContext(false);

/**
 * Whether the glass under it is on the screen: false in a hidden tab and on a page under the one
 * pushed over it. Their floating glass gets no live glass while the screen moves: nobody sees it.
 */
export const GlassShown = createContext(true);

/** Marks the host of floating glass: the live glass over it leaves it out of its picture. */
const FLOATING_HOST = 'data-td-floating';

/** The live glass over a floating glass while the screen moves, as its host's: put it after the host's own GlassLayer. */
function LiveGlass({ on, ...glass }: { on: boolean } & Pick<GlassLayerProps, 'tint' | 'blur' | 'optics'>) {
  const live = useLiveGlass();
  const shown = useContext(GlassShown);
  if (!on || !live || !shown) return null;
  return (
    <span className="td-ph-live-glass" data-glass-host="" aria-hidden="true">
      <GlassLayer
        material="clear"
        live
        swell={false}
        pull={false}
        backdrop={GLASS_SCOPE}
        except={`[${FLOATING_HOST}]`}
        {...glass}
        // The still glass under it casts the shadow.
        optics={{ ...glass.optics, shadow: 0 }}
      />
    </span>
  );
}

/** The glass of a bar on a screen (the tab bar, the time machine's track): it pictures only its own layer. */
export function BarGlass({ floating = false }: { floating?: boolean }) {
  return (
    <>
      <GlassLayer material="clear" swell={false} pull={false} backdrop={GLASS_SCOPE} {...BAR_GLASS} />
      <LiveGlass on={floating} {...BAR_GLASS} />
    </>
  );
}

/** A frosted glass surface: a menu, an action sheet's group, a toast. */
export function GlassSurface({
  kind,
  className,
  style,
  children,
  ref,
  glass,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  kind: SurfaceKind;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
  style?: CSSProperties;
  /** More of the glass layer's own props, as `slack` for glass that travels. */
  glass?: Omit<SurfaceLayerProps, 'kind'>;
}) {
  return (
    <div ref={ref} data-glass-host="" className={className ? `td-ph-surface ${className}` : 'td-ph-surface'} style={style} {...rest}>
      <SurfaceGlass kind={kind} {...glass} />
      {/* The drop shadow, under the glass: an outer box-shadow never paints inside its own box. */}
      <span aria-hidden="true" className="td-ph-surface-shadow" />
      {children}
    </div>
  );
}

/**
 * Tells every glass under `root` to measure itself again and picture what is now behind it: for
 * glass that a transform moved without the kit knowing (a page pushed in, a tab shown again).
 */
export function remeasureGlass(root: Element | null | undefined) {
  if (!root) return;
  const hosts = root.matches('[data-glass-host]') ? [root, ...root.querySelectorAll('[data-glass-host]')] : [...root.querySelectorAll('[data-glass-host]')];
  hosts.forEach((host) => host.dispatchEvent(new Event('glass-measure')));
}

/**
 * A control made of liquid glass: the kit's GlassLayer on a plain button, as the kit's own
 * GlassButton is, but picturing only its own layer (GLASS_SCOPE), which the kit's button cannot be
 * told. It swells under the pointer, grows while pressed and can be pulled a little, as the kit's
 * buttons do. `tinted` glass takes the button's own background colour.
 */
export function GlassControl({
  material = 'clear',
  ref,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  material?: 'clear' | 'tinted';
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}) {
  const floating = useContext(FloatingGlass) && material === 'clear';
  return (
    <button
      ref={ref}
      type={type}
      data-glass-host=""
      {...{ [FLOATING_HOST]: floating ? '' : undefined }}
      className={['td-ph-glass-control', material === 'tinted' ? 'td-ph-glass-control--tinted' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <GlassLayer material={material} backdrop={GLASS_SCOPE} />
      <LiveGlass on={floating} />
      {children}
    </button>
  );
}

/** A filter chip: clear glass, or tinted with the accent colour while it is the one chosen. */
export function GlassChip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <GlassControl
      material={pressed ? 'tinted' : 'clear'}
      className={pressed ? 'td-ph-chip td-ph-chip--on' : 'td-ph-chip'}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {children}
    </GlassControl>
  );
}

/**
 * Related toolbar actions in one body of glass, as iOS 26 groups them (the mail list's filter and
 * search, a message's actions). The buttons inside are plain; the glass answers for all of them.
 */
export function GlassGroup({ className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { children?: ReactNode }) {
  const floating = useContext(FloatingGlass);
  return (
    <div
      role="toolbar"
      data-glass-host=""
      {...{ [FLOATING_HOST]: floating ? '' : undefined }}
      className={className ? `td-ph-glass-group ${className}` : 'td-ph-glass-group'}
      {...rest}
    >
      <GlassLayer material="clear" backdrop={GLASS_SCOPE} />
      <LiveGlass on={floating} />
      {children}
    </div>
  );
}
