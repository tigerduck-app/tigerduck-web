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
  /** `[words]` that show their screen on the phone, in the order of HeroB's SCREENS. */
  desc1: string;
  /** After a word, for a screen reader: what pressing it does. */
  wordAction: string;
  phoneAriaLabel: string;
  phoneOpenLabel: string;
  phoneCloseLabel: string;
}

/** The words in the pictures of the reasons; the reminder's are the app's own. */
export interface WhyArtMessages {
  soon: string;
  course: string;
  teacher: string;
  /** iOS's own word over a time sensitive notification. */
  level: string;
  reminder: string;
  urgent: string;
  now: string;
  wish: string;
  done: string;
}

interface WhyMessages {
  art: WhyArtMessages;
  title: string;
  lede: string;
  items: { pain: string; sol: string }[];
}

interface FeaturesMessages {
  title: string;
  lede: string;
  pause: string;
  resume: string;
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
}

interface ContributorsMessages {
  documentTitle: string;
  title: string;
  lede: string[];
  all: string;
  filter: string;
  /** Each role's name, read out for its icon and shown on hover. */
  roles: Record<string, string>;
}

interface CTAMessages {
  title: string;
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
    terms: string;
    deleteAccount: string;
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
  copy: string;
  copied: string;
  copyTitle: string;
  markdown: string;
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
  contributors: ContributorsMessages;
  cta: CTAMessages;
  footer: FooterMessages;
  privacy: PrivacyMessages;
  doc: DocMessages;
  download: DownloadMessages;
  themeToggle: ThemeToggleMessages;
  localeToggle: LocaleToggleMessages;
}

const zh: Messages = {
  documentTitle: 'TigerDuck — 臺科大學生的校園助手',
  htmlLang: 'zh-Hant',
  nav: {
    ariaLabel: '主導覽',
    gdg: 'GDG',
    github: 'GitHub',
    discord: 'Discord',
    feedback: '回饋',
  },
  hero: {
    tagline: '臺科大學生的校園助手',
    desc1: '整合了 [作業]、[課表]、[成績]、[信箱]、[空教室]、[圖書館] 還有更多',
    wordAction: '，在手機上顯示',
    phoneAriaLabel: 'TigerDuck App 互動示範',
    phoneOpenLabel: '開啟互動示範',
    phoneCloseLabel: '關閉',
  },
  why: {
    title: '為啥要做這個？',
    art: {
      soon: '即將上課',
      course: '資料結構',
      teacher: '王小明',
      level: '具時效性',
      reminder: '作業提醒：還有 30 分鐘',
      urgent: '快來不及了！資料結構「Homework\u00a03」',
      now: '現在',
      wish: '可以共享課表嗎？',
      done: 'OK！可以了',
    },
    lede: '時間太多花不完，總想著怎麼過得更懶',
    items: [
      {
        pain: '上課時間和地點通知',
        sol: '停課、換教室、考試都會即時更新註記！',
      },
      {
        pain: 'Moodle 作業通知',
        sol: '2 天、8 小時還是 30 分鐘前，都可以自由調整通知時間！',
      },
      {
        pain: '有少功能？我全部都要！',
        sol: '完整開源，歡迎大家許願與共同盡一份力！',
      },
    ],
  },
  features: {
    title: '手機模擬器',
    lede: '是時候展現真正的技術了',
    pause: '暫停輪播',
    resume: '繼續輪播',
    items: [
      {
        tc: '作業',
        tagline: '不再被 23:59 與 00:00 困擾',
        bullets: [
          '查看所有作業',
          '倒數通知',
          '不必等 Moodle 轉圈，真的超快',
        ],
        alt: '作業列表畫面',
      },
      {
        tc: '課表',
        tagline: '即時自動更新，選課期間也是',
        bullets: [
          '課名、顏色、加課、刪課自己調',
          '顯示當週訂閱的社團活動',
          '與筆友共享課表',
        ],
        alt: '課表畫面',
      },
      {
        tc: '課程資訊',
        tagline: '公告、教材、作業、成績、成員、討論區',
        bullets: [
          '透過關鍵字搜尋內容',
          '成員列表整理得很漂亮',
          '再次強調超快，不用等 Moodle 轉圈',
        ],
        alt: '課程資訊畫面',
      },
      {
        tc: '信箱',
        tagline: '應該沒有人還在用網頁版吧',
        bullets: [
          '新郵件通知',
          '搭配課程資訊的成員列表，直接點擊寄信',
          '可疑連結與附件安全提醒',
        ],
        alt: '信箱畫面',
      },
      {
        tc: '圖書館',
        tagline: '隨點即開，學生證掰掰',
        bullets: [
          '討論小間要交學生證，甭擔心臨時出去',
          '手錶也能刷進館',
          '手機一翻，自動開啟',
        ],
        alt: '圖書館 QR 畫面',
      },
      {
        tc: '歷年成績',
        tagline: '不想面對，不想面對，不想面對',
        bullets: [
          '各科成績查詢',
          '完整學期 GPA 與系 / 班排名',
          '手動選擇成績並提前試算',
        ],
        alt: '歷年成績畫面',
      },
      {
        tc: '教學評量',
        tagline: '填完才可以參加抽獎，線上查成績',
        bullets: [
          '紅點通知，不再忘記',
          '一些省時間的小技巧',
          '低調',
        ],
        alt: '教學評量畫面',
      },
      {
        tc: '空教室',
        tagline: '想找個最近的地方待著',
        bullets: [
          '視覺化預覽',
          '依節次推薦各大樓空教室',
          '每間教室空到幾點一眼看',
        ],
        alt: '空教室畫面',
      },
      {
        tc: '社團',
        tagline: '社課是什麼時候？',
        bullets: [
          '訂閱想關注的社團',
          '與筆友共同分享',
        ],
        alt: '社團訂閱畫面',
      },
    ],
  },
  tech: {
    title: '開源與安全',
    lede: '資安社的幹部們也在用！',
    privacy: [
      { t: '資料由你作主', d: '密碼只存在你的裝置上' },
      { t: '無收費、無廣告', d: '只希望能給我們五星好評！' },
      { t: '公開原始碼', d: '在 GitHub 每行程式都可以看到' },
    ],
  },
  contributors: {
    documentTitle: '貢獻者 — TigerDuck',
    title: '貢獻者',
    lede: ['主要來自「開源技術開發研究社」', 'Google Developer Groups on Campus | NTUST'],
    all: '全部',
    filter: '依分工篩選',
    roles: { Apple: 'Apple', Android: 'Android', Backend: 'Backend', Web: 'Website', Translation: 'Translation' },
  },
  cta: {
    title: '試用一學期看看？',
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
      terms: '服務條款',
      deleteAccount: '刪除帳號',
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
    copy: '複製頁面',
    copied: '已複製',
    copyTitle: '複製這一頁的 Markdown',
    markdown: '以 Markdown 檢視',
    contents: '目錄',
  },
  download: {
    documentTitle: '下載 TigerDuck',
    title: '下載 TigerDuck',
    others: '其他下載方式',
    channels: {
      apple: { name: 'App Store', note: 'iPhone、iPad、Mac、Apple Watch' },
      android: { name: 'Google Play', note: 'Android、Wear OS' },
      fdroid: { name: 'F-Droid', note: 'Android' },
      testflight: { name: 'TestFlight', note: 'iOS Beta' },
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
    desc1: '[Homework], [timetable], [grades], [mail], [empty rooms], [library] and more in one app.',
    wordAction: ', show on the phone',
    phoneAriaLabel: 'Interactive TigerDuck app demo',
    phoneOpenLabel: 'Open the interactive demo',
    phoneCloseLabel: 'Close',
  },
  why: {
    title: 'Why even build this?',
    art: {
      soon: 'Class starting soon',
      course: 'Data Structures',
      teacher: 'Wang Hsiao-Ming',
      level: 'TIME SENSITIVE',
      reminder: 'Assignment reminder: 30 min left',
      urgent: 'Running out of time! Data Structures "Homework\u00a03"',
      now: 'now',
      wish: 'Can we share timetables?',
      done: 'OK! Now you can.',
    },
    lede: 'Too much time on our hands, and always looking for a lazier way.',
    items: [
      {
        pain: 'When and where your next class is',
        sol: 'Cancelled classes, room changes and exams are marked as they come in!',
      },
      {
        pain: 'Moodle homework reminders',
        sol: '2 days, 8 hours or 30 minutes ahead: set them however you like!',
      },
      {
        pain: 'Something missing? I want it all!',
        sol: 'Fully open source. Make a wish, or lend a hand!',
      },
    ],
  },
  features: {
    title: 'Phone simulator',
    lede: 'Time to show some real skill.',
    pause: 'Pause the slideshow',
    resume: 'Resume the slideshow',
    items: [
      {
        tc: 'Homework',
        tagline: 'No more confusion over 23:59 and 00:00.',
        bullets: [
          'See all your homework',
          'Countdown notifications',
          'No waiting for Moodle to load. It really is fast',
        ],
        alt: 'Homework list',
      },
      {
        tc: 'Timetable',
        tagline: 'Updates by itself right away, even during course selection.',
        bullets: [
          'Names, colors, added and dropped courses: your call',
          'This week\'s meetings of the clubs you follow',
          'Share timetables with pen pals',
        ],
        alt: 'Timetable',
      },
      {
        tc: 'Course Info',
        tagline: 'Announcements, materials, homework, grades, members and forums.',
        bullets: [
          'Search the content by keyword',
          'A member list that looks good',
          'Again: really fast, no waiting for Moodle',
        ],
        alt: 'Course information',
      },
      {
        tc: 'Mail',
        tagline: 'Surely nobody still uses the webmail.',
        bullets: [
          'Notifications for new mail',
          'Write to someone straight from a course\'s member list',
          'Warnings for suspicious links and attachments',
        ],
        alt: 'School mail',
      },
      {
        tc: 'Library',
        tagline: 'Opens in a tap. Bye-bye, student ID card.',
        bullets: [
          'Card left at the desk for a study room? You can still go out and come back',
          'Works from your watch too',
          'Turn the phone over and it opens',
        ],
        alt: 'Library QR code',
      },
      {
        tc: 'Grades',
        tagline: 'Not ready to look. Still not ready. Never ready.',
        bullets: [
          'Grades of every course',
          'GPA of every term, with department / class rank',
          'Pick a grade yourself and work out your GPA early',
        ],
        alt: 'Grades history',
      },
      {
        tc: 'Course Evaluations',
        tagline: 'Fill them in to enter the prize draw and see your grades online.',
        bullets: [
          'A red dot, so you never forget',
          'A few tricks that save time',
          'Keep it quiet',
        ],
        alt: 'Course evaluations',
      },
      {
        tc: 'Empty Rooms',
        tagline: 'Looking for the closest place to sit?',
        bullets: [
          'A visual preview',
          'Free rooms in every building, suggested by period',
          'See how long each room stays free',
        ],
        alt: 'Empty classrooms',
      },
      {
        tc: 'Clubs',
        tagline: 'When is the club meeting?',
        bullets: [
          'Subscribe to the clubs you follow',
          'Share them with pen pals',
        ],
        alt: 'Club subscriptions',
      },
    ],
  },
  tech: {
    title: 'Open source and security',
    lede: 'The officers of the campus security club use it too!',
    privacy: [
      { t: 'Your data, your call', d: 'Passwords are stored only on your device.' },
      { t: 'No fees, no ads', d: 'A five-star review is all we ask!' },
      { t: 'Public source code', d: 'Every line is on GitHub.' },
    ],
  },
  contributors: {
    documentTitle: 'Contributors — TigerDuck',
    title: 'Contributors',
    lede: [
      'Mostly from the Open Source Technology Development Research Club',
      'Google Developer Groups on Campus | NTUST',
    ],
    all: 'All',
    filter: 'Filter by role',
    roles: { Apple: 'Apple', Android: 'Android', Backend: 'Backend', Web: 'Website', Translation: 'Translation' },
  },
  cta: {
    title: 'Try it for a semester?',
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
      terms: 'Terms of service',
      deleteAccount: 'Delete account',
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
    copy: 'Copy page',
    copied: 'Copied',
    copyTitle: 'Copy this page as Markdown',
    markdown: 'View as Markdown',
    contents: 'Contents',
  },
  download: {
    documentTitle: 'Download TigerDuck',
    title: 'Download TigerDuck',
    others: 'Other ways to install',
    channels: {
      apple: { name: 'App Store', note: 'iPhone, iPad, Mac, Apple Watch' },
      android: { name: 'Google Play', note: 'Android, Wear OS' },
      fdroid: { name: 'F-Droid', note: 'Android' },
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
