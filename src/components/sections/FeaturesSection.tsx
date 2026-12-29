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

  const go = (n: number) => setIdx((n + total) % total);

  // The names scroll sideways where they do not fit; the chosen one is brought to the middle.
  const namesRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const names = namesRef.current;
    const name = names?.children[idx] as HTMLElement | undefined;
    if (!names || !name) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    names.scrollTo({
      left: name.offsetLeft - (names.clientWidth - name.offsetWidth) / 2,
      behavior: reduce ? 'instant' : 'smooth',
    });
  }, [idx, locale]);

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
        <div className="td-section-head">
          <h2 id="features-heading" className="td-h2">
            {messages.title}
          </h2>
          <p className="td-lede">{messages.lede}</p>
        </div>

        <div className="td-features">
          <div ref={namesRef} className="td-feature-names" role="group" aria-label={messages.title}>
            {features.map((item, i) => (
              <button key={i} type="button" aria-pressed={i === idx} onClick={() => setIdx(i)}>
                {item.tc}
              </button>
            ))}
          </div>

          <div className="td-feature-copy" aria-live="polite">
            {features.map((item, i) => (
              <div key={i} className={i === idx ? 'td-feature--on' : undefined}>
                <h3>{item.tc}</h3>
                <p>{item.tagline}</p>
                <ul>
                  {item.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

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
            <Phone screen={SCREENS[idx]} label={features[idx].alt} />
          </div>
        </div>
      </div>
    </section>
  );
}
