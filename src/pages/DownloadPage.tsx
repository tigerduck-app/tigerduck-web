import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { AppIcon } from '@/components/AppIcon';
import { VERSIONS } from '@/components/Versions';
import { useLocale } from '@/hooks/useLocale';
import { detectPlatform, type Platform } from '@/lib/detectPlatform';
import { tFor, type DownloadChannel } from '@/lib/messages';
import { trackEvent } from '@/lib/analytics';
import { AppleIcon, GooglePlayIcon } from '@/components/PlatformCTA';
import { MONO, onSweepLinkClick, prefetchLinkSweep, SUNSET, warmLinkSweep, type SweepColors } from '@/lib/linkSweep';

const ICONS: Partial<Record<DownloadChannel, () => ReactNode>> = {
  apple: AppleIcon,
  android: GooglePlayIcon,
};

/** The first two become the store buttons, the rest the smaller links below them. */
function channelOrder(platform: Platform): DownloadChannel[] {
  return platform === 'android'
    ? ['android', 'apple', 'fdroid', 'testflight']
    : ['apple', 'android', 'testflight', 'fdroid'];
}

/** Its parts come in one after another (`--i` is each one's place; site.css, `.td-download-in`). */
const step = (i: number) => ({ '--i': i }) as CSSProperties;

/**
 * `/download` — every way to install the app, the best one for this device first. Each entry
 * links to `/download/<channel>`, which `public/_redirects` answers with a 302 to the store. A
 * press plays the kit's sweep out of it before it opens (lib/linkSweep.ts): the stores in the
 * Sunset colours, TestFlight and F-Droid in Mono.
 */
export function DownloadPage() {
  const { locale } = useLocale();
  const all = tFor(locale);
  const messages = all.download;
  const [platform] = useState<Platform>(detectPlatform);

  useEffect(() => {
    document.title = messages.documentTitle;
  }, [messages.documentTitle]);

  const firstStore = useRef<HTMLAnchorElement>(null);
  useEffect(() => warmLinkSweep(firstStore.current), []);

  const link = (channel: DownloadChannel, colors: SweepColors) => ({
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      trackEvent('cta_click', { store: channel, placement: 'download_page', detected_platform: platform });
      onSweepLinkClick(event, colors);
    },
    onPointerEnter: prefetchLinkSweep,
    onPointerDown: prefetchLinkSweep,
    onFocus: prefetchLinkSweep,
  });
  const order = channelOrder(platform);
  const stores = order.slice(0, 2);
  const others = order.slice(2);

  return (
    <section className="td-download td-download-in" aria-labelledby="download-heading">
      <AppIcon className="td-download-icon" width={112} height={112} style={step(0)} />
      <h1 id="download-heading" className="td-display" style={step(1)}>
        {messages.title.replace('TigerDuck', '')}
        <span className="td-wordmark">TigerDuck</span>
      </h1>
      <p className="td-lede td-download-lede" style={step(2)}>
        {all.hero.tagline}
      </p>

      <div className="td-download-stores" style={step(3)}>
        {stores.map((channel, i) => {
          const Icon = ICONS[channel];
          return (
            <div key={channel} className="td-download-store">
              <a
                ref={i === 0 ? firstStore : undefined}
                href={`/download/${channel}`}
                className={`td-btn ${i === 0 ? 'td-btn--primary' : 'td-btn--ghost'}`}
                {...link(channel, SUNSET)}
              >
                {Icon ? <Icon /> : null}
                <span>{messages.channels[channel].name}</span>
              </a>
              <span className="td-download-note">
                {messages.channels[channel].note}
                <span>{VERSIONS[channel]}</span>
              </span>
            </div>
          );
        })}
      </div>

      <nav className="td-download-others" aria-label={messages.others} style={step(4)}>
        <h2>{messages.others}</h2>
        <ul>
          {others.map((channel) => (
            <li key={channel}>
              <a href={`/download/${channel}`} {...link(channel, MONO)}>
                <span className="td-download-other-name">{messages.channels[channel].name}</span>
                <span className="td-download-note">
                  {messages.channels[channel].note}
                  <span>{VERSIONS[channel]}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
