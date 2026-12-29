import { useEffect, useRef } from 'react';
import { TopNav } from '@/components/TopNav';
import { Footer } from '@/components/Footer';
import { HomePage } from '@/pages/HomePage';
import { PrivacyPolicy } from '@/pages/PrivacyPolicy';
import { DeleteAccount } from '@/pages/DeleteAccount';
import { TigerSync } from '@/pages/TigerSync';
import { DownloadPage } from '@/pages/DownloadPage';
import { ContributorsPage } from '@/pages/ContributorsPage';
import { useRoute } from '@/hooks/useRoute';
import { useLocale } from '@/hooks/useLocale';
import { useTheme } from '@/hooks/useTheme';
import { useEmbed } from '@/hooks/useEmbed';
import { useEmbedSurface } from '@/hooks/useEmbedSurface';
import { EXTERNAL_REDIRECTS } from '@/lib/constants';
import { tFor } from '@/lib/messages';
import { trackPageView } from '@/lib/analytics';

export default function App() {
  const path = useRoute();
  const { locale } = useLocale();
  const embedded = useEmbed();
  // Keeps `data-theme` applied even in embed mode, where the nav — and with it
  // the theme toggle that normally owns this — is not rendered.
  useTheme();
  useEmbedSurface();

  useEffect(() => {
    if (EXTERNAL_REDIRECTS[path]) return;
    trackPageView(path);
  }, [path]);

  useEffect(() => {
    const messages = tFor(locale);
    document.documentElement.lang = messages.htmlLang;
  }, [locale]);

  useEffect(() => {
    const target = EXTERNAL_REDIRECTS[path];
    if (target) window.location.replace(target);
  }, [path]);

  // Every platform's privacy policy is one page: it stays as the reader goes from one to another.
  const isPolicy = path === '/privacy-policy' || path.startsWith('/privacy-policy/');
  const pageKey = isPolicy ? '/privacy-policy' : path;
  const page = () => {
    if (isPolicy) return <PrivacyPolicy path={path} />;
    if (path === '/contributors') return <ContributorsPage />;
    if (path === '/delete-account') return <DeleteAccount />;
    // Older app versions link the TigerSync page by its former address.
    if (path === '/tigersync' || path === '/learn-more-about-backend') return <TigerSync />;
    if (path === '/download' || path.startsWith('/download/')) return <DownloadPage />;
    return <HomePage />;
  };

  // The link that opened the page is gone with the last one: a screen reader goes on from the page.
  const main = useRef<HTMLElement>(null);
  const shownKey = useRef(pageKey);
  useEffect(() => {
    if (shownKey.current === pageKey) return;
    shownKey.current = pageKey;
    main.current?.focus({ preventScroll: true });
  }, [pageKey]);

  if (EXTERNAL_REDIRECTS[path]) return null;

  // `?embed=1`: the app's WebView draws its own chrome, so the site nav,
  // footer and their theme/locale toggles are left out entirely.
  return (
    <div className={embedded ? 'td-page td-page--embed' : 'td-page'}>
      {embedded ? null : <TopNav />}
      <main ref={main} tabIndex={-1} className="td-page-main" key={pageKey}>
        {page()}
      </main>
      {embedded ? null : <Footer />}
    </div>
  );
}
