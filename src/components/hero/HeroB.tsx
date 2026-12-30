import { useRef, useState } from 'react';
import { AppIcon } from '@/components/AppIcon';
import { Link } from '@/components/Link';
import { PlatformCTA } from '@/components/PlatformCTA';
import { trackEvent } from '@/lib/analytics';
import { Phone } from '@/components/phone/Phone';
import { Versions } from '@/components/Versions';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';

/** The phone's screens for the words of the text, ids of the simulator's fidelity/screens. */
const SCREENS = ['course-assignment', 'class-table', 'scores', 'mail', 'empty-classrooms', 'library'];

export function HeroB() {
  const { locale } = useLocale();
  const all = tFor(locale);
  const messages = all.hero;
  // None of them is Home; the word pressed again goes back there.
  const [screen, setScreen] = useState<string>();
  const heroRef = useRef<HTMLElement>(null);
  const show = (next: string | undefined) => {
    setScreen(next);
    // On a small phone the one on the page is under the text: a word must not seem to do nothing.
    const phone = heroRef.current?.querySelector('.td-phone-slot');
    const box = phone?.getBoundingClientRect();
    if (!phone || !box || window.innerHeight - box.top > box.height / 3) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    phone.scrollIntoView({ block: 'center', behavior: reduce ? 'instant' : 'smooth' });
  };

  return (
    <section ref={heroRef} className="td-hero" aria-labelledby="hero-heading">
      <div className="td-hero-grid">
        <div className="td-hero-copy">
          <AppIcon className="td-hero-duck" data-duck="home" width={104} height={104} draggable={false} />
          <h1 id="hero-heading" className="td-display">
            <span className="td-wordmark">TigerDuck</span>
          </h1>
          <p className="td-lede td-hero-tagline">{messages.tagline}</p>
          <p className="td-hero-text">
            <span>
              {/* With the mark after it, which must not begin a line. */}
              {messages.desc1.split(/(\[[^\]]+\][、,]?)/).map((part, i) => {
                if (i % 2 === 0) return part;
                const its = SCREENS[(i - 1) / 2];
                const [, word, mark] = part.split(/[[\]]/);
                return (
                  <span key={word} className="td-hero-word">
                    <button
                      type="button"
                      aria-pressed={screen === its}
                      aria-label={`${word}${messages.wordAction}`}
                      onClick={() => show(screen === its ? undefined : its)}
                    >
                      {word}
                    </button>
                    {mark}
                  </span>
                );
              })}
            </span>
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

        <Phone screen={screen} label={messages.phoneAriaLabel} hint />
      </div>
    </section>
  );
}
