import { useRef, useState } from 'react';
import checkIcon from '@tabler/icons/outline/check.svg?raw';
import copyIcon from '@tabler/icons/outline/copy.svg?raw';
import markdownIcon from '@tabler/icons/outline/markdown.svg?raw';
import { useLocale } from '@/hooks/useLocale';
import { isEmbedded } from '@/lib/embed';
import { markdownPath, readMarkdown } from '@/lib/markdown';
import { tFor } from '@/lib/messages';

const Icon = ({ svg }: { svg: string }) => <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;

const read = async (address: string) => new Blob([await readMarkdown(address)], { type: 'text/plain' });

/** Copies a document as Markdown, in the language shown, and links to it. Not in the apps' web views. */
export function CopyPage({ path }: { path: string }) {
  const { locale } = useLocale();
  const t = tFor(locale).doc;
  const address = markdownPath(path, locale);
  const [copied, setCopied] = useState(false);
  const busy = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  if (isEmbedded()) return null;

  async function copy() {
    // Once at a time: in Safari a second copy makes the first one fail.
    if (busy.current) return;
    busy.current = true;
    try {
      // Safari copies only what the click itself asks for, so the text is a promise in it.
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': read(address) })]);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        busy.current = false;
      }, 2000);
    } catch {
      // No access to the clipboard: the text itself, to copy by hand, unless the reader has gone on since.
      busy.current = false;
      if (button.current) window.location.assign(address);
    }
  }

  return (
    <span className="td-doc-copy">
      <button ref={button} type="button" onClick={copy} title={t.copyTitle}>
        <Icon svg={copied ? checkIcon : copyIcon} />
        <span>{copied ? t.copied : t.copy}</span>
      </button>
      <span role="status">{copied ? t.copied : null}</span>
      <a href={address} title={t.markdown} aria-label={t.markdown}>
        <Icon svg={markdownIcon} />
      </a>
    </span>
  );
}
