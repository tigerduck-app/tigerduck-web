import { AppIcon } from '@/components/AppIcon';
import { GitHubIcon } from '@/components/GitHubIcon';
import { Link } from '@/components/Link';
import { PlatformCTA } from '@/components/PlatformCTA';
import { trackEvent } from '@/lib/analytics';
import { GITHUB_ORG_URL } from '@/lib/constants';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';
import { MONO, onSweepLinkClick, prefetchLinkSweep, warmLinkSweep } from '@/lib/linkSweep';

export function CTASection() {
  const { locale } = useLocale();
  const all = tFor(locale);
  const messages = all.cta;

  return (
    <section className="td-section" aria-labelledby="cta-heading">
      <div className="td-container td-cta">
        <AppIcon className="td-cta-logo" data-duck="dock" width={88} height={88} draggable={false} />
        <h2 id="cta-heading" className="td-h2">
          {messages.title}
        </h2>
        <div className="td-cta-act">
          <div className="td-cta-row">
            <PlatformCTA placement="final_cta" />
            {/* GitHub plays the sweep too, in Mono (the stores beside it in Sunset). */}
            <a
              href={GITHUB_ORG_URL}
              className="td-btn td-btn--ghost"
              ref={warmLinkSweep}
              onClick={(event) => onSweepLinkClick(event, MONO)}
              onPointerEnter={prefetchLinkSweep}
              onPointerDown={prefetchLinkSweep}
              onFocus={prefetchLinkSweep}
            >
              <GitHubIcon />
              <span>GitHub</span>
            </a>
          </div>
          <Link
            to="/download"
            className="td-hero-more"
            onClick={() => trackEvent('cta_click', { store: 'download_page', placement: 'final_cta' })}
          >
            {all.download.others}
          </Link>
        </div>
      </div>
    </section>
  );
}
