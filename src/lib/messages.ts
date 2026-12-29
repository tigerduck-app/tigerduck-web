import type { Locale } from '@/lib/locale';
import type { PolicyPlatform } from '@/lib/privacy/platforms';

interface NavMessages {
  ariaLabel: string;
  gdg: string;
  github: string;
  discord: string;
  feedback: string;
}

interface HeroMessages {
  tagline: string;
  desc1: string;
  desc2: string;
  phoneAriaLabel: string;
  phoneOpenLabel: string;
  phoneCloseLabel: string;
}

interface WhyMessages {
  title: string;
  lede: string;
  items: { pain: string; sol: string }[];
}

interface FeaturesMessages {
  title: string;
  lede: string;
  prevAriaLabel: string;
  nextAriaLabel: string;
  goToAriaLabel: (n: number) => string;
  items: {
    tc: string;
    tagline: string;
    bullets: string[];
    alt: string;
  }[];
}

interface TechMessages {
  title: string;
  lede: string;
  privacy: { t: string; d: string }[];
  contributorsTitle: string;
  contributorsLede: string[];
  /** Each contributor role's name, read out for its icon and shown on hover. */
  contributorRoles: Record<string, string>;
}

interface RoadmapMessages {
  title: string;
  lede: string;
  cta: string;
  items: { t: string; d: string }[];
}

interface CTAMessages {
  title: string;
  lede: string;
}

interface FooterMessages {
  download: string;
  openSource: string;
  community: string;
  support: string;
  links: {
    iosApp: string;
    androidApp: string;
    iosRepo: string;
    androidRepo: string;
    license: string;
    notices: string;
    discord: string;
    gdg: string;
    contributors: string;
    feedbackForm: string;
    help: string;
    privacy: string;
    deleteAccount: string;
    tigersync: string;
  };
  copyright: string;
  org: string;
}

interface PrivacyMessages {
  documentTitle: string;
  title: string;
  lede: string;
  effective: string;
  platformsLabel: string;
  platforms: Record<PolicyPlatform, string>;
  products: Record<PolicyPlatform, string>;
}

/** What every document page says around its text. */
interface DocMessages {
  updated: string;
  contents: string;
}

export type DownloadChannel = 'apple' | 'android' | 'fdroid' | 'testflight';

interface DownloadMessages {
  documentTitle: string;
  title: string;
  others: string;
  channels: Record<DownloadChannel, { name: string; note: string }>;
}

interface ThemeToggleMessages {
  labels: { auto: string; light: string; dark: string };
  current: (label: string) => string;
  switchTo: (current: string, next: string) => string;
}

interface LocaleToggleMessages {
  switchTo: (target: string) => string;
}

export interface Messages {
  documentTitle: string;
  htmlLang: string;
  nav: NavMessages;
  hero: HeroMessages;
  why: WhyMessages;
  features: FeaturesMessages;
  tech: TechMessages;
  roadmap: RoadmapMessages;
  cta: CTAMessages;
  footer: FooterMessages;
  privacy: PrivacyMessages;
  doc: DocMessages;
  download: DownloadMessages;
  themeToggle: ThemeToggleMessages;
  localeToggle: LocaleToggleMessages;
}

const zh: Messages = {
  documentTitle: 'TigerDuck — 為臺科大學生打造的校園助手',
  htmlLang: 'zh-Hant',
  nav: {
    ariaLabel: '主導覽',
    gdg: 'GDG',
    github: 'GitHub',
    discord: 'Discord',
    feedback: '回饋',
  },
  hero: {
    tagline: '為臺科大學生打造的校園助手',
    desc1: '作業、課表、行事曆、公告、圖書館、成績都整合起來',
    desc2: '功能不夠？你提出我們都會做！',
    phoneAriaLabel: 'TigerDuck App 互動示範',
    phoneOpenLabel: '開啟互動示範',
    phoneCloseLabel: '關閉',
  },
  why: {
    title: '為什麼要做這個？',
    lede: '一定是資工系學生閒著無聊，想把生活過得更懶才開發出來的',
    items: [
      {
        pain: '常翹課？總是記不住上課地點時間',
        sol: '動態島常駐於手機畫面，下一堂課幾點、在哪間教室一眼就看到，想翹課都難（？',
      },
      {
        pain: '死到臨頭的 Moodle 作業通知？',
        sol: '客製化的通知時間，像你的起床鬧鐘一樣準時叫你交作業！',
      },
      {
        pain: '小朋友才做選擇，我全部都要！',
        sol: '完整開源，有想要的功能儘管說。有能力的話，也歡迎一起盡一份力！',
      },
    ],
  },
  features: {
    title: '來看看介紹巴',
    lede: '每個功能都是原生實作，不是把網頁包一包就交差',
    prevAriaLabel: '上一個功能',
    nextAriaLabel: '下一個功能',
    goToAriaLabel: (n) => `前往功能 ${n}`,
    items: [
      {
        tc: '作業',
        tagline: '還記得截止時間是 23:59 還是 00:00 嗎？',
        bullets: ['自動同步 Moodle 作業', '通知推播即時提醒', 'Live Activity 顯示倒數'],
        alt: '作業列表畫面',
      },
      {
        tc: '課表',
        tagline: '三個資料來源自動判斷，選課期間 0 延遲',
        bullets: ['課名太長自己調', '加課 / 刪課隨便你', 'Live Activity 提醒下一節課'],
        alt: '課表畫面',
      },
      {
        tc: '行事曆',
        tagline: '好像不能沒有的行事曆，但你真的會看嗎',
        bullets: ['訂閱學期行事曆', '作業截止時間', '聽說這次寒假比上課時間長'],
        alt: '行事曆畫面',
      },
      {
        tc: '課程公告',
        tagline: '老師說公告都有發，這次是真的看到了',
        bullets: ['課程公告、討論區直接看', '教材、作業、成績都在同一頁', '修課成員一覽'],
        alt: '課程公告畫面',
      },
      {
        tc: '圖書館',
        tagline: '隨點即開，不再被擋在圖書館門口',
        bullets: [
          '一鍵生成入館 QR Code',
          '手錶也能刷進館',
          '翻轉手機直接開啟（iPhone）',
        ],
        alt: '圖書館 QR 畫面',
      },
      {
        tc: '歷年成績',
        tagline: '不想面對，不想面對，不想面對',
        bullets: ['完整學期 GPA 與系 / 班排名', '各科成績查詢', 'GPA 與排名走勢圖'],
        alt: '歷年成績畫面',
      },
      {
        tc: '信箱',
        tagline: '學校信箱終於不用開網頁版',
        bullets: ['直接收發學校信箱', '外部寄件人、可疑連結與附件提醒', '字級隨你調整'],
        alt: '信箱畫面',
      },
      {
        tc: '空教室',
        tagline: '空堂不想回宿舍？找間空教室待著',
        bullets: ['依節次查各大樓空教室', '每間教室空到幾點一眼看', '依前後兩堂課推薦最近的空教室'],
        alt: '空教室畫面',
      },
      {
        tc: '社團',
        tagline: '社課到底星期幾？',
        bullets: ['訂閱想關注的社團', '社課排進課表', '首頁時光機也看得到'],
        alt: '社團訂閱畫面',
      },
    ],
  },
  tech: {
    title: '完整開源，工程與安全細節看光光',
    lede: '還在擔心嗎，連資安社幹部們都在用呢！',
    privacy: [
      { t: '資料由你作主', d: '密碼只存在你的裝置上；課程同步可隨時在設定中關閉。' },
      { t: '無收費、無廣告', d: '自己也天天在用，才不會放廣告惹自己生氣' },
      { t: '原始碼公開', d: 'AGPL-3.0 授權，每一行程式碼都看得到' },
    ],
    contributorsTitle: '貢獻者',
    contributorsLede: ['主要來自開源技術開發研究社', 'Google Developer Groups on Campus | NTUST'],
    contributorRoles: { Apple: 'Apple', Android: 'Android', Backend: '後端', Web: '網站', Translation: '翻譯' },
  },
  roadmap: {
    title: '接下來會做的事',
    lede: '挑了幾個我們最想做的',
    cta: '查看完整規劃',
    items: [
      {
        t: '畢業門檻試算',
        d: '要延畢了啊！！！優先針對使用者較多的科系實作，目前依序為資工系、電子系...',
      },
      {
        t: '選課',
        d: '告別每次都開一堆分頁。直接告訴你還缺哪些課，排進課表後長什麼樣子，並且志願序該怎麼排機率最高，直接在手機上選！',
      },
      {
        t: '討論小間借用',
        d: '預約系統超難用，那我們自己來做巴！',
      },
    ],
  },
  cta: {
    title: '試用一學期看看？',
    lede: '既然都看到這了，就按下去巴！',
  },
  footer: {
    download: '下載',
    openSource: '開源',
    community: '社群',
    support: '支援',
    links: {
      iosApp: 'Apple · App Store',
      androidApp: 'Android · Google Play',
      iosRepo: 'Apple Repository',
      androidRepo: 'Android Repository',
      license: 'AGPL-3.0',
      notices: '第三方授權',
      discord: 'Discord',
      gdg: 'GDG on Campus | NTUST',
      contributors: 'Contributors',
      feedbackForm: '回饋表單',
      help: '使用說明',
      privacy: '隱私權政策',
      deleteAccount: '刪除帳號',
      tigersync: 'TigerSync',
    },
    copyright: '© 2026 TigerDuck · 開源技術開發研究社',
    org: 'Google Developer Groups on Campus | NTUST',
  },
  privacy: {
    documentTitle: '隱私權政策 — TigerDuck',
    title: '隱私權政策',
    lede: '本政策說明我們蒐集哪些個人資料、如何使用與保存，以及您可以如何查閱、更正與刪除。各平台的版本處理的資料不同，請選擇您使用的平台。',
    effective: '生效日期',
    platformsLabel: '選擇平台',
    platforms: { ios: 'iOS', macos: 'macOS', android: 'Android', fdroid: 'F-Droid', web: '網站' },
    products: {
      ios: '適用於 iPhone、iPad 與 Apple Watch（App Store）',
      macos: '適用於 Mac（App Store）',
      android: '適用於 Android 與 Wear OS（Google Play）',
      fdroid: '適用於 Android（F-Droid）',
      web: '適用於 tigerduck.app 網站',
    },
  },
  doc: {
    updated: '最後更新',
    contents: '目錄',
  },
  download: {
    documentTitle: '下載 TigerDuck',
    title: '下載 TigerDuck',
    others: '其他下載方式',
    channels: {
      apple: { name: 'App Store', note: 'iPhone、iPad、Mac、Apple Watch' },
      android: { name: 'Google Play', note: 'Android、Wear OS' },
      fdroid: { name: 'F-Droid', note: 'Android，不含 Google 服務' },
      testflight: { name: 'TestFlight', note: 'iOS 測試版' },
    },
  },
  themeToggle: {
    labels: { auto: '跟隨系統', light: '淺色模式', dark: '深色模式' },
    current: (label) => `目前：${label}（點擊切換）`,
    switchTo: (current, next) => `目前為${current}，點擊切換到${next}`,
  },
  localeToggle: {
    switchTo: (target) => `切換到${target}`,
  },
};

const en: Messages = {
  documentTitle: 'TigerDuck — A campus companion for NTUST students',
  htmlLang: 'en',
  nav: {
    ariaLabel: 'Main navigation',
    gdg: 'GDG',
    github: 'GitHub',
    discord: 'Discord',
    feedback: 'Feedback',
  },
  hero: {
    tagline: 'A campus companion for NTUST students',
    desc1: 'Homework, timetable, calendar, announcements, library, and grades — all in one place.',
    desc2: 'Missing a feature? Tell us, and we\'ll build it.',
    phoneAriaLabel: 'Interactive TigerDuck app demo',
    phoneOpenLabel: 'Open the interactive demo',
    phoneCloseLabel: 'Close',
  },
  why: {
    title: 'Why we built this',
    lede: 'A few CS students with too much free time wanted a lazier campus life.',
    items: [
      {
        pain: 'Skipping class? Can never remember where or when it starts.',
        sol: 'Live Activity keeps the time and room of your next class on screen. Try skipping now.',
      },
      {
        pain: 'Last-minute Moodle homework alerts?',
        sol: 'Set your own reminder times, and they go off like an alarm clock.',
      },
      {
        pain: 'Why pick? I want all of it.',
        sol: 'Fully open source. Got a feature in mind? Tell us — or send a PR.',
      },
    ],
  },
  features: {
    title: 'Take a look',
    lede: 'Every feature is built natively — not a wrapped-up web view.',
    prevAriaLabel: 'Previous feature',
    nextAriaLabel: 'Next feature',
    goToAriaLabel: (n) => `Go to feature ${n}`,
    items: [
      {
        tc: 'Homework',
        tagline: 'Was it 23:59 or 00:00? Stop guessing.',
        bullets: [
          'Auto-syncs from Moodle',
          'Push notifications keep you on track',
          'Live Activity counts down for you',
        ],
        alt: 'Homework list',
      },
      {
        tc: 'Timetable',
        tagline: 'Three sources merged automatically. Zero lag during course selection.',
        bullets: [
          'Rename overly long course titles',
          'Add or drop courses freely',
          'Live Activity hints the next class',
        ],
        alt: 'Timetable',
      },
      {
        tc: 'Calendar',
        tagline: 'You probably need it — even if you rarely look at it.',
        bullets: [
          'Subscribe to the academic calendar',
          'Homework deadlines on the same view',
          'Heard winter break is longer than the term',
        ],
        alt: 'Calendar',
      },
      {
        tc: 'Course Announcements',
        tagline: '"It was announced." This time you actually saw it.',
        bullets: [
          'Announcements and forums, right in the app',
          'Materials, assignments and grades on one page',
          'See who is in the class',
        ],
        alt: 'Course announcements',
      },
      {
        tc: 'Library',
        tagline: 'One tap, and the library lets you in.',
        bullets: [
          'One-tap entry QR code',
          'Works from your watch too',
          'Turn the phone over to open it (iPhone)',
        ],
        alt: 'Library QR code',
      },
      {
        tc: 'Grades',
        tagline: 'Not ready to look. Still not ready. Never ready.',
        bullets: [
          'Full GPA, plus department / class rank',
          'Search any course\'s grade',
          'GPA and rank over time',
        ],
        alt: 'Grades history',
      },
      {
        tc: 'Mail',
        tagline: 'School mail, finally without the webmail.',
        bullets: [
          'Read and send school mail in the app',
          'Warnings for outside senders, risky links and attachments',
          'Text size your way',
        ],
        alt: 'School mail',
      },
      {
        tc: 'Empty Rooms',
        tagline: 'A long gap between classes? Find a room to sit in.',
        bullets: [
          'Free rooms by period, building by building',
          'See how long each room stays free',
          'The closest free room between your classes',
        ],
        alt: 'Empty classrooms',
      },
      {
        tc: 'Clubs',
        tagline: 'Which day was club meeting again?',
        bullets: [
          'Subscribe to the clubs you follow',
          'Club meetings join your timetable',
          'Also on the home time slider',
        ],
        alt: 'Club subscriptions',
      },
    ],
  },
  tech: {
    title: 'Fully open source. Engineering and security on display.',
    lede: 'Even campus security club leaders use it — what are you waiting for?',
    privacy: [
      {
        t: 'Your data, your call',
        d: 'Passwords are stored only on your device. Course sync can be switched off in Settings at any time.',
      },
      {
        t: 'No fees, no ads',
        d: 'We use it every day too. Ads would only annoy ourselves.',
      },
      {
        t: 'Public source code',
        d: 'AGPL-3.0 licensed. Every line is on GitHub.',
      },
    ],
    contributorsTitle: 'Contributors',
    contributorsLede: [
      'Mostly from the Open Source Technology Development Research Club',
      'Google Developer Groups on Campus | NTUST',
    ],
    contributorRoles: { Apple: 'Apple', Android: 'Android', Backend: 'Backend', Web: 'Web', Translation: 'Translation' },
  },
  roadmap: {
    title: 'What\'s next',
    lede: 'A handful of things we\'re most excited to build.',
    cta: 'View full roadmap',
    items: [
      {
        t: 'Graduation requirement check',
        d: 'Avoid the extra year. Rolling out by department demand: CS first, then EE, and so on.',
      },
      {
        t: 'Course selection',
        d: 'No more juggling tabs. See what\'s missing, preview your timetable, and rank picks for best odds — all on your phone.',
      },
      {
        t: 'Study room booking',
        d: 'The official portal is painful. So we\'re building our own.',
      },
    ],
  },
  cta: {
    title: 'Try it for a semester?',
    lede: 'You made it this far — just tap one of these.',
  },
  footer: {
    download: 'Download',
    openSource: 'Open Source',
    community: 'Community',
    support: 'Support',
    links: {
      iosApp: 'Apple · App Store',
      androidApp: 'Android · Google Play',
      iosRepo: 'Apple repository',
      androidRepo: 'Android repository',
      license: 'AGPL-3.0',
      notices: 'Third-party notices',
      discord: 'Discord',
      gdg: 'GDG on Campus | NTUST',
      contributors: 'Contributors',
      feedbackForm: 'Feedback form',
      help: 'Guide',
      privacy: 'Privacy policy',
      deleteAccount: 'Delete account',
      tigersync: 'TigerSync',
    },
    copyright: '© 2026 TigerDuck · Open Source Technology Development Research Club',
    org: 'Google Developer Groups on Campus | NTUST',
  },
  privacy: {
    documentTitle: 'Privacy Policy — TigerDuck',
    title: 'Privacy Policy',
    lede: 'This policy explains what personal data we collect, how we use and keep it, and how you can review, correct and delete it. Each platform’s version processes different data, so please choose the one you use.',
    effective: 'Effective',
    platformsLabel: 'Choose a platform',
    platforms: { ios: 'iOS', macos: 'macOS', android: 'Android', fdroid: 'F-Droid', web: 'Website' },
    products: {
      ios: 'For iPhone, iPad and Apple Watch (App Store)',
      macos: 'For Mac (App Store)',
      android: 'For Android and Wear OS (Google Play)',
      fdroid: 'For Android (F-Droid)',
      web: 'For the website tigerduck.app',
    },
  },
  doc: {
    updated: 'Last updated',
    contents: 'Contents',
  },
  download: {
    documentTitle: 'Download TigerDuck',
    title: 'Download TigerDuck',
    others: 'Other ways to install',
    channels: {
      apple: { name: 'App Store', note: 'iPhone, iPad, Mac, Apple Watch' },
      android: { name: 'Google Play', note: 'Android, Wear OS' },
      fdroid: { name: 'F-Droid', note: 'Android, without Google services' },
      testflight: { name: 'TestFlight', note: 'iOS beta' },
    },
  },
  themeToggle: {
    labels: { auto: 'Follow system', light: 'Light mode', dark: 'Dark mode' },
    current: (label) => `Currently: ${label} (tap to switch)`,
    switchTo: (current, next) => `Currently ${current}. Tap to switch to ${next}.`,
  },
  localeToggle: {
    switchTo: (target) => `Switch to ${target}`,
  },
};

const dict: Record<Locale, Messages> = { zh, en };

export function tFor(locale: Locale): Messages {
  return dict[locale];
}
