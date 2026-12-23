import { useSyncExternalStore } from 'react';
import { Link } from '@/components/Link';
import { AppleIcon, GooglePlayIcon } from '@/components/PlatformCTA';
import {
  APP_STORE_LINK,
  GOOGLE_PLAY_LINK,
  DISCORD_URL,
  GDG_NTUST_URL,
  GITHUB_ANDROID_REPO,
  GITHUB_IOS_REPO,
  LICENSE_URL,
  SUPPORT_FORM_URL,
  WIKI_URL,
} from '@/lib/constants';
import { onSweepLinkClick, prefetchLinkSweep, SUNSET, warmLinkSweep } from '@/lib/linkSweep';

/** The footer's store buttons play the kit's sweep, in Sunset, before the store opens (lib/linkSweep.ts). */
const sweepLink = {
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => onSweepLinkClick(event, SUNSET),
  onPointerEnter: prefetchLinkSweep,
  onPointerDown: prefetchLinkSweep,
  onFocus: prefetchLinkSweep,
  ref: warmLinkSweep,
};
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';
import { getPath, subscribe } from '@/lib/router';
import './footer.css';

/**
 * The site footer: a card of liquid glass in a polished metal rim, after the Framer "Liquid Glass
 * Footer". The brand and the store links sit on the left, three columns of links on the right,
 * and the copyright under a hairline. Each link is a glass pill that lights up under the pointer.
 */
export function Footer() {
  const { locale } = useLocale();
  const all = tFor(locale);
  const messages = all.footer;
  // The home page ends with the store buttons right above, so the footer leaves them out there.
  const path = useSyncExternalStore(subscribe, getPath, () => '/');
  const onHome = path === '/';

  return (
    <footer className="td-footer">
      <div className="td-footer-box">
        <div className="td-footer-card">
          <div className="td-footer-top">
            <div className="td-footer-brand">
              <a className="td-footer-logo" href="/#top">
                <img src="/logo.png" alt="" width={30} height={30} />
                <span>TigerDuck</span>
              </a>
              <p className="td-footer-tagline">{all.hero.tagline}</p>
              {onHome ? null : (
                <div className="td-footer-col td-footer-col--stores">
                  <h4>{messages.download}</h4>
                  <div className="td-footer-stores">
                    <a className="td-footer-store td-footer-store--dark" href={APP_STORE_LINK} {...sweepLink}>
                      <span className="td-footer-store-sheen" aria-hidden="true" />
                      <AppleIcon />
                      <span>{messages.links.iosApp}</span>
                    </a>
                    <a className="td-footer-store" href={GOOGLE_PLAY_LINK} {...sweepLink}>
                      <GooglePlayIcon />
                      <span>{messages.links.androidApp}</span>
                    </a>
                  </div>
                  {path === '/download' ? null : (
                    <Link to="/download" className="td-footer-more">
                      {all.download.others}
                    </Link>
                  )}
                </div>
              )}
            </div>
            <div className="td-footer-cols">
              <div className="td-footer-col">
                <h4>{messages.openSource}</h4>
                <ul>
                  <li>
                    <a href={GITHUB_IOS_REPO}>{messages.links.iosRepo}</a>
                  </li>
                  <li>
                    <a href={GITHUB_ANDROID_REPO}>{messages.links.androidRepo}</a>
                  </li>
                  <li>
                    <a href={LICENSE_URL}>{messages.links.license}</a>
                  </li>
                  <li>
                    <a href="/third-party-notices.txt">{messages.links.notices}</a>
                  </li>
                </ul>
              </div>
              <div className="td-footer-col">
                <h4>{messages.community}</h4>
                <ul>
                  <li>
                    <a href={DISCORD_URL}>{messages.links.discord}</a>
                  </li>
                  <li>
                    <a href={GDG_NTUST_URL}>{messages.links.gdg}</a>
                  </li>
                  <li>
                    <a href="/#tech">{messages.links.contributors}</a>
                  </li>
                </ul>
              </div>
              <div className="td-footer-col">
                <h4>{messages.support}</h4>
                <ul>
                  <li>
                    <a href={SUPPORT_FORM_URL}>{messages.links.feedbackForm}</a>
                  </li>
                  <li>
                    <a href={locale === 'en' ? `${WIKI_URL}/en/` : WIKI_URL}>{messages.links.help}</a>
                  </li>
                  <li>
                    <Link to="/tigersync">{messages.links.tigersync}</Link>
                  </li>
                  <li>
                    <Link to="/privacy-policy">{messages.links.privacy}</Link>
                  </li>
                  <li>
                    <Link to="/delete-account">{messages.links.deleteAccount}</Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <hr className="td-footer-divider" />
          <div className="td-footer-bottom">
            <span>{messages.copyright}</span>
            <span>{messages.org}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
