// Gives each page of the built site its own file, and writes what search engines and AI agents read:
//   dist/<page>.html   the shell with the page's own title, description and address, and its text
//   dist/<page>.md     the page as Markdown; both again in dist/en/ in English
//   dist/llms.txt      the list of those, and dist/sitemap.xml
// The text stands in #root, out of sight while scripts run, until React puts the page in its place.
// Run by `npm run build`, after `vite build`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SITE = 'https://tigerduck.app';

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** JSON inside a <script>. */
const json = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
/** `/` and `/en/` have their files at `index`. */
const fileOf = (path) => (path.endsWith('/') ? `${path}index` : path);

/** The built index.html as the file of one page. Throws when the shell no longer has what it replaces. */
export function shellFor(shell, { path, locale, canonical, languages, title, description, html }, structuredData) {
  let out = shell;
  const put = (pattern, text) => {
    if (out.match(new RegExp(pattern, 'g'))?.length !== 1) throw new Error(`index.html: not one match of ${pattern}`);
    out = out.replace(pattern, () => text);
  };
  const address = SITE + canonical;
  if (locale === 'en') {
    put(/<html lang="zh-Hant">/, '<html lang="en">');
    put(/<meta property="og:locale" content="zh_TW" \/>/, '<meta property="og:locale" content="en_US" />');
  }
  put(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`);
  for (const name of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
    put(new RegExp(`<meta ${name} content="[^"]*" />`), `<meta ${name} content="${escape(description)}" />`);
  }
  for (const name of ['property="og:title"', 'name="twitter:title"']) {
    put(new RegExp(`<meta ${name} content="[^"]*" />`), `<meta ${name} content="${escape(title)}" />`);
  }
  put(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${address}" />`);
  put(
    /<link rel="canonical" href="[^"]*" \/>/,
    [
      `<link rel="canonical" href="${address}" />`,
      `<link rel="alternate" hreflang="zh-Hant" href="${SITE}${languages.zh}" />`,
      `<link rel="alternate" hreflang="en" href="${SITE}${languages.en}" />`,
      `<link rel="alternate" hreflang="x-default" href="${SITE}${languages.zh}" />`,
      `<link rel="alternate" type="text/markdown" href="${SITE}${fileOf(canonical)}.md" />`,
      `<link rel="describedby" type="text/plain" href="${SITE}/llms.txt" />`,
      ...(path === '/' ? [`<script type="application/ld+json">${json(structuredData)}</script>`] : []),
      // A reader without scripts sees the text.
      `<script>document.documentElement.classList.add('td-js')</script><style>.td-js [data-static]{display:none}</style>`,
    ].join('\n    '),
  );
  const [card] = out.match(/(?<=<script id="discord:component-embed" type="application\/json">).*?(?=<\/script>)/) ?? [];
  const embed = JSON.parse(card);
  embed.component.components[0].content = `## ${title}\n${description}`;
  embed.component.components[2].components[0].url = address;
  put(/(?<=<script id="discord:component-embed" type="application\/json">).*?(?=<\/script>)/, json(embed));
  put(/<div id="root"><\/div>/, `<div id="root"><div data-static>${html}</div></div>`);
  return out;
}

export function sitemap(pages) {
  const urls = pages.filter((page) => !page.alias).map(({ path }) => `  <url><loc>${SITE}${path}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { build } = await import('vite');
  const built = join(ROOT, 'node_modules/.tmp/prerender');
  await build({
    root: ROOT,
    logLevel: 'warn',
    build: { ssr: 'src/prerender.tsx', outDir: built, emptyOutDir: true, copyPublicDir: false },
  });
  const { pages, llms, structuredData } = await import(pathToFileURL(join(built, 'prerender.js')));
  rmSync(built, { recursive: true });

  const write = (path, text) => {
    const file = join(ROOT, 'dist', path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  const shell = readFileSync(join(ROOT, 'dist/index.html'), 'utf8');
  for (const page of pages) {
    write(`${fileOf(page.path)}.html`, shellFor(shell, page, structuredData));
    if (page.alias) continue;
    write(`${fileOf(page.path)}.md`, page.markdown);
  }
  write('llms.txt', llms);
  write('sitemap.xml', sitemap(pages));
  console.log(`${pages.length} pages written for readers without scripts.`);
}
