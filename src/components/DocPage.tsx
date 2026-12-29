import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@/components/Link';
import { useLocale } from '@/hooks/useLocale';
import type { Doc, DocBlock } from '@/lib/doc';
import { tFor } from '@/lib/messages';
import './doc.css';

/** `**bold**` and `[label](address)` of the documents' text (lib/doc.ts). */
function rich(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return part;
    return link[2].startsWith('/') ? (
      <Link key={i} to={link[2]}>
        {link[1]}
      </Link>
    ) : (
      <a key={i} href={link[2]}>
        {link[1]}
      </a>
    );
  });
}

function Block({ block }: { block: DocBlock }) {
  if ('p' in block) return <p>{rich(block.p)}</p>;
  if ('h' in block) return <h3>{block.h}</h3>;
  if ('action' in block) {
    return (
      <a className="td-btn td-btn--primary td-doc-action" href={block.to}>
        {block.action}
      </a>
    );
  }
  if ('flow' in block) {
    return (
      <ol className="td-doc-flow" aria-label={block.label}>
        {block.flow.map((stop) => (
          <li key={stop}>{stop}</li>
        ))}
      </ol>
    );
  }
  if ('rows' in block) {
    return (
      <table className={block.wide ? 'td-doc-table--wide' : undefined}>
        <thead>
          <tr>
            <th scope="col">{block.head[0]}</th>
            <th scope="col">{block.head[1]}</th>
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row.what}>
              <th scope="row">
                {row.what}
                {row.detail ? <span>{row.detail}</span> : null}
              </th>
              <td>{rich(row.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  const List = 'ol' in block ? 'ol' : 'ul';
  return (
    <List>
      {('ol' in block ? block.ol : block.ul).map((item) => (
        <li key={item}>{rich(item)}</li>
      ))}
    </List>
  );
}

/** The titles that have come to where a link to them brings them, or past it. */
export function titlesReached(titles: HTMLElement[]): HTMLElement[] {
  const line = titles.length ? parseFloat(getComputedStyle(titles[0]).scrollMarginTop) + 8 : 0;
  return titles.filter((h) => h.getBoundingClientRect().top <= line);
}

/** The id of the section being read, the last one of those. */
function useCurrentSection(ids: string): string {
  const [current, setCurrent] = useState('');
  useEffect(() => {
    const titles = ids.split(' ').flatMap((id) => document.getElementById(id) ?? []);
    let frame = 0;
    const read = () => {
      frame = 0;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const reached = atEnd ? titles : titlesReached(titles);
      setCurrent((reached.at(-1) ?? titles[0])?.id ?? '');
    };
    const queue = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [ids]);
  return current;
}

type Props = Doc & {
  updated: string;
  updatedLabel?: string;
  appliesTo?: string;
  /** Stays under the site's bar while the page scrolls. */
  bar?: ReactNode;
  /** The document was exchanged for another one like it: what differs fades in. */
  changing?: boolean;
};

/**
 * A page to read: its title, a line under it, and its sections, in one column in the middle of the
 * window. Their list is in the margin to its right, or folded above them where that is too narrow.
 * Nothing in it waits for the scroll.
 */
export function DocPage({ documentTitle, title, lede, sections, updated, updatedLabel, appliesTo, bar, changing }: Props) {
  const { locale } = useLocale();
  const t = tFor(locale).doc;
  useEffect(() => {
    document.title = documentTitle;
  }, [documentTitle]);

  const current = useCurrentSection(sections.map((s) => s.id).join(' '));
  const contents = useRef<HTMLElement>(null);
  useEffect(() => {
    // Not scrollIntoView, which would scroll the page too.
    const list = contents.current;
    const link = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !link) return;
    const top = link.offsetTop - list.clientHeight / 2;
    list.scrollTo({ top, behavior: 'instant' });
  }, [current]);

  const links = sections.map((s) => (
    <li key={s.id}>
      <a href={`#${s.id}`} aria-current={s.id === current ? 'true' : undefined}>
        {s.title}
      </a>
    </li>
  ));

  return (
    <article className={bar ? 'td-doc td-doc--bar' : 'td-doc'}>
      <nav ref={contents} className="td-doc-contents" aria-label={t.contents}>
        <ol>{links}</ol>
      </nav>
      <div className="td-doc-main">
        <header className="td-doc-head">
          <h1 className="td-display">{title}</h1>
          <p className="td-lede">{lede}</p>
        </header>
        {bar ? <div className="td-doc-bar">{bar}</div> : null}
        <p className="td-doc-date">
          {appliesTo ? <span>{appliesTo}</span> : null}
          <span>
            {updatedLabel ?? t.updated} <time dateTime={updated}>{updated}</time>
          </span>
        </p>
        {sections.length > 8 ? (
          <details className="td-doc-fold">
            <summary>{t.contents}</summary>
            <ol>{links}</ol>
          </details>
        ) : null}
        <div className={changing ? 'td-doc-body td-doc-body--changing' : 'td-doc-body'}>
          {sections.map((s) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id}>{s.title}</h2>
              {s.blocks.map((block) => (
                // Keyed by its words, so what two platforms share stays in place on a switch.
                <Block key={JSON.stringify(block)} block={block} />
              ))}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
