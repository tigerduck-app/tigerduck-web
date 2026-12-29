import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { isEmbedded } from '@/lib/embed';
import { getPath, navigate } from '@/lib/router';

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
  replace?: boolean;
  /** Another view of the page on screen: the scroll stays (see `navigate`). */
  inPlace?: boolean;
};

/** In an app's web view the next page is shown as this one: same theme, language and colours. */
function inEmbed(to: string): string {
  if (!isEmbedded()) return to;
  const [path, hash] = to.split('#');
  return path + window.location.search + (hash ? `#${hash}` : '');
}

export function Link({ to: page, replace, inPlace, onClick, children, ...rest }: Props) {
  const to = inEmbed(page);
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target && rest.target !== '_self') return;
    // A place on this very page: the browser takes the focus along with the scroll.
    if (to.includes('#') && to.split(/[?#]/)[0] === getPath()) return;
    e.preventDefault();
    navigate(to, { replace, inPlace });
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
