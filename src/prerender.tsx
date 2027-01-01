/**
 * What scripts/prerender.mjs writes into `dist/`, for readers that do not run the page's scripts: most AI
 * crawlers, and a search engine's first look. Built on its own (`vite build --ssr`), never sent to a browser.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import App from '@/App';
import versions from '@/data/versions.json';
import { APP_STORE_URL, CONTACT_EMAIL, GITHUB_ORG_URL, GOOGLE_PLAY_URL, WIKI_URL } from '@/lib/constants';
import { contributors } from '@/lib/contributors';
import { deleteAccount } from '@/lib/deleteAccount';
import { buildIn, type Locale } from '@/lib/locale';
import { docMarkdown, markdownPath, opening, SITE } from '@/lib/markdown';
import { tFor, type DownloadChannel } from '@/lib/messages';
import { enPolicy } from '@/lib/privacy/en';
import { POLICY_PLATFORMS, POLICY_UPDATED, type PolicyPlatform } from '@/lib/privacy/platforms';
import { zhPolicy } from '@/lib/privacy/zh';
import { addressIn } from '@/lib/router';
import { terms } from '@/lib/terms';
import { tigerSync } from '@/lib/tigerSync';

export interface StaticPage {
  locale: Locale;
  /** Its file and address. */
  path: string;
  /** The address of the same page in each language. */
  languages: Record<Locale, string>;
  /** The address a search engine should list, when it is not this one. */
  canonical: string;
  title: string;
  description: string;
  html: string;
  markdown: string;
  /** Not in llms.txt and the sitemap: another name of a page that is. */
  alias: boolean;
}

interface Text {
  title: string;
  description: string;
  markdown: string;
}

const WORDS = {
  zh: {
    about:
      'TigerDuck 是國立臺灣科技大學（臺科大，NTUST）的學生開發的開源校園 App，支援 iPhone、iPad、Mac、Apple Watch、Android 和 Wear OS，不是學校的官方服務。',
    /** As index.html has it. */
    description: '整合了作業、課表、成績、信箱、空教室、圖書館，還有更多',
    features: '功能',
    links: '連結',
    wiki: '使用說明',
    code: '原始碼',
    contact: '聯絡',
    colon: '：',
    note: (text: string) => `（${text}）`,
    policy: '隱私權政策',
  },
  en: {
    about:
      'TigerDuck is an open-source campus app made by students of the National Taiwan University of Science and Technology (NTUST, Taiwan Tech) for iPhone, iPad, Mac, Apple Watch, Android and Wear OS. It is not an official service of the university.',
    description: 'Homework, timetable, grades, mail, empty rooms, library and more in one app.',
    features: 'Features',
    links: 'Links',
    wiki: 'User guide',
    code: 'Source code',
    contact: 'Contact',
    colon: ': ',
    note: (text: string) => ` (${text})`,
    policy: 'Privacy Policy',
  },
};

const section = (title: string, ...parts: string[]) => `\n## ${title}\n\n${parts.join('\n\n')}\n`;
const list = (items: string[]) => items.map((item) => `- ${item}`).join('\n');

/** Every way to get the app, with the version it has now. */
function downloads(locale: Locale): string[] {
  const { channels } = tFor(locale).download;
  const { note } = WORDS[locale];
  return (Object.keys(channels) as DownloadChannel[]).map((channel) => {
    const version = (versions as Partial<Record<DownloadChannel, string>>)[channel];
    return `[${channels[channel].name}](${SITE}/download/${channel})${note(channels[channel].note)}${version ? ` ${version}` : ''}`;
  });
}

function home(locale: Locale): Text {
  const t = tFor(locale);
  const w = WORDS[locale];
  return {
    title: t.documentTitle,
    description: w.description,
    markdown:
      opening('TigerDuck', w.about, '/', locale) +
      section(w.features, ...t.features.items.map((f) => `### ${f.tc}\n\n${f.tagline}\n\n${list(f.bullets)}`)) +
      section(t.why.title, t.why.lede, list(t.why.items.map((item) => `${item.pain}${w.colon}${item.sol}`))) +
      section(t.tech.title, list(t.tech.privacy.map((item) => `${item.t}${w.colon}${item.d}`))) +
      section(t.footer.download, list(downloads(locale))) +
      section(
        w.links,
        list([
          `${w.wiki}${w.colon}${WIKI_URL}${locale === 'en' ? '/en/' : '/'}`,
          `${w.code}${w.colon}${GITHUB_ORG_URL}`,
          `${w.contact}${w.colon}${CONTACT_EMAIL}`,
        ]),
      ),
  };
}

function download(locale: Locale): Text {
  const t = tFor(locale).download;
  const { colon, about } = WORDS[locale];
  const names = Object.values(t.channels).map((channel) => channel.name);
  return {
    title: t.documentTitle,
    description: `${tFor(locale).hero.tagline}${colon}${names.join(locale === 'zh' ? '、' : ', ')}`,
    markdown: `${opening(t.title, about, '/download', locale)}\n${list(downloads(locale))}\n`,
  };
}

function people(locale: Locale): Text {
  const t = tFor(locale).contributors;
  const lede = t.lede.join(locale === 'zh' ? '，' : ' ');
  const { colon } = WORDS[locale];
  const names = contributors.map(
    ({ name, url, roles }) => `${url ? `[${name}](${url})` : name}${colon}${roles.map((role) => t.roles[role] ?? role).join(', ')}`,
  );
  return { title: t.documentTitle, description: lede, markdown: `${opening(t.title, lede, '/contributors', locale)}\n${list(names)}\n` };
}

const document = (text: typeof terms, path: string) => (locale: Locale): Text => ({
  title: text[locale].documentTitle,
  description: text[locale].lede,
  markdown: docMarkdown(text[locale], path, locale),
});

/** Without a platform in the address, the page shows the policy of the reader's device; here, where each one is. */
function policies(locale: Locale): Text {
  const t = tFor(locale).privacy;
  const items = POLICY_PLATFORMS.map((p) => `[${t.platforms[p]}](${SITE}${markdownPath(`/privacy-policy/${p}`, locale)})${WORDS[locale].colon}${t.products[p]}`);
  return { title: t.documentTitle, description: t.lede, markdown: `${opening(t.title, t.lede, '/privacy-policy', locale)}\n${list(items)}\n` };
}

const policy = (platform: PolicyPlatform) => (locale: Locale): Text => {
  const t = tFor(locale).privacy;
  return {
    title: t.documentTitle,
    description: `${t.products[platform]}${locale === 'zh' ? '。' : '. '}${t.lede}`,
    markdown: docMarkdown(
      {
        title: t.title,
        lede: t.lede,
        sections: (locale === 'zh' ? zhPolicy : enPolicy)(platform),
        updated: POLICY_UPDATED,
        updatedLabel: t.effective,
        appliesTo: t.products[platform],
      },
      `/privacy-policy/${platform}`,
      locale,
    ),
  };
};

const PAGES: [path: string, text: (locale: Locale) => Text, canonical?: string][] = [
  ['/', home],
  ['/download', download],
  ['/tigersync', document(tigerSync, '/tigersync')],
  // Older app versions link the TigerSync page by its former address.
  ['/learn-more-about-backend', document(tigerSync, '/tigersync'), '/tigersync'],
  ['/delete-account', document(deleteAccount, '/delete-account')],
  ['/privacy-policy', policies],
  ...POLICY_PLATFORMS.map((p): [string, (locale: Locale) => Text] => [`/privacy-policy/${p}`, policy(p)]),
  ['/terms', document(terms, '/terms')],
  ['/contributors', people],
];

export const pages: StaticPage[] = (['zh', 'en'] as const).flatMap((locale) =>
  PAGES.map(([path, text, canonical]) => {
    buildIn(locale);
    return {
      ...text(locale),
      locale,
      path: addressIn(locale, path),
      canonical: addressIn(locale, canonical ?? path),
      languages: { zh: canonical ?? path, en: addressIn('en', canonical ?? path) },
      // Out of sight, a lazy picture is never fetched; React asks for the others ahead.
      html: renderToStaticMarkup(<App path={path} />)
        .replace(/<link rel="preload"[^>]*>/g, '')
        .replace(/ loading="\w+"/g, '')
        .replaceAll('<img ', '<img loading="lazy" '),
      alias: canonical !== undefined,
    };
  }),
);

/** The list of the pages for AI agents (https://llmstxt.org). */
export const llms = `# TigerDuck

> ${WORDS.zh.about}

${WORDS.en.about}

## ${WORDS.zh.wiki}

- [TigerDuck Wiki](${WIKI_URL}/llms.txt): 每個功能的使用說明和開發文件
- [TigerDuck Wiki (English)](${WIKI_URL}/en/llms.txt): How to use every feature, and the developer documentation
${(['zh', 'en'] as const)
  .map((locale) => {
    const items = PAGES.filter(([, , canonical]) => !canonical).map(([path, text]) => {
      const { title, description } = text(locale);
      return `- [${title}](${SITE}${markdownPath(path, locale)}): ${description}`;
    });
    return `\n## ${locale === 'zh' ? '網站' : 'Website'}\n\n${items.join('\n')}\n`;
  })
  .join('')}`;

/** For search engines: the name of the site, and who is behind it. */
export const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: 'TigerDuck', url: `${SITE}/` },
    {
      '@type': 'Organization',
      name: 'TigerDuck',
      url: `${SITE}/`,
      logo: `${SITE}/logo.png`,
      description: WORDS.zh.about,
      email: CONTACT_EMAIL,
      sameAs: [GITHUB_ORG_URL, APP_STORE_URL, GOOGLE_PLAY_URL],
    },
  ],
};
