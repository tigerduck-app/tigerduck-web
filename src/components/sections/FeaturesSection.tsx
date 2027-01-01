import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import pauseIcon from '@phosphor-icons/core/assets/bold/pause-bold.svg?raw';
import playIcon from '@phosphor-icons/core/assets/bold/play-bold.svg?raw';
import { Phone } from '@/components/phone/Phone';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';
import { trackEvent } from '@/lib/analytics';

/** The screen of the phone for each feature, an id of the simulator's fidelity/screens. */
const SCREENS = [
  'home-all',
  'class-table',
  'course-full',
  'mail',
  'library',
  'scores',
  'course-evaluation',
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

  // They take turns until the visitor uses the phone or stops them; the chosen name fills up on the
  // way to the next (site.css), and its animation is the only clock.
  const [playing, setPlaying] = useState(
    () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [inView, setInView] = useState(false);
  const phoneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const phone = phoneRef.current!;
    const observer = new IntersectionObserver((entries) => setInView(entries[entries.length - 1].isIntersecting), {
      threshold: 0.4,
    });
    observer.observe(phone);
    // What happens in the phone stays in its own document, which tells of its first use.
    const stop = () => setPlaying(false);
    phone.addEventListener('touched', stop, { capture: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onReduce = () => reduce.matches && stop();
    reduce.addEventListener('change', onReduce);
    return () => {
      observer.disconnect();
      reduce.removeEventListener('change', onReduce);
      phone.removeEventListener('touched', stop, { capture: true });
    };
  }, []);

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

        <div className={`td-features${playing ? ' td-features--playing' : ''}${inView && tug === null ? '' : ' td-features--held'}`}>
          <button
            type="button"
            className="td-feature-play"
            aria-label={playing ? messages.pause : messages.resume}
            onClick={() => setPlaying(!playing)}
            dangerouslySetInnerHTML={{ __html: playing ? pauseIcon : playIcon }}
          />

          <div
            ref={namesRef}
            className="td-feature-names"
            role="group"
            aria-label={messages.title}
            onAnimationEnd={(e) => e.animationName === 'tdFeatureFill' && go(idx + 1)}
          >
            {features.map((item, i) => (
              <button key={i} type="button" aria-pressed={i === idx} onClick={() => setIdx(i)}>
                {item.tc}
                <span className="td-feature-fill" aria-hidden="true">
                  {item.tc}
                </span>
              </button>
            ))}
          </div>

          <div className="td-feature-copy" aria-live={playing ? 'off' : 'polite'}>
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
            ref={phoneRef}
            className="td-feature-phone"
            style={tug === null ? undefined : { transform: `translateX(${tug}px)`, transition: 'none' }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            // The click that ends a swipe opens nothing.
            onClickCapture={(e) => (swiped.current ? e.stopPropagation() : setPlaying(false))}
          >
            <Phone screen={SCREENS[idx]} label={features[idx].alt} />
          </div>
        </div>
      </div>
    </section>
  );
}
