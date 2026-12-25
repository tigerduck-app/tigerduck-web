import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Phone } from '@/components/phone/Phone';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';
import { trackEvent } from '@/lib/analytics';

/** The screen of the phone for each feature, an id of the simulator's fidelity/screens. */
const SCREENS = [
  'course-assignment',
  'class-table',
  'calendar',
  'course-announcements',
  'library',
  'scores',
  'mail',
  'empty-classrooms',
  'clubs',
];

const SWIPE_THRESHOLD_PX = 48;
const LOCK_THRESHOLD_PX = 6;
/** How far the phone goes along with a finger that turns the page. */
const TUG = 0.35;

export function FeaturesSection() {
  const { locale } = useLocale();
  const messages = tFor(locale).features;
  const features = messages.items;
  const total = features.length;
  const [idx, setIdx] = useState(0);
  const f = features[idx % total];

  const go = (n: number) => setIdx((n + total) % total);

  // On a narrow screen the phone is a picture until it is opened: a swipe across it turns the page.
  const [tug, setTug] = useState<number | null>(null);
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    swiped.current = false;
    if (swipe.current || !(e.target as Element).closest('.td-phone-open')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (swipe.current?.id !== e.pointerId) return;
    const dx = e.clientX - swipe.current.x;
    const dy = e.clientY - swipe.current.y;
    if (tug === null) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < LOCK_THRESHOLD_PX) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        swipe.current = null;
        return;
      }
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setTug(dx * TUG);
  };
  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (swipe.current?.id !== e.pointerId) return;
    const dx = e.clientX - swipe.current.x;
    swipe.current = null;
    setTug(null);
    if (tug !== null && e.type === 'pointerup' && Math.abs(dx) > SWIPE_THRESHOLD_PX) go(idx + (dx < 0 ? 1 : -1));
  };

  const sectionRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          trackEvent('view_section', { section_name: 'features' });
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="features"
      ref={sectionRef}
      className="td-section"
      aria-labelledby="features-heading"
    >
      <div className="td-container">
        <div style={{ maxWidth: 720, marginBottom: 56 }}>
          <h2 id="features-heading" className="td-h2">
            {messages.title}
          </h2>
          <p className="td-lede">{messages.lede}</p>
        </div>

        <div className="td-section-features-carousel">
          <div className="td-feature-copy-col">
            <div className="td-feature-copy" key={idx}>
              <h3
                style={{
                  fontSize: 'clamp(28px, 3.4vw, 40px)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  margin: '12px 0 0',
                  color: 'var(--td-text)',
                }}
              >
                {f.tc}
              </h3>
              <p
                style={{
                  fontSize: 18,
                  lineHeight: 1.55,
                  color: 'var(--td-text-secondary)',
                  margin: '12px 0 0',
                  maxWidth: '40ch',
                }}
              >
                {f.tagline}
              </p>
              <ul className="td-fcard-bullets" style={{ marginTop: 16 }}>
                {f.bullets.map((b, j) => (
                  <li key={j} style={{ fontSize: 15, color: 'var(--td-text)' }}>
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="td-feature-pager">
              <button
                onClick={() => go(idx - 1)}
                aria-label={messages.prevAriaLabel}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  border: '1px solid var(--td-border-hairline)',
                  background: 'var(--td-bg-card)',
                  color: 'var(--td-text)',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
              <div style={{ display: 'flex', gap: 6 }}>
                {features.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIdx(i)}
                    aria-label={messages.goToAriaLabel(i + 1)}
                    aria-current={i === idx ? 'true' : undefined}
                    style={{
                      width: i === idx ? 24 : 8,
                      height: 8,
                      borderRadius: 980,
                      background: i === idx ? 'var(--td-text)' : 'var(--td-border-soft)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'width .25s ease, background .15s',
                    }}
                  />
                ))}
              </div>
              <button
                onClick={() => go(idx + 1)}
                aria-label={messages.nextAriaLabel}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  border: '1px solid var(--td-border-hairline)',
                  background: 'var(--td-bg-card)',
                  color: 'var(--td-text)',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>

          <div className="td-feature-visual">
            <div
              className="td-feature-phone"
              style={tug === null ? undefined : { transform: `translateX(${tug}px)`, transition: 'none' }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerEnd}
              onPointerCancel={onPointerEnd}
              // The click that ends a swipe opens nothing.
              onClickCapture={(e) => swiped.current && e.stopPropagation()}
            >
              <Phone screen={SCREENS[idx % total]} label={f.alt} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
