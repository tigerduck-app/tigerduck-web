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
    <section className="td-section td-cta-band" aria-labelledby="cta-heading">
      <div className="td-container" style={{ textAlign: 'center' }}>
        <img
          src="/logo.png"
          alt="TigerDuck logo"
          className="td-cta-logo"
          width={96}
          height={96}
        />
        <h2 id="cta-heading" className="td-h2" style={{ fontSize: 'clamp(32px, 5vw, 56px)' }}>
          {messages.title}
        </h2>
        <p className="td-lede" style={{ margin: '12px auto 32px', maxWidth: '40ch' }}>
          {messages.lede}
        </p>
        <div className="td-cta-row" style={{ justifyContent: 'center' }}>
          <PlatformCTA placement="final_cta" />
          {/* GitHub plays the sweep too, in Mono (the stores beside it in Sunset). */}
          <a
            href={GITHUB_ORG_URL}
            className="td-btn td-btn--ghost td-btn--lg td-cta-github"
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
          className="td-hero-more td-cta-more"
          onClick={() => trackEvent('cta_click', { store: 'download_page', placement: 'final_cta' })}
        >
          {all.download.others}
        </Link>
      </div>
    </section>
  );
}
