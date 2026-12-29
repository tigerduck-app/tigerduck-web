import { Link } from '@/components/Link';
import { PlatformCTA } from '@/components/PlatformCTA';
import { trackEvent } from '@/lib/analytics';
import { Phone } from '@/components/phone/Phone';
import { Versions } from '@/components/Versions';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';

export function HeroB() {
  const { locale } = useLocale();
  const all = tFor(locale);
  const messages = all.hero;

  return (
    <section className="td-hero" aria-labelledby="hero-heading">
      <div className="td-hero-grid">
        <div className="td-hero-copy">
          <h1 id="hero-heading" className="td-display">
            TigerDuck
          </h1>
          <p className="td-lede td-hero-tagline">{messages.tagline}</p>
          <p className="td-hero-text">
            <span>{messages.desc1}</span>
            <span>{messages.desc2}</span>
          </p>
          <div className="td-cta-row">
            <PlatformCTA placement="hero" />
          </div>
          <Link
            to="/download"
            className="td-hero-more"
            onClick={() => trackEvent('cta_click', { store: 'download_page', placement: 'hero' })}
          >
            {all.download.others}
          </Link>
          <Versions />
        </div>

        <Phone label={messages.phoneAriaLabel} hint />
      </div>
    </section>
  );
}
