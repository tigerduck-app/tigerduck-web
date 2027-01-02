/**
 * The pages as Markdown, for AI agents: `/terms.md` for `/terms`, written from the same data the pages show
 * (src/prerender.tsx). The button of a document copies it (components/CopyPage.tsx).
 */
import type { Doc, DocBlock } from './doc.ts';
import type { Locale } from './locale.ts';

export const SITE = 'https://tigerduck.app';

/** Where the Markdown of a page is. */
export const markdownPath = (path: string, locale: Locale) => `${locale === 'en' ? '/en' : ''}${path === '/' ? '/index' : path}.md`;

const WORDS = {
  zh: { page: '網頁：', index: '所有頁面的索引：', updated: '最後更新：', colon: '：', detail: (text: string) => `（${text}）` },
  en: { page: 'Web page: ', index: 'Index of all pages: ', updated: 'Last updated: ', colon: ': ', detail: (text: string) => ` (${text})` },
};

/** With full addresses: `address` is the page a `#section` of the text is on. A name such as `_ga_*` is code, or it would be emphasis. */
const written = (text: string, address: string) =>
  text.replace(/(?<![\w/`])_\w+\*?/g, '`$&`').replace(/\]\(([/#][^)]*)\)/g, (_, to: string) => `](${to.startsWith('#') ? address : SITE}${to})`);

function block(b: DocBlock, locale: Locale): string {
  const { colon, detail } = WORDS[locale];
  if ('p' in b) return b.p;
  if ('h' in b) return `### ${b.h}`;
  if ('ul' in b) return b.ul.map((item) => `- ${item}`).join('\n');
  if ('ol' in b) return b.ol.map((item, i) => `${i + 1}. ${item}`).join('\n');
  if ('flow' in b) return `${b.label}${colon}${b.flow.join(' → ')}`;
  if ('action' in b) return `[${b.action}](${b.to})`;
  const row = (...cells: string[]) => `| ${cells.map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`;
  return [
    row(...b.head),
    row('---', '---'),
    ...b.rows.map(({ what, detail: more, value }) => row(what + (more ? detail(more) : ''), value)),
  ].join('\n');
}

/** What every page begins with: its title, what it is about, and where it is. */
export function opening(title: string, about: string, path: string, locale: Locale, facts: string[] = []): string {
  const words = WORDS[locale];
  const list = [`${words.page}${SITE}${path}`, ...facts, `${words.index}${SITE}/llms.txt`];
  return `# ${title}\n\n> ${about}\n\n${list.map((fact) => `- ${fact}`).join('\n')}\n`;
}

/** A document page; `updatedLabel` and `appliesTo` as components/DocPage.tsx has them. */
export function docMarkdown(
  doc: Omit<Doc, 'documentTitle'> & { updatedLabel?: string; appliesTo?: string },
  path: string,
  locale: Locale,
): string {
  const words = WORDS[locale];
  const updated = (doc.updatedLabel ? doc.updatedLabel + words.colon : words.updated) + doc.updated;
  const sections = doc.sections.map((s) =>
    [`## ${s.title} {#${s.id}}`, ...s.blocks.map((b) => written(block(b, locale), SITE + path))].join('\n\n'),
  );
  const facts = [...(doc.appliesTo ? [doc.appliesTo] : []), updated];
  return `${[opening(doc.title, doc.lede, path, locale, facts), ...sections].join('\n\n').replace(/\n{3,}/g, '\n\n')}\n`;
}

/** The Markdown at an address of this site. */
export async function readMarkdown(address: string): Promise<string> {
  const answer = await fetch(address);
  const text = await answer.text();
  // Where there is no file the site answers with its home page, and public/_headers calls that Markdown too.
  if (!answer.ok || /^<!doctype/i.test(text)) throw new Error(`No Markdown at ${address}`);
  return text;
}
