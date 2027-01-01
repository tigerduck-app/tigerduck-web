import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { DocPage, titlesReached } from '@/components/DocPage';
import { Link } from '@/components/Link';
import { useLocale } from '@/hooks/useLocale';
import { detectPlatform } from '@/lib/detectPlatform';
import { tFor } from '@/lib/messages';
import { enPolicy } from '@/lib/privacy/en';
import { POLICY_PLATFORMS, POLICY_UPDATED, policyPlatform } from '@/lib/privacy/platforms';
import { zhPolicy } from '@/lib/privacy/zh';

/** Where the title of the section being read is, and those of the ones before it, the nearest first. */
function titlesUpFromHere(): { id: string; top: number }[] {
  const titles = [...document.querySelectorAll<HTMLElement>('.td-doc-body h2')];
  return titlesReached(titles)
    .map((h) => ({ id: h.id, top: h.getBoundingClientRect().top }))
    .reverse();
}

export function PrivacyPolicy({ path }: { path: string }) {
  const { locale } = useLocale();
  const t = tFor(locale).privacy;
  const [device] = useState(detectPlatform);
  const platform = policyPlatform(path, device);

  // Another platform's policy is longer or shorter above the reader: their section stays where it is.
  const reading = useRef<ReturnType<typeof titlesUpFromHere>>([]);
  const [switched, setSwitched] = useState(false);
  useLayoutEffect(() => {
    for (const { id, top } of reading.current) {
      const now = document.getElementById(id)?.getBoundingClientRect().top;
      if (now === undefined) continue;
      window.scrollBy({ top: now - top, behavior: 'instant' });
      break;
    }
    reading.current = [];
  }, [platform]);

  return (
    <DocPage
      path={`/privacy-policy/${platform}`}
      documentTitle={t.documentTitle}
      title={t.title}
      lede={t.lede}
      updated={POLICY_UPDATED}
      updatedLabel={t.effective}
      appliesTo={t.products[platform]}
      sections={(locale === 'zh' ? zhPolicy : enPolicy)(platform)}
      changing={switched}
      bar={
        <nav
          className="td-platforms"
          aria-label={t.platformsLabel}
          style={{ '--n': POLICY_PLATFORMS.length, '--i': POLICY_PLATFORMS.indexOf(platform) } as CSSProperties}
        >
          {POLICY_PLATFORMS.map((p) => (
            <Link
              key={p}
              to={`/privacy-policy/${p}`}
              inPlace
              aria-current={p === platform ? 'page' : undefined}
              onClick={() => {
                reading.current = titlesUpFromHere();
                setSwitched(true);
              }}
            >
              {t.platforms[p]}
            </Link>
          ))}
        </nav>
      }
    />
  );
}
