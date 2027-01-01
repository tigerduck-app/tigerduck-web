import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { docMarkdown, markdownPath } from '../src/lib/markdown.ts';
import { terms } from '../src/lib/terms.ts';
import { tigerSync } from '../src/lib/tigerSync.ts';
import { shellFor, sitemap } from './prerender.mjs';

const shell = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const languages = { zh: '/terms', en: '/en/terms' };
const page = { path: '/terms', locale: 'zh', canonical: '/terms', languages, title: 'A "title" & <b>', description: '$& says', html: '<h1>$1</h1>' };

test('a page has its own title, description, address and card, and its text in the root', () => {
  const html = shellFor(shell, page, {});
  assert.match(html, /<title>A &quot;title&quot; &amp; &lt;b&gt;<\/title>/);
  assert.equal(html.split('content="$&amp; says"').length - 1, 3);
  assert.match(html, /<link rel="canonical" href="https:\/\/tigerduck\.app\/terms" \/>/);
  assert.match(html, /<meta property="og:url" content="https:\/\/tigerduck\.app\/terms" \/>/);
  assert.match(html, /<link rel="alternate" type="text\/markdown" href="https:\/\/tigerduck\.app\/terms\.md" \/>/);
  assert.ok(html.includes('<div id="root"><div data-static><h1>$1</h1></div></div>'));
  const card = JSON.parse(/<script id="discord:component-embed"[^>]*>(.*?)<\/script>/.exec(html)[1]).component.components;
  assert.equal(card[0].content, '## A "title" & <b>\n$& says');
  assert.equal(card[2].components[0].url, 'https://tigerduck.app/terms');
  assert.ok(!html.includes('application/ld+json'), 'only the home page names the site');
});

test('an English page says so, and both languages name each other', () => {
  const html = shellFor(shell, { ...page, path: '/en/terms', locale: 'en', canonical: '/en/terms' }, {});
  assert.match(html, /<html lang="en">/);
  assert.match(html, /rel="canonical" href="https:\/\/tigerduck\.app\/en\/terms"/);
  for (const text of [html, shellFor(shell, page, {})]) {
    assert.match(text, /hreflang="zh-Hant" href="https:\/\/tigerduck\.app\/terms"/);
    assert.match(text, /hreflang="en" href="https:\/\/tigerduck\.app\/en\/terms"/);
  }
});

test('a shell that lost what a page replaces stops the build', () => {
  assert.throws(() => shellFor(shell.replace('rel="canonical"', 'rel="other"'), page, {}), /canonical/);
});

test('another name of a page points at that page, and is not in the sitemap', () => {
  const alias = { ...page, path: '/old', alias: true };
  assert.match(shellFor(shell, alias, {}), /rel="canonical" href="https:\/\/tigerduck\.app\/terms"/);
  assert.equal(sitemap([page, alias]).match(/<loc>/g).length, 1);
});

test('a document keeps every section, table row and link in Markdown', () => {
  for (const [text, path] of [[terms, '/terms'], [tigerSync, '/tigersync']]) {
    for (const locale of ['zh', 'en']) {
      const markdown = docMarkdown(text[locale], path, locale);
      const blocks = text[locale].sections.flatMap((s) => s.blocks);
      assert.equal(markdown.match(/^## .* \{#[\w-]+\}$/gm).length, text[locale].sections.length);
      const rows = blocks.flatMap((b) => ('rows' in b ? [1, 1, ...b.rows] : [])).length;
      assert.equal(markdown.match(/^\| .* \|$/gm)?.length ?? 0, rows);
      assert.doesNotMatch(markdown, /\]\(\/|\]\(#|undefined|\n{3}/);
    }
  }
  const cookies = { ...terms.en, sections: [{ id: 'a', title: 'A', blocks: [{ p: '_ga, _ga_* and [b](#c_d)' }] }] };
  assert.ok(docMarkdown(cookies, '/x', 'en').endsWith('`_ga`, `_ga_*` and [b](https://tigerduck.app/en/x#c_d)\n'));
  assert.equal(markdownPath('/', 'en'), '/en/index.md');
  assert.equal(markdownPath('/terms', 'zh'), '/terms.md');
});
