import { useId } from 'react';
import symbols from './sf-symbols.json';
import sizes from './sf-sizes.json';

/**
 * The app's own SF Symbols (see docs/phone-icons.md and scripts/render-sf-symbols.swift), filled
 * with the text colour and as large as the symbol is at the element's font size in points, so
 * icons line up with each other and with text as in the app. Each is an inline SVG whose mask is
 * the symbol, embedded: the liquid glass pictures inline SVG (not CSS masks), so a lens over an
 * icon shows the icon.
 */
export type IconName = keyof typeof symbols.icons;

const images = import.meta.glob('../assets/sf/*.png', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;
const POINT_SIZE = symbols.pointSize;

/** A decorative icon; the control around it carries the accessible name. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  const id = `sf${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const [symbol] = symbols.icons[name];
  const [width, height] = (sizes as Record<string, number[]>)[name];
  return (
    <svg
      className={className ? `td-ph-icon ${className}` : 'td-ph-icon'}
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: `${width / POINT_SIZE}em`, height: `${height / POINT_SIZE}em` }}
    >
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
        <image href={images[`../assets/sf/${symbol}.png`]} width={width} height={height} />
      </mask>
      <rect width={width} height={height} fill="currentColor" mask={`url(#${id})`} />
    </svg>
  );
}
