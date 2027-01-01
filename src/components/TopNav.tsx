import type { MouseEvent } from 'react';
import { DISCORD_LINK, FEEDBACK_LINK, GDG_NTUST_URL, GITHUB_ORG_URL } from '@/lib/constants';
import { AppIcon } from '@/components/AppIcon';
import { GitHubIcon } from '@/components/GitHubIcon';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LocaleToggle } from '@/components/LocaleToggle';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';
import { addressIn, getPath, navigate } from '@/lib/router';

export function TopNav() {
  const { locale } = useLocale();
  const messages = tFor(locale).nav;
  const handleBrandClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (getPath() === '/') {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' });
    } else {
      navigate(addressIn(locale, '/'));
    }
  };

  return (
    <nav className="td-nav" aria-label={messages.ariaLabel}>
      <div className="td-nav-inner">
        <a href={addressIn(locale, '/')} className="td-nav-brand" onClick={handleBrandClick}>
          <AppIcon className="td-nav-brand-icon" width={28} height={28} />
          <span className="td-wordmark">TigerDuck</span>
        </a>
        <div className="td-nav-links">
          <a href={GDG_NTUST_URL} className="td-nav-link">
            {messages.gdg}
          </a>
          <a href={DISCORD_LINK} className="td-nav-link">
            {messages.discord}
          </a>
          <a href={FEEDBACK_LINK} className="td-nav-link">
            {messages.feedback}
          </a>
          <ThemeToggle />
          <LocaleToggle />
          <a href={GITHUB_ORG_URL} className="td-nav-button" aria-label={messages.github} title={messages.github}>
            <GitHubIcon size={18} />
          </a>
        </div>
      </div>
    </nav>
  );
}
