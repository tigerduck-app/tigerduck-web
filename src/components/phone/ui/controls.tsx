import { useEffect, useRef, type CSSProperties, type ReactNode, type Ref } from 'react';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { Icon, type IconName } from './Icon';
import { GlassControl } from './glass';

/**
 * A button of the bar, made of liquid glass as iOS 26's toolbar buttons are: a 44-point circle
 * around an icon, or a capsule around a word (Cancel, Done). It bends what scrolls under it,
 * swells under the pointer and grows while pressed.
 */
export function GlassButton({
  icon,
  label,
  onClick,
  text,
  buttonRef,
  expanded,
  prominent,
  accent,
  className,
}: {
  icon?: IconName;
  label: string;
  onClick: () => void;
  /** Shows a word instead of an icon, as the bar's Done button. */
  text?: string;
  buttonRef?: Ref<HTMLButtonElement>;
  expanded?: boolean;
  /** Tinted with the accent colour, as `.glassProminent` and the mail list's compose button. */
  prominent?: boolean;
  /** An accent-coloured symbol on clear glass, as the app's menu buttons (⋯) and filter. */
  accent?: boolean;
  className?: string;
}) {
  const shape = text ? 'td-ph-glass-btn td-ph-glass-btn--text' : 'td-ph-glass-btn';
  return (
    <GlassControl
      ref={buttonRef}
      material={prominent ? 'tinted' : 'clear'}
      className={[shape, prominent ? 'td-ph-glass-btn--prominent' : '', accent ? 'td-ph-glass-btn--accent' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      aria-label={text ? undefined : label}
      aria-expanded={expanded}
      onClick={onClick}
    >
      {text ?? (icon ? <Icon name={icon} /> : null)}
    </GlassControl>
  );
}

/** The app's sync status dot: green once the last sync worked, pulsing while one runs. */
export function SyncDot({ busy, label }: { busy: boolean; label: string }) {
  return (
    <span
      className={busy ? 'td-ph-sync-dot td-ph-sync-dot--busy' : 'td-ph-sync-dot'}
      role="img"
      aria-label={label}
    />
  );
}

/**
 * iOS 26's segmented control: the selection is a lens of liquid glass that swells into clear
 * glass while it travels to the segment chosen. A hidden option is left out.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
}: {
  options: { value: T; label: string; hidden?: boolean }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  /** `sm` for a control beside a title, as the GPA trend's scope. */
  size?: 'sm' | 'md';
}) {
  const wrap = useRef<HTMLDivElement>(null);
  // The kit's lens grows glass under a press held over 100 ms and lands it there, without the
  // slide. iOS slides the selection to the segment however long it was pressed: the lens is not
  // told of presses, only of the choice, which a click makes.
  useEffect(() => {
    const element = wrap.current;
    if (!element) return;
    const keep = (event: PointerEvent) => {
      if (event.target instanceof Element && event.target.closest('[role="radio"]')) event.stopPropagation();
    };
    element.addEventListener('pointerdown', keep, true);
    return () => element.removeEventListener('pointerdown', keep, true);
  }, []);
  return (
    <div ref={wrap} className="td-ph-segmented-wrap">
      <GlassTabs<T>
        aria-label={label}
        value={value}
        onValueChange={onChange}
        size={size}
        className="td-ph-segmented"
        highlightClassName="td-ph-segmented-thumb"
        options={options.filter((option) => !option.hidden).map((option) => ({ value: option.value, label: option.label }))}
      />
    </div>
  );
}

export function SectionTitle({ children, trailing }: { children: ReactNode; trailing?: ReactNode }) {
  return (
    <h2 className="td-ph-section-title">
      <span>{children}</span>
      {trailing}
    </h2>
  );
}

/** One row of an inset grouped list. */
export function Row({
  icon,
  title,
  subtitle,
  value,
  onClick,
  chevron = onClick !== undefined,
  badge,
  destructive,
}: {
  icon?: IconName;
  title: ReactNode;
  subtitle?: ReactNode;
  value?: ReactNode;
  onClick?: () => void;
  chevron?: boolean;
  badge?: ReactNode;
  destructive?: boolean;
}) {
  const body = (
    <>
      {icon ? <Icon name={icon} className="td-ph-row-icon" /> : null}
      <span className="td-ph-row-main" style={destructive ? { color: 'var(--ph-red)' } : undefined}>
        <span>{title}</span>
        {subtitle ? <span className="td-ph-sub">{subtitle}</span> : null}
      </span>
      {badge}
      {value !== undefined ? <span className="td-ph-row-value">{value}</span> : null}
      {chevron ? <Icon name="chevron" className="td-ph-row-chevron" /> : null}
    </>
  );
  const style = icon ? ({ '--ph-sep-inset': '52px' } as CSSProperties) : undefined;
  return onClick ? (
    <button type="button" className="td-ph-row" style={style} onClick={onClick}>
      {body}
    </button>
  ) : (
    <div className="td-ph-row" style={style}>
      {body}
    </div>
  );
}

export function Group({ header, footer, children }: { header?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <div className="td-ph-section">
      {header ? <div className="td-ph-group-header">{header}</div> : null}
      <div className="td-ph-group">{children}</div>
      {footer ? <p className="td-ph-group-footer">{footer}</p> : null}
    </div>
  );
}

export function EmptyState({ icon, title, message }: { icon: IconName; title: string; message?: string }) {
  return (
    <div className="td-ph-empty">
      <Icon name={icon} />
      <span className={message ? 'td-ph-empty-title' : undefined}>{title}</span>
      {message ? <span>{message}</span> : null}
    </div>
  );
}

/** Demo HTML as `npm run sync-demo` writes it: allowed tags only, with no attribute, link target or image. */
export function DemoHtml({ html, className }: { html: string; className?: string }) {
  return <div className={className ? `td-ph-html ${className}` : 'td-ph-html'} dangerouslySetInnerHTML={{ __html: html }} />;
}
