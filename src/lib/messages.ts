import type { Locale } from '@/lib/locale';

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
  back: string;
  eyebrow: string;
  title: string;
  lede: string;
  lastUpdated: string;
  contactTitle: string;
  contactPrefix: string;
  disclaimer: string;
  prefaceLabel: string;
  sections: { n: string; title: string }[];
  bodies: {
    intro: string;
    auth1: string;
    authReadIntro: string;
    authReadList: string[];
    authDirectTitle: string;
    authDirect: { body: string; footnoteId?: string }[];
    authIndirectTitle: string;
    authIndirect: { body: string; footnoteId?: string }[];
    account: string;
    cloudSync: string;
    records: string;
    support: string;
    storage: string;
    external: string;
    thirdParty: string;
    cookies: string;
    revisions: string;
    pushAnalyticsScope: string;
    pushAnalyticsPush: string;
    pushAnalyticsBulletins: string;
    pushAnalyticsCourseAnnouncements: string;
    pushAppleDevicesTitle: string;
    pushAnalyticsSchedule: string;
    pushAnalyticsLiveActivity: string;
    pushAnalyticsDiagnostics: string;
    pushAndroidDevicesTitle: string;
    pushAnalyticsWear: string;
    pushAnalyticsFirebase: string;
    pushAnalyticsDiagnosticsPlay: string;
    pushAnalyticsFdroid: string;
    penPals: string[];
    courseEvaluations: string;
  };
  footnotes: { id: string; body: string }[];
}

interface DeleteAccountMessages {
  documentTitle: string;
  back: string;
  eyebrow: string;
  title: string;
  lede: string;
  lastUpdated: string;
  importantLabel: string;
  importantBody: string;
  s1Title: string;
  s1Body: string;
  s2Title: string;
  s2Intro: string;
  s2Steps: { label: string; body: string; platforms?: { label: string; body: string }[] }[];
  s3Title: string;
  s3Prefix: string;
  s3LinkLabel: string;
  s3Suffix: string;
  s4Title: string;
  s4Scope: string;
  s4Push: string;
  s4SignOut: string;
  s4Request: string;
  s4Analytics: string;
  contactTitle: string;
  contactPrefix: string;
}

interface TigerSyncMessages {
  documentTitle: string;
  back: string;
  eyebrow: string;
  title: string;
  lede: string;
  lastUpdated: string;
  importantLabel: string;
  importantBody: string;
  s1Title: string;
  s1Body: string[];
  s2Title: string;
  s2Intro: string;
  s2Items: { label: string; body: string }[];
  s3Title: string;
  s3Intro: string;
  s3Platforms: { title: string; body: string }[];
  s3Note: string;
  s4Title: string;
  s4Intro: string;
  s4DeviceTitle: string;
  s4Device: string[];
  s4AccountTitle: string;
  s4Account: string[];
  s4Note: string;
  s5Title: string;
  s5Prefix: string;
  s5LinkLabel: string;
  s5Suffix: string;
  contactTitle: string;
  contactPrefix: string;
}

interface HelpMailPlatformCopy {
  label: string;
  documentTitle: string;
  lede: string;
}

interface HelpReceiveMailMessages {
  back: string;
  eyebrow: string;
  title: string;
  lastUpdated: string;
  s1Title: string;
  s1Intro: string;
  /** Accessible label for the platform toggle (a `role="group"` wrapping the
      toggle buttons). */
  platformToggleLabel: string;
  /** Keyed by the `/help/receive-mail/:platform` segment; `unknown` is the
      neutral fallback for a missing or unrecognised segment, and is also used
      to frame the page (lede/documentTitle) when the toggle has no platform
      active. */
  platforms: {
    android: HelpMailPlatformCopy;
    apple: HelpMailPlatformCopy;
    other: HelpMailPlatformCopy;
    unknown: HelpMailPlatformCopy;
  };
}

interface HelpTopicCopy {
  title: string;
  summary: string;
}

/**
 * `/help` — the topic index. One entry per topic; keyed by the id used in
 * `@/lib/help`'s registry, so adding a topic is one object there plus one
 * key here, no page markup changes.
 */
interface HelpIndexMessages {
  documentTitle: string;
  back: string;
  eyebrow: string;
  title: string;
  lede: string;
  topics: {
    receiveMail: HelpTopicCopy;
  };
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
  deleteAccount: DeleteAccountMessages;
  tigerSync: TigerSyncMessages;
  helpReceiveMail: HelpReceiveMailMessages;
  helpIndex: HelpIndexMessages;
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
        sol: '動態島常駐於手機畫面，甚至連講座也能夠包含在裡面，想翹課都難（？',
      },
      {
        pain: '死到臨頭的 Moodle 作業通知？',
        sol: '客製化的通知時間，像你的起床鬧鐘一樣叫到你做完為止！',
      },
      {
        pain: '小朋友才做選擇，我全部都要！',
        sol: '完整開源，有想要的功能儘管說。有能力的話，也歡迎一起盡一份力！',
      },
    ],
  },
  features: {
    title: '來看看介紹巴',
    lede: '每個功能都是原生實作，不是醜醜的套殼瀏覽器',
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
        tagline: '隨點即開，借討論小間不再被鎖圖書館',
        bullets: [
          '一鍵生成入館 QR Code',
          '〔實作中〕討論小間狀態查詢',
          '〔實作中〕館藏快速搜尋',
        ],
        alt: '圖書館 QR 畫面',
      },
      {
        tc: '歷年成績',
        tagline: '不想面對，不想面對，不想面對',
        bullets: ['完整學期 GPA 與系 / 班排名', '各科成績檢索', '〔實作中〕畢業門檻試算'],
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
      { t: '資料由你作主', d: '密碼只存在你的裝置上；TigerSync 可隨時在設定中關閉。' },
      { t: '無收費、無廣告', d: '快吃土了，願意贊助我們一杯咖啡嗎？' },
      { t: '完整開源稽核', d: 'AGPL-3.0 授權，每一行程式碼都看得到' },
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
        d: '要延畢了啊！！！優先針對多使用者較多的科系實作，目前依序為資工系、電子系...',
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
      help: '其他幫助',
      privacy: '隱私政策',
      deleteAccount: '刪除帳號',
      tigersync: 'TigerSync',
    },
    copyright: '© 2026 TigerDuck · 開源技術開發研究社',
    org: 'Google Developer Groups on Campus | NTUST',
  },
  privacy: {
    documentTitle: '隱私政策 — TigerDuck',
    back: '← 回首頁',
    eyebrow: 'Privacy',
    title: '隱私政策',
    lede: 'TigerDuck 會把你的校務系統密碼留在裝置上。登入時也會在我們的伺服器建立一個帳號，供推播通知與 TigerSync 使用；伺服器持有哪些資料、各安裝來源（App Store / Google Play / F-Droid）有何差異，下方逐一說明。',
    lastUpdated: '最後更新',
    contactTitle: '聯絡我們',
    contactPrefix: '對隱私政策有任何疑問，歡迎來信：',
    disclaimer: '本軟體為臺科大學生自主開發，並非 NTUST 官方專案。',
    prefaceLabel: '前言',
    sections: [
      { n: '01', title: '個人資料的收集、處理與使用' },
      { n: '02', title: '資料保護' },
      { n: '03', title: '外部連結' },
      { n: '04', title: '與第三方共享資料' },
      { n: '05', title: 'Cookies 與追蹤技術' },
      { n: '06', title: '隱私政策的修訂' },
      { n: '07', title: '推播、公告與診斷工具（依平台）' },
      { n: '08', title: '筆友' },
      { n: '09', title: '課程評鑑' },
    ],
    bodies: {
      intro:
        'TigerDuck 由臺科大學生開發，珍視每位使用者的隱私。本政策說明我們如何收集、使用與保護你的個人資料。繼續使用本應用程式即表示你接受本條款。',
      auth1:
        'App 透過 NTUST SSO（Single Sign-On）登入。為了避免每次開啟 App 都要重新登入，登入成功後我們會把**學號與密碼**及衍生的存取憑證**加密儲存在你裝置的安全儲存區**（Apple 裝置：Keychain；Android：以 Android Keystore 加密的 SharedPreferences）。這些憑證用來向 NTUST、Moodle 與圖書館的官方端點登入。**登入時，App 會把學號、從 Moodle 取得的 Moodle Token 與這台裝置的資訊（裝置識別碼、平台、App 與作業系統版本、裝置型號）傳送到我們的伺服器（api.tigerduck.app）**，用以建立你的 TigerDuck 帳號（詳見下方）；Apple 版本取得 Moodle private token 時也會一併傳送，Android 版本只傳送 Moodle Token。伺服器會向 Moodle 確認這組 Token 屬於該學號和姓名。**你的校務系統密碼不會傳送到我們的伺服器。**你可以隨時在「設定 → 登出」清除本機憑證。',
      account:
        '**你的 TigerDuck 帳號。**在 App Store 或 Google Play 版本登入（F-Droid 版本在連得上我們伺服器時亦同）會在我們的伺服器建立一個以學號為鍵的帳號。伺服器為該帳號保存：學號與姓名、**加密後的 Moodle Token**（讓伺服器能代你抓取課程與作業，以排程提醒並讓各裝置保持同步，即使 App 沒開啟也能運作）、Apple 版本傳送的 Moodle private token（同樣加密保存）、憑證狀態、最近一次驗證成功與判定失效的時間及失效時的原因代碼（驗證成功後清除）、你登入過的裝置清單，以及下一段所述的 TigerSync 資料。Moodle Token 以輪替金鑰加密儲存，一旦 Moodle 拒絕該 Token 便立即標記失效；你在所有裝置都登出後，伺服器便會刪除它們。',
      cloudSync:
        '**TigerSync。**App Store 與 Google Play 版本的 TigerSync **預設開啟**，可在「**設定 → TigerSync**」整體或分類關閉。開啟期間，下列資料會儲存在我們的伺服器並在你登入的裝置間共享：各學期課表（課號、課名、授課教師、學分、教室、每週時段）、你手動新增或隱藏的課程、自訂的課程顏色與名稱、作業清單（含作業說明與繳交狀態）與你標記的已完成／忽略狀態、你設定的假日提醒例外，以及作業到期提醒與即時動態的設定。TigerSync 開啟時，App 還會同步你追蹤的社團與其顏色、排列順序；Apple 版本 4.2.0 起另會同步你略過或取消略過的社團活動與其日期、首頁版面與分頁列（Mac 版除外）、課表顯示設定、你為自己設定的暱稱，以及你為筆友設定的暱稱、清單分組與排列（第 08 節）。這些設定保留到你要求刪除帳號為止，但已過期的社團活動紀錄會在下次寫入社團設定時移除，筆友的設定則在配對結束時移除。伺服器會保留 30 天的變更紀錄，以便離線過的裝置對齊。F-Droid 版本不會上傳上述任何資料。專案維護者可透過內部管理後台檢視帳號的同步資料（筆友設定除外）與同步活動紀錄以進行支援與除錯；管理後台的內容不會對專案以外的任何人揭露，你在筆友功能中選擇分享的資料則會提供給配對的同學（第 08 節）。同步活動紀錄中，伺服器代你向 Moodle 同步的每次執行（時間、結果與筆數）保留 1 年，逐筆的同步事件（例如哪台裝置上傳或修改了什麼）保留 90 天。',
      records:
        '**連線與除錯紀錄。**為了排查登入、同步與通知的問題，伺服器也會為你的帳號保存下列紀錄：每台裝置每天在登入、更新登入憑證、同步或登記時第一次與最後一次連線的時間，以及當天的 App 版本、建置編號與安裝來源（Apple、Google Play 或 F-Droid），保留 1 年；你的帳號在哪些 5 分鐘時段內有連線（只記時段與平台類別，App 標示為背景執行的請求不計），保留 1 年，之後只留下每天的總人數統計；登入、登入憑證更新與 Moodle Token 更新遭拒絕的紀錄（類型、原因代碼與時間，能辨識時也記下裝置；以你的學號登入遭拒時，即使不是你本人，也會記在你的帳號下），保留 30 天；每台裝置 TigerSync 與推播開關的每次變更（哪個開關、改成什麼、何時），保留 30 天；App 同步後回報的結果（4.1.1 版起；已套用，或失敗與原因代碼），保留 30 天；以及每台裝置的登入階段紀錄（建立、最近使用與撤銷的時間及原因）：App 持有有效 15 分鐘的存取憑證與有效 90 天的更新憑證，更新憑證每次使用都會換發，伺服器只保存它的金鑰雜湊值；紀錄一般在更新憑證到期 7 天後、或被新憑證取代 14 天後刪除，每台裝置最新的一筆通常保留到結束後 28 天。裝置登出後，它的紀錄會標記為已刪除，最長保留 1 年（這台裝置登入其他帳號時會提前刪除，重新登入同一帳號則恢復使用）；沒有有效登入，且過去 7 天內沒有連線、沒有啟動 App 時的回報，推播服務也沒有接受送往它的一般推播的裝置，也會自動標記為已刪除。',
      support:
        '**專案維護者的支援操作。**為了支援與除錯，專案維護者可以在內部管理後台暫時覆寫伺服器對你某台裝置採用的 TigerSync、伺服器推播或公告推播開關（App 上的設定不變；直到 App 回報或變更該開關、維護者取消，或裝置登出為止），也可以重新執行同步、清除卡住的同步工作、重送或測試推播、結束登入階段、移除裝置、重設 Moodle 登入、刪除同步資料或結束筆友配對。每次操作都會記下動作、原因（含文字說明）、操作前後的值、操作者與時間，保留到你的帳號刪除為止。此外，管理後台的操作紀錄（操作者、動作、時間，以及帳號與裝置的內部編號與相關細節；系統自動移除裝置時也會記錄）保留 3 年，帳號刪除後仍會保留到期滿；其中刪除帳號的紀錄以金鑰雜湊過的學號代替學號本身（讓你日後仍能索取刪除紀錄），並記下收據編號、裝置數量與各類資料刪除的筆數。專案維護者也可能把裝置加入內部分組，用來發送額外的伺服器通知。',
      authReadIntro: '會被讀取的資料包含：',
      authReadList: [
        '學號（用於 SSO 登入）',
        '課表資料（從選課系統同步）',
        '作業資料（從 Moodle 同步）',
        '圖書館帳號資訊（用於入館 QR Code 功能）',
      ],
      authDirectTitle: '直接取得的資訊',
      authDirect: [
        { body: '學號' },
        { body: '校務系統密碼' },
        { body: '圖書館系統密碼' },
        { body: '校園信箱密碼' },
      ],
      authIndirectTitle: '間接取得的資訊',
      authIndirect: [
        { body: 'Moodle Token' },
        { body: '姓名（來自 Moodle）' },
        { body: 'Moodle 作業資料' },
        { body: '歷年成績' },
        { body: '圖書館入館 QR Code' },
        { body: '選課系統 → 當前學期課表' },
      ],
      storage:
        '你的校務系統密碼、SSO 工作階段、圖書館帳號、校園信箱的密碼與信件，以及歷年成績**只儲存在你自己的裝置上**，密碼與憑證放在安全儲存區；校園信箱由裝置直接連線學校的郵件伺服器，不經過我們的伺服器。TigerSync 與連線紀錄（第 01 節）、推播（第 07 節）與筆友（第 08 節）涵蓋的資料會為你的帳號保存在我們的伺服器，絕不會被販售或彙整成其他用途的個人檔案，並依「刪除帳號」頁面所述的方式刪除。伺服器每天製作三次加密快照，另有每日與每週的加密完整備份，存放在我們管理的異地主機與 Cloudflare R2：異地的快照與每週備份以 3 年為保留期，由維護者每月清理；R2 上的快照與每日備份以 30 天為保留期，每週備份只留最新一份。刪除的資料要等含有它的備份都清理後，才會從備份中消失。從備份還原時，我們會先依還原日誌重新刪除已刪除的帳號，這些資料不會回到服務中。伺服器日誌會記錄每個請求的 IP 位址、時間與網址路徑，以及運作與錯誤紀錄（其中可能包含你的學號，例如登入被拒時，以及帳號與裝置的內部識別碼），保留 1 年，只用於安全與除錯。',
      external:
        'App 內可能連結至外部網站（NTUST 官網、Moodle 等）。這些網站有自己的隱私政策，TigerDuck 對其內容不負任何責任。',
      thirdParty:
        '我們**不會販售或出租**你的個人資料給任何人。我們僅在以下功能所需範圍內使用第三方處理者：**Cloudflare**（api.tigerduck.app 的網路代理與防護、本網站與分享頁面的託管，以及加密備份的儲存）、**Apple APNs**（Apple 裝置推播）、**Google FCM**（Google Play Android 推播）、**Firebase Analytics**（Google Play，僅在你同意後啟用）用於彙整使用情境、本網站使用的 **Google Analytics**，以及首頁貢獻者名單載入頭像的 **GitHub** 與 **Gravatar**（見第 05 節）。在非 Apple 裝置的瀏覽器上，本網站會從 **Google Fonts** 載入字型，Google 會因此收到你的 IP 位址與瀏覽器資訊。推播通知的內容（例如課程名稱、教室與作業標題，以及公告的標題、摘要、來源連結與發布單位）會經由 APNs 或 FCM 送達你的裝置。F-Droid 版本不使用 APNs、FCM 與 Firebase，只會連線臺科大的服務與我們自己的伺服器。筆友功能會把你選擇分享的資料提供給與你配對的同學，有效的邀請連結也會讓持有者看到你的學號與姓名（第 08 節）。我們絕不會將資料用於廣告或行銷。',
      cookies:
        'App 不使用 Cookies 追蹤你。**Google Play 版本內建 Firebase Analytics SDK**，在你於初次設定或設定中開啟前不會啟用；App Store 與 F-Droid 版本不含任何分析 SDK。三個版本都不含當機回報 SDK；App Store 與 Google Play 版本會自行回報閃退診斷，內容見「診斷」段落。本網站（tigerduck.app）使用 Google Analytics 統計頁面瀏覽與下載按鈕的點擊，會在你的瀏覽器設定 Cookies，並已關閉廣告個人化；App 內嵌的說明頁面與分享課表的連結不會載入它。首頁的貢獻者名單由你的瀏覽器直接向 GitHub（github.com）載入每位貢獻者的頭像；GitHub 不再顯示的帳號，改向 Gravatar（gravatar.com）載入，使用的鍵是該貢獻者提交信箱的 SHA-256 雜湊值。這些請求由你的瀏覽器發出，因此這些服務會看到你的 IP 位址。',
      revisions: '我們保留隨時修訂本政策的權利。若有重大變更，會在本頁公告，並同步更新「最後更新日期」。',
      pushAnalyticsScope:
        '以下說明在推播、公告與診斷功能中，有哪些資料會離開你的裝置；實際內容會依你的裝置與安裝來源而有所不同。',
      pushAnalyticsPush:
        'iPhone、iPad 與 Google Play 版 Android 在你完成初次設定後，通常在從平台推播服務（Apple 裝置為 Apple APNs、Android 為 Google FCM）取得 Token 時，就會向我們的伺服器（**api.tigerduck.app**）登記你的裝置，**不論是否登入**；Apple 裝置（含 Mac）變更「接收額外伺服器推播」設定時也會登記，這時可能不含推播 Token。登記內容包含：平台推播 Token、裝置識別碼（Apple 裝置為存在 Keychain 的隨機 UUID；Android 為由 Android ID 衍生的識別碼；重新安裝後通常不變，但伺服器拒絕裝置密鑰、需重新登記時會換成新的隨機識別碼）、裝置類型（手機／平板／Mac）、Apple 裝置的 App 套件識別碼、一組裝置密鑰（伺服器只保存其雜湊值），以及你對「伺服器推播」的拒收設定；伺服器會記下最近一次登記的時間。Mac 版不使用 APNs 推播。這筆未登入的登記紀錄目前沒有自動刪除的期限：登出或刪除帳號只會讓它與帳號解除連結，推播服務拒收的 Token 會從中清除，發送到這台裝置的公告推播結果則隨公告保存。登入後，伺服器會為你的帳號建立這台裝置的紀錄，並在裝置證明是原登記者（裝置密鑰或推播 Token 相符）時，把上述登記連結到你的帳號。帳號下的裝置紀錄包含 App 與作業系統版本、建置編號、裝置型號、介面語言（用來以你的語言發送通知）、系統的通知權限（4.1.1 版起；允許或拒絕，Apple 裝置另有暫時授權）與回報時間、這台裝置的 TigerSync 與公告推播開關，以及最近一次連線與登入的時間；App 也會回報這個版本內建的圖示清單，伺服器只依平台與版本保存，不與裝置連結。登記時 App 不會傳送其他個人資料。已結束的通知紀錄（類型、內容、預定與送出的時間，以及送到哪些裝置與結果）自建立起保留 1 年；每次交給 APNs 或 FCM 傳送的結果（接受或拒絕，以及拒絕原因）另存 14 天。已失效或過期的推播 Token（含即時動態的更新 Token）在 30 天後刪除。除了上課、作業與公告的通知，伺服器也會發送請 App 在背景同步的靜默推播，以及在無法再代你連線 Moodle、或這台裝置的登入已失效時，請你重新開啟或登入 App 的通知。你可以隨時在「設定 → TigerSync」拒收伺服器發送的額外通知。',
      pushAppleDevicesTitle: 'Apple 裝置',
      pushAnalyticsSchedule:
        '上課與作業到期的提醒，由伺服器依你透過 TigerSync 同步的課表與作業（第 01 節）排程。為了在 App 沒有開啟時啟動即時動態（Live Activities），在你開啟即時動態與「同步課程資訊」時，iPhone 與 iPad 上的 App 會在更新資料且內容有變動時，把未來 48 小時內即時動態要顯示的內容傳送到我們的伺服器，包括課程或作業的名稱、教室、老師、時間、識別碼、App 內連結與顯示樣式。**每次上傳都會取代這台裝置尚未送出的排程。**關閉即時動態或「同步課程資訊」後，App 上傳的清單就會是空的，伺服器上這台裝置尚未送出的排程便會取消。所有已送出或取消的通知紀錄會保留 1 年，只用於排查通知問題，之後刪除。',
      pushAnalyticsLiveActivity:
        '若你啟用即時動態，每個正在顯示的即時動態還會向伺服器註冊一組鎖定畫面更新 Token 與它的內容，讓伺服器能更新或結束你鎖定畫面上的倒數。被新 Token 取代、過期或被 Apple 回報失效的 Token 便不再使用，結束倒數的排程紀錄同樣保留 1 年後刪除。',
      pushAnalyticsBulletins:
        '公告：App 會顯示臺科大的公告。若你訂閱特定主題，你的訂閱條件（單位、標籤與篩選設定）會依裝置儲存在我們伺服器上你的帳號之下，用於推送符合條件的公告；伺服器也會記下哪些公告符合條件、以及是否推送給你，這些紀錄自符合條件起保留一年，公告先被刪除時一併刪除。這些條件會與你的帳號資料一併移除。伺服器提供保存公告已讀、星號與隱藏標記（以及各自設定的時間與裝置）的介面，App 若傳送就會保存在你的帳號下；目前的 App 都不會傳送，你讀了哪些公告只留在裝置上。',
      pushAnalyticsCourseAnnouncements:
        '課程公告：伺服器會記下你在 Moodle 上修讀的課程，並以修讀同一門課的其中一位同學（可能是你）的 Moodle Token 讀取該課程在 Moodle 上的公告，交由我們自行架設的分類與擷取服務找出停課、調課與考試異動，發布後顯示在相關課程的課表上。已發布的異動屬於課程層級的資訊：已登入的 App 可依課號查詢任何課程的異動。查詢時，App 會連同登入身分送出要查的課號，包括你的課表、你匯入的課表與筆友的課表上的課，關閉 TigerSync 後也一樣；伺服器只用這份課號清單找出對應的異動，不會保存它。伺服器設定允許時，未登入也能取得整個學期的異動。公告文字（以及引用它的擷取內容）在學期結束 1 年後清除；伺服器仍保留公告的識別碼、時間與分類結果，以及已發布的異動。',
      pushAnalyticsWear:
        'Android Wear OS：Wear OS 手錶 App 會從你的手機同步課表，並直接連線圖書館 API 產生入館 QR Code。它不會在我們的伺服器額外儲存任何個人資料。',
      pushAnalyticsDiagnostics:
        '**診斷（App Store 版本 4.1.1 起）**：不含任何分析或當機回報 SDK。App 閃退後，Apple 會透過 MetricKit 提供閃退診斷（可能在之後的某次啟動才提供）；完成初次設定後，App 會把它傳送到我們的伺服器（**api.tigerduck.app**），內容包含例外類型、閃退當下的程式呼叫堆疊（含各程式映像的名稱、位移與建置識別碼）、發生時間、App 版本與建置編號、作業系統版本、裝置型號，以及隨機產生的報告編號。報告不含錯誤訊息，也不含你在 App 中的任何資料，但會帶有這台裝置的識別碼（未登入時也是），維護者可依裝置找到它。報告記下的閃退當下帳號與上傳時登入的帳號相同時，才會連結到該帳號。報告依閃退發生時間保留一年，只供專案維護者除錯，連結到帳號的報告會隨帳號一併刪除。其他錯誤只寫入裝置本機的系統日誌；你在系統設定中選擇與 App 開發者分享分析資料時，Apple 也會把當機報告提供給我們。',
      pushAndroidDevicesTitle: 'Android 裝置',
      pushAnalyticsFirebase:
        '**Firebase Analytics（Google Play 版本，需自行開啟）**：預設關閉。若你在初次設定或設定中開啟分析，彙整的使用情境（畫面瀏覽、操作事件等）會傳送至 Google 進行處理；不會傳送學號、姓名或其他可直接辨識你身分的資訊，亦不會用於廣告。',
      pushAnalyticsDiagnosticsPlay:
        '**診斷（Google Play 版本 4.1.1 起）**：不含任何當機回報 SDK。App 閃退或無回應時，會先把診斷存在裝置上；完成初次設定後，App 會在啟動（包含在背景啟動）或回到前景時把它傳送到我們的伺服器（**api.tigerduck.app**），內容包含例外的類別名稱（原生程式碼閃退時是訊號名稱與代碼，無回應時是「ANR」）、閃退當下的程式呼叫堆疊（原生部分含函式庫檔名、函式名稱、位移與函式庫的建置識別碼）、發生時間、App 版本與建置編號、Android 版本、裝置的廠牌與型號，以及隨機產生的報告編號。無回應的回報需要 Android 11 以上、原生程式碼閃退的回報需要 Android 12 以上，且都要系統能提供診斷。報告不含錯誤訊息，也不含你在 App 中的任何資料，但會帶有這台裝置的識別碼（未登入時也是），維護者可依裝置找到它。報告記下的閃退當下帳號與上傳時登入的帳號相同時，才會連結到該帳號。報告依閃退發生時間保留一年，只供專案維護者除錯，連結到帳號的報告會隨帳號一併刪除。尚未送出的報告只存在裝置上，最多 20 份，App 處理待送報告時會刪除超過一年的報告，登出時則全部刪除；登入期間產生的報告不會在登出後以匿名方式送出。更新到此版本之前發生的閃退不會回報。F-Droid 版本不收集也不傳送任何診斷。',
      pushAnalyticsFdroid:
        '**F-Droid 版本**：不含上述任何服務、沒有推播通知，也不會從裝置上傳你的課表或作業。但它仍會連線我們的伺服器下載公告與行事曆；在連得上伺服器時，登入也會建立第 01 節所述的伺服器帳號（學號、姓名、加密的 Moodle Token 與這台裝置的紀錄）。登入後，這台裝置也會回報系統的通知權限（4.1.1 版起），並留下第 01 節所述的連線與除錯紀錄。',
      penPals: [
        '**筆友**讓你和同學互相查看彼此的課表等資料。目前只有 App Store 版本 4.2.0 以上提供，Android 版本尚未推出。配對時，一方產生一組一次性的邀請代碼並以連結分享，代碼最長有效 10 分鐘；另一位已登入的同學用代碼提出請求，經產生代碼的一方接受後才會配對。**你的邀請代碼仍有效、且還沒有人用它提出請求時，任何持有這個邀請連結的人不需登入就能看到你的學號與姓名**；你撤回代碼、產生新代碼或有人提出請求後就不再顯示。用代碼查看或提出請求的同學也會看到你的學號與姓名，而你在接受前也會看到請求者的學號與姓名。配對後，雙方都會看到彼此的學號與姓名。每人最多可有 50 位筆友。',
        '配對後，你可以為每位筆友分別決定對方能看到什麼：**課表**（配對時預設開啟）是你各學期課表上的課號與你設定的顏色，筆友的 App 會用這些課號向學校查詢課程資料；**社團**（預設關閉）是你追蹤的社團與其顏色；**作業**（預設關閉，且課表也須開啟）是伺服器代你從 Moodle 取得、屬於你課表上課程的作業：作業編號、學期、課號、標題、轉成純文字的作業說明（移除圖片與超連結的網址，但原文中看得到的文字，包括寫成文字的網址，仍會保留）、截止與關閉繳交的時間，以及是否已完成，不含成績、評分狀態、你的筆記、Moodle 連結與延長期限，也不含你忽略或封存的作業。課表與社團來自你透過 TigerSync 同步的資料，作業只在你有裝置開啟 TigerSync 並同步作業時提供。任一方沒有任何裝置開啟 TigerSync 與「同步課程資訊」時，配對會暫停：伺服器停止提供新的課表、社團與作業，但雙方仍會在筆友清單中看到彼此的學號與姓名，對方裝置上先前下載的課表也會保留；你關閉課表分享時，對方裝置上的課表同樣會保留。',
        '伺服器為每組配對保存雙方的帳號、配對時間與雙方各自的分享開關，直到任一方結束配對或刪除帳號為止；你為筆友設定的暱稱、清單分組與排列透過 TigerSync 同步（第 01 節），配對結束時會一併移除。邀請代碼只以雜湊值保存，連同產生者、請求者、狀態與相關時間：沒有人用過的代碼在你產生新代碼時刪除，其餘的在過期滿 1 天後由例行清理刪除。配對結束後，還原日誌會記下這組配對的內部編號與結束時間，用來在從備份還原時再次結束它；指向這組配對的邀請代碼紀錄會在上述清理時刪除，由專案維護者結束的配對另有第 01 節所述的支援操作紀錄。專案維護者在管理後台只看得到你和誰配對、何時配對，看不到暱稱、清單分組、排列與分享開關。',
      ],
      courseEvaluations:
        '課程評鑑（App Store 版本 4.2.3 起）：App 直接連線學校的評鑑系統填寫與送出，填寫的內容不經過我們的伺服器。為了自動填入驗證碼，App 會把驗證碼圖片連同登入身分傳送到我們的伺服器，由我們自行架設的辨識服務讀取；圖片讀完即丟棄，伺服器只記下你的帳號與讀取時間，用來限制每個帳號 30 天內最多讀取 20 次，並在你之後再次使用時清除 30 天前的紀錄。App 讀不懂評鑑頁面時（4.2.4 起），會把該頁面的內容（移除學號、姓名與學校登入階段的值）連同你的帳號、學期別、平台與 App 版本傳送到我們的伺服器，用來修正判讀規則，保留 90 天。',
    },
    footnotes: [],
  },
  deleteAccount: {
    documentTitle: '刪除帳號 — TigerDuck',
    back: '← 回首頁',
    eyebrow: '刪除帳號',
    title: '刪除帳號',
    lede: '移除 App 即可清除裝置上的所有資料。但 TigerDuck 後端保存的帳號與同步資料不會因為登出或解除安裝而自動刪除，需要來信要求：第 02 節是完整步驟，第 04 節說明後端保有哪些資料。',
    lastUpdated: '最後更新',
    importantLabel: '重要說明',
    importantBody:
      'TigerDuck 與國立臺灣科技大學無隸屬關係。開發團隊不擁有任何帳號管理權限。',
    s1Title: '關於刪除帳號',
    s1Body:
      'TigerDuck 透過 NTUST 的 SSO 系統驗證你的身分，但自 2.0 版起，登入也會在 TigerDuck 後端建立一個**TigerDuck 帳號**（以學號為鍵），供推播通知與跨裝置同步使用。App 內目前尚無刪除該帳號的按鈕，**完整刪除必須來信要求**；第 02 節是步驟，第 04 節說明後端保有哪些資料。',
    s2Title: '如何刪除你的資料',
    s2Intro:
      '本機資料存在你自己的裝置上，移除 App 就會清除；但 TigerDuck 後端保存的同步資料與帳號紀錄**不會**因為登出或解除安裝而自動刪除。請依序完成以下三個步驟：',
    s2Steps: [
      {
        label: '在 App 內登出',
        body: '前往「設定 → 帳號」登出。App 會順帶請後端將這台裝置標記為已刪除、讓它的推播 Token 失效並撤銷其登入階段；若這是你最後一台登入的裝置，後端也會刪除加密的 Moodle Token。這是一次盡力而為的請求：若當下沒有網路，該紀錄可能仍留在後端，由第 3 步一併處理。',
      },
      {
        label: '移除 App',
        body: 'App 移除後，這台裝置上的本機資料會自動一併清除。',
        platforms: [
          { label: 'Apple', body: '從主畫面長按 TigerDuck → 移除 App → 刪除 App' },
          { label: 'Android', body: '從應用程式列表長按 TigerDuck → 解除安裝' },
        ],
      },
      {
        label: '來信要求刪除全部資料',
        body: '**這一步不能省略**——登出與解除安裝都不會刪除 TigerDuck 後端保存的同步資料與帳號紀錄。請寄信到 {EMAIL}，說明你的學號並要求刪除全部資料，同時**註明是否需要我們提供刪除紀錄**（各類資料被刪除的筆數，以及刪除時仍在使用的裝置數量）。',
      },
    ],
    s3Title: '關於 NTUST 學校帳號',
    s3Prefix: '如果你要修改或刪除學校帳號本身，請直接聯繫',
    s3LinkLabel: '臺科大電子計算機中心',
    s3Suffix: '。TigerDuck 團隊沒有任何學校帳號的管理權限。',
    s4Title: 'TigerDuck 後端保存的資料（帳號、同步、推播）',
    s4Scope:
      '本節適用於 App Store 與 Google Play 版本。**F-Droid 版本不會註冊推播，也不會上傳同步資料**；但若你在連得上後端時登入，同樣會建立帳號紀錄（學號、姓名、加密的 Moodle Token、裝置紀錄，以及連線與除錯紀錄），因此第 02 節的來信要求亦適用。',
    s4Push:
      'TigerDuck 後端（**api.tigerduck.app**）可能為你的帳號持有：學號、姓名、加密的 Moodle Token（Apple 版本另含 Moodle private token）與憑證的驗證狀態、每台裝置一筆紀錄（推播與即時動態 Token、裝置識別碼、裝置類型與型號、App 與作業系統版本、介面語言、系統的通知權限、TigerSync 與推播開關、最近一次連線與登入的時間）、每台裝置每天第一次與最後一次連線的時間及當天的 App 版本、建置編號與安裝來源（保留 1 年）、你的帳號有連線的 5 分鐘時段（保留 1 年）、每台裝置的登入階段紀錄、跨裝置同步的資料（課表、手動新增或隱藏的課程、自訂顏色與名稱、作業與其標記、假日提醒例外、提醒設定、社團訂閱、首頁版面與分頁列、課表顯示設定、筆友設定，以及 30 天的變更紀錄）、同步活動紀錄（每次執行保留 1 年，逐筆事件保留 90 天）、登入與憑證更新遭拒的紀錄、開關變更與同步結果（各保留 30 天）、通知紀錄（保留 1 年）與每次傳送的結果（保留 14 天）、公告訂閱條件與推送紀錄、筆友配對、專案維護者的支援操作紀錄，以及（iPhone 與 iPad）用來啟動即時動態的未來 48 小時內排程。',
    s4SignOut:
      '**登出只會處理登出的那一台裝置**：後端會將該裝置標記為已刪除、撤銷其登入階段，並讓其推播 Token 失效；你最後一台裝置也登出後，後端會刪除加密的 Moodle Token。標記為已刪除的裝置紀錄最長保留 1 年。未登出就直接解除安裝，則要等推播服務回報 Token 失效後才會停止推播；沒有有效登入，且過去 7 天內沒有連線、沒有啟動 App 時的回報，推播服務也沒有接受送往它的一般推播的裝置，後端也會自動標記為已刪除。**這兩種情況都不會刪除同步資料，也不會刪除帳號紀錄（學號與姓名）**——這些資料會一直保留在後端，直到你來信要求刪除為止。',
    s4Request:
      '要完整刪除，請寄信到 {EMAIL}，說明你的學號並要求刪除全部資料，並註明是否需要我們提供刪除紀錄（各類資料被刪除的筆數，以及刪除時仍在使用的裝置數量）。我們會盡快處理。伺服器的加密備份依隱私政策第 02 節所述的保留期清理：異地的快照與每週備份為 3 年，Cloudflare R2 上的為 30 天；刪除的資料要等含有它的備份都清理後，才會從備份中消失。帳號刪除後仍會留下：還原日誌中帳號的內部編號與刪除時間，用來在從備份還原時先重新刪除這個帳號；管理後台的操作紀錄（保留 3 年），其中刪除紀錄以金鑰雜湊過的學號代替學號本身（讓你日後仍能索取刪除紀錄），並記下收據編號、裝置數量、各類資料刪除的筆數與操作原因；刪除前的預覽與刪除結果（帳號內部編號、雜湊過的學號、各類筆數與帳號建立時間），在預覽過期滿 1 天後由例行清理刪除；伺服器日誌，依其 1 年保留期清理；裝置在未登入時的推播登記紀錄，目前沒有刪除期限，只會與帳號解除連結，發送到它的公告推播結果隨公告保存；以及沒有連結到帳號的閃退報告，帶有裝置識別碼，依閃退發生時間保留 1 年。',
    s4Analytics:
      '**Google Play 版本的 Firebase Analytics** 只在你於初次設定或設定中開啟後才會運作；使用情境資料由 Google 依其隱私政策處理，我們不留副本，關閉該設定或移除 App 即停止收集。**App Store 與 F-Droid 版本**不含任何分析 SDK。三個版本都不含當機回報 SDK；App Store 與 Google Play 版本會自行回報閃退診斷，內容見「診斷」段落。',
    contactTitle: '聯絡我們',
    contactPrefix: '其他問題歡迎來信：',
  },
  tigerSync: {
    documentTitle: 'TigerSync — TigerDuck',
    back: '← 回首頁',
    eyebrow: 'TigerSync',
    title: 'TigerSync',
    lede: 'TigerSync 是 TigerDuck 自己的後端伺服器，只為 TigerDuck App 服務。這一頁說明它是什麼、哪些資料會用到它、為什麼 iPhone / iPad 與 Android 的需求不同，以及它為每台裝置保存了什麼。',
    lastUpdated: '最後更新',
    importantLabel: '重要說明',
    importantBody:
      'TigerSync 由 TigerDuck 開發團隊架設與維護，不是臺科大的系統，也不由學校代管；它只為 TigerDuck App 服務。',
    s1Title: 'TigerSync 是什麼',
    s1Body: [
      'TigerSync 是 TigerDuck 的後端伺服器（**api.tigerduck.app**），也就是 App 中「設定 → TigerSync」所管理的服務。它讓你的 iPhone、iPad、Mac 與 Android 裝置共用同一份課表與作業狀態，替你準時送出通知，並提供學期日期、行事曆與公告等資訊。',
      '它**只為 TigerDuck App 服務**，由開發團隊自行架設，不是臺科大的系統，也不由學校代管。你的校務系統密碼不會存放在這裡，密碼只留在你自己的裝置上。',
    ],
    s2Title: '使用 TigerSync 的三類資料',
    s2Intro: 'App 的「設定 → TigerSync」把 TigerSync 分成三類，各自對應一個開關：',
    s2Items: [
      {
        label: '取得必要資訊（無法關閉）',
        body: '學期日期、行事曆與公告欄。這一類永遠開啟，因為沒有它 App 就無法顯示這些內容，而且都是從伺服器下載，不會上傳你的資料。公告的訂閱條件屬於各台裝置自己，不會在裝置間同步。',
      },
      {
        label: '同步課程資訊',
        body: '你的課表、自訂的課程顏色與名稱、作業清單與完成狀態、假日提醒例外，以及作業到期提醒與即時動態 / 即時更新的設定，會上傳並在你登入的裝置間同步。可以整體關閉，也可以在「同步內容」中逐項選擇。',
      },
      {
        label: '接收額外伺服器推播',
        body: '由開發者不定期推送的額外通知，不包含廣告內容與垃圾訊息。關閉後，這台裝置就不會再收到這類通知。',
      },
    ],
    s3Title: '為什麼 iPhone / iPad 需要開啟「同步課程資訊」才能接收通知，而 Android 不用',
    s3Intro:
      'iPhone 與 iPad 上的**作業到期提醒**與**即時動態**都由 TigerSync 送出，所以關閉「同步課程資訊」後這兩項功能就無法使用；Android 則由手機自己處理，不受這個開關影響。原因在於兩個平台允許 App 在背景做的事不同：',
    s3Platforms: [
      {
        title: 'iPhone / iPad',
        body: 'iOS 不允許 App 在背景定時更新資料，App 只能在你打開它時讀取作業。因此在手機上自行排定的提醒，永遠停在「上次開啟 App」的那一刻：之後才出的作業，在你下次打開 App 之前都不會有提醒。所以改由 TigerSync 代勞，伺服器替你向 Moodle 取得最新作業，再透過 Apple 的推播服務（APNs）準時送出提醒。即時動態也是如此：要在 App 沒有開啟時啟動、更新或結束鎖定畫面與動態島上的倒數，需要由伺服器透過推播完成。這些都需要伺服器知道你的課表與作業，也就是「同步課程資訊」上傳的內容。',
      },
      {
        title: 'Android',
        body: 'Android 允許 App 在背景定期醒來，也能在指定時間觸發鬧鐘，所以作業到期提醒與即時更新都由手機自己排程與更新，不需要經過伺服器。即使關閉「同步課程資訊」，這兩項功能在 Android 上仍照常運作。',
      },
    ],
    s3Note: 'Mac 版不接收通知，因此沒有這項差異。',
    s4Title: 'TigerSync 為每台裝置保存的資料',
    s4Intro:
      'iPhone、iPad 與 Google Play 版 Android 完成初次設定後，通常在取得推播 Token 時就會在 TigerSync 留下一筆紀錄，Mac 通常在登入後才留下；登入後，這筆紀錄會與你的帳號連結。裝置登出後，與帳號連結的紀錄會標記為已刪除，最長保留 1 年；未登入時的登記紀錄目前沒有刪除期限。',
    s4DeviceTitle: '每台裝置',
    s4Device: [
      '裝置 ID——也就是 App 在「TigerSync 狀態」中顯示的那一串（Apple 裝置為隨機產生、存在 Keychain 的 UUID；Android 為由 Android ID 衍生的識別碼；重新安裝後通常不變，但伺服器拒絕裝置密鑰、需重新登記時會換成新的隨機識別碼）',
      '裝置類型（手機／平板／Mac）、裝置型號、App 與作業系統版本，以及介面語言（用來以你的語言發送通知）',
      '系統的通知權限（4.1.1 版起；允許或拒絕，Apple 裝置另有暫時授權）與回報時間',
      '推播 Token（Apple 裝置為 APNs；Google Play 版 Android 為 FCM），以及開啟即時動態時的鎖定畫面更新 Token',
      '這台裝置的 TigerSync 開關：「同步課程資訊」與各項「同步內容」、「接收額外伺服器推播」，以及公告推播',
      '這些開關的變更紀錄（哪個開關、改成什麼、何時），以及 App 同步後回報的結果（4.1.1 版起），各保留 30 天',
      '這台裝置的公告訂閱條件（單位、標籤與篩選設定），用來替這台裝置推送符合條件的公告；每台裝置各自設定，不會同步到其他裝置',
      '最近一次連線與登入的時間',
      '每天在登入、更新登入憑證、同步或登記時第一次與最後一次連線的時間，以及當天的 App 版本、建置編號與安裝來源，保留 1 年',
      '（僅 iPhone 與 iPad）未來 48 小時內即時動態要顯示的內容，用來在 App 未開啟時啟動即時動態；每次上傳都會取代尚未送出的排程',
    ],
    s4AccountTitle: '你的帳號（所有裝置共用）',
    s4Account: [
      '學號與姓名、加密後的 Moodle Token（讓伺服器能代你取得課程與作業）與 Apple 版本傳送的 Moodle private token，你在所有裝置都登出後便會刪除；以及憑證狀態、最近一次驗證成功與判定失效的時間及原因代碼',
      '開啟「同步課程資訊」時上傳的資料：各學期課表、手動新增或隱藏的課程、自訂的課程顏色與名稱、作業清單（含作業說明與繳交狀態）與完成／忽略標記、假日提醒例外，以及作業到期提醒與即時動態 / 即時更新的設定',
      'TigerSync 開啟時同步的其他設定：追蹤的社團與其顏色、順序；Apple 版本 4.2.0 起另有社團活動的略過紀錄、首頁版面與分頁列、課表顯示設定、你為自己設定的暱稱與筆友設定（暱稱、清單分組與排列）',
      '30 天內的變更紀錄，讓離線過的裝置能對齊',
      '同步活動紀錄（何時同步、哪台裝置改了哪個標記），供支援與除錯使用；伺服器代你向 Moodle 同步的每次執行保留 1 年，逐筆的同步事件保留 90 天',
      '你的帳號有連線的 5 分鐘時段（保留 1 年，之後只留下每天的總人數統計），以及登入、登入憑證更新與 Moodle Token 更新遭拒絕的紀錄（保留 30 天）',
      '筆友配對與雙方的分享開關（見隱私政策第 08 節）',
    ],
    s4Note:
      '你的校務系統密碼、圖書館帳號與歷年成績不會存放在 TigerSync。TigerSync 可以保存公告的已讀、星號與隱藏標記，但目前的 App 都不會傳送，你讀了哪些公告只留在裝置上。F-Droid 版本不會註冊推播，也不會上傳課表或作業；但若在連得上伺服器時登入，仍會建立帳號紀錄（學號、姓名、加密的 Moodle Token 與裝置紀錄）以及連線與除錯紀錄。',
    s5Title: '從 TigerSync 移除你的資料',
    s5Prefix: '登出或解除安裝 App 都不會刪除 TigerSync 上的帳號與同步資料。若你希望移除，請依照',
    s5LinkLabel: '刪除帳號',
    s5Suffix: '頁面的步驟來信要求，我們會刪除你的帳號與所有同步資料。',
    contactTitle: '聯絡我們',
    contactPrefix: '對 TigerSync 有任何疑問，歡迎來信：',
  },
  helpReceiveMail: {
    back: '← 回首頁',
    eyebrow: '使用說明',
    title: '在信件 App 收校園信箱',
    lastUpdated: '最後更新',
    s1Title: '開始之前',
    s1Intro: '頁面還在撰寫，敬請期待。',
    platformToggleLabel: '選擇平台',
    platforms: {
      android: {
        label: 'Android',
        documentTitle: '在 Android 收校園信箱 — TigerDuck',
        lede: '把臺科大校園信箱加進 Android 手機上的信件 App，就能和你其他的信箱一起收信。',
      },
      apple: {
        label: 'iPhone / iPad',
        documentTitle: '在 iPhone 收校園信箱 — TigerDuck',
        lede: '把臺科大校園信箱加進 iPhone 或 iPad 內建的「郵件」App，就能和你其他的信箱一起收信。',
      },
      other: {
        label: '其他裝置',
        documentTitle: '在其他裝置收校園信箱 — TigerDuck',
        lede: '把臺科大校園信箱加進其他裝置上的信件 App，就能和你其他的信箱一起收信。',
      },
      unknown: {
        label: '通用步驟',
        documentTitle: '在信件 App 收校園信箱 — TigerDuck',
        lede: '這個網址沒有指定平台，以下是不分平台的通用步驟；實際選單名稱請以你的信件 App 為準。',
      },
    },
  },
  helpIndex: {
    documentTitle: '其他幫助 — TigerDuck',
    back: '← 回首頁',
    eyebrow: '其他幫助',
    title: '其他幫助',
    lede: '這裡收錄了其他校園相關軟體的額外操作幫助，會陸陸續續新增更多主題。',
    topics: {
      receiveMail: {
        title: '在信件 App 收校園信箱',
        summary: '把臺科大校園信箱加進手機或電腦上的信件 App，讓校園信箱和你其他信箱收在同一個地方。',
      },
    },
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
        sol: 'Live Activity stays on your screen — even guest lectures are covered. Try skipping now.',
      },
      {
        pain: 'Last-minute Moodle homework alerts?',
        sol: 'Custom reminders that nag you like an alarm clock — until it\'s actually done.',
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
        tagline: 'Tap once. Stop getting locked out of the study room.',
        bullets: [
          'One-tap entry QR code',
          '[WIP] Study room availability',
          '[WIP] Catalog quick search',
        ],
        alt: 'Library QR code',
      },
      {
        tc: 'Grades',
        tagline: 'Not ready to look. Still not ready. Never ready.',
        bullets: [
          'Full GPA, plus department / class rank',
          'Search any course\'s grade',
          '[WIP] Graduation requirement check',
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
        d: 'Passwords are stored only on your device. TigerSync is optional and can be switched off in Settings.',
      },
      {
        t: 'No fees, no ads',
        d: 'We\'re running on instant noodles. Coffee donations are welcome.',
      },
      {
        t: 'Full source-code audit',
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
      help: 'Other help',
      privacy: 'Privacy policy',
      deleteAccount: 'Delete account',
      tigersync: 'TigerSync',
    },
    copyright: '© 2026 TigerDuck · Open Source Technology Development Research Club',
    org: 'Google Developer Groups on Campus | NTUST',
  },
  privacy: {
    documentTitle: 'Privacy Policy — TigerDuck',
    back: '← Back to home',
    eyebrow: 'Privacy',
    title: 'Privacy Policy',
    lede: 'TigerDuck keeps your NTUST password on your device. Signing in also creates an account on our server so that push notifications and TigerSync can work; what the server holds, and how it differs by distribution channel (App Store / Google Play / F-Droid), is spelled out below.',
    lastUpdated: 'Last updated',
    contactTitle: 'Contact us',
    contactPrefix: 'Questions about this privacy policy? Email us:',
    disclaimer: 'TigerDuck is built by NTUST students and is not an official NTUST project.',
    prefaceLabel: 'Preface',
    sections: [
      { n: '01', title: 'Collecting, processing, and using personal data' },
      { n: '02', title: 'Data protection' },
      { n: '03', title: 'External links' },
      { n: '04', title: 'Sharing data with third parties' },
      { n: '05', title: 'Cookies and tracking technologies' },
      { n: '06', title: 'Updates to this policy' },
      { n: '07', title: 'Push, announcements, and diagnostics (per platform)' },
      { n: '08', title: 'Pen pals' },
      { n: '09', title: 'Course evaluations' },
    ],
    bodies: {
      intro:
        'TigerDuck is built by NTUST students and treats every user\'s privacy with care. This policy explains how we collect, use, and protect your personal data. By continuing to use the app, you agree to these terms.',
      auth1:
        'The app signs in through NTUST SSO (Single Sign-On). So you do not have to sign in every time you open the app, after a successful login we **encrypt and store your student ID and password** along with the resulting access tokens in your device\'s secure storage (Keychain on Apple devices; Android Keystore-encrypted SharedPreferences on Android). These credentials are used to log in to the official NTUST, Moodle, and library endpoints. **During sign-in the app sends your student ID, the Moodle token it obtained from Moodle, and this device\'s details (device identifier, platform, app and OS version, device model) to our server (api.tigerduck.app)** to create your TigerDuck account (see below); the Apple app also sends Moodle\'s private token when it has one, while the Android app sends the Moodle token alone. The server checks with Moodle that the token belongs to that student ID and name. **Your NTUST password is never sent to our server.** You can wipe the local credentials at any time via Settings → Sign out.',
      account:
        '**Your TigerDuck account.** Signing in on the App Store or Google Play build (and on the F-Droid build, whenever our server is reachable) creates an account on our server keyed by your student ID. For that account the server keeps: your student ID and name, an **encrypted copy of your Moodle token** (so it can fetch your courses and homework on your behalf to schedule reminders and keep your devices in sync, even while the app is closed), Moodle\'s private token if the Apple app sent one (also encrypted), the credential\'s status, when it was last verified and when it was last found invalid, with the reason code for that (cleared on the next successful check), the list of devices you have signed in on, and the cloud-sync data described next. The Moodle token is encrypted at rest with rotating keys, is marked invalid as soon as Moodle rejects it, and is deleted once you have signed out on every device.',
      cloudSync:
        '**TigerSync.** TigerSync is **on by default** on the App Store and Google Play builds and can be turned off, in whole or per category, in **Settings → TigerSync**. While it is on, the following is stored on our server and shared between your signed-in devices: your timetable for each semester (course number, name, instructor, credits, classroom, weekly schedule), courses you added or hid by hand, your custom course colors and names, your homework list (including descriptions and submission status) with your done / ignored marks, your holiday reminder exceptions, and your assignment due reminder and Live Activity settings. While TigerSync is on, the app also syncs the clubs you follow, with their colors and order; from version 4.2.0 the Apple app also syncs the club activities you ignored or stopped ignoring, with their dates, your home page layout and tab bar (not on the Mac), your class table display settings, the nickname you set for yourself, and the nicknames, list groups and order you set for your pen pals (Section 08). These settings are kept until you ask us to delete your account, except that past club activity entries are dropped the next time the club settings are written, and a pen pal\'s settings are removed when the pairing ends. A change log is kept for 30 days to reconcile devices that were offline. The F-Droid build never uploads any of this. Project maintainers can inspect an account\'s synced data (except pen pal settings) and sync activity log through an internal admin portal for support and debugging; what the admin portal shows is never shared outside the project, while the data you choose to share through pen pals goes to the classmates you pair with (Section 08). In the sync activity log, each run of the server\'s own Moodle sync for you (its time, outcome and counts) is kept for 1 year, and the individual sync events (such as which device uploaded or changed what) for 90 days.',
      records:
        '**Connection and troubleshooting records.** To look into sign-in, sync and notification problems, the server also keeps these records for your account: for each device, the first and last time on each day it connected to sign in, renew its sign-in, sync or register, with that day\'s app version, build number and install source (Apple, Google Play or F-Droid), kept for 1 year; the 5-minute windows in which your account connected (only the window and the platform family; requests the app marks as background work do not count), kept for 1 year, after which only daily totals of active accounts remain; records of refused sign-ins, refused sign-in renewals and refused Moodle token updates (the kind, a reason code and the time, plus the device when it can be identified; a refused sign-in with your student ID is recorded under your account even when someone else made it), kept for 30 days; every change to a device\'s TigerSync and push switches (which switch, its new value and when), kept for 30 days; the result the app reports after a sync (from version 4.1.1; applied, or failed with a reason code), kept for 30 days; and each device\'s sign-in sessions (when each was issued, last used and revoked, and why): the app holds an access credential valid for 15 minutes and a refresh credential valid for 90 days, which is replaced each time it is used, and the server keeps only a keyed hash of the refresh credential; a session record is normally deleted 7 days after its refresh credential expires or 14 days after a newer one replaces it, and the newest one of each device is usually kept until 28 days after it ends. When a device signs out, its record is marked deleted and kept for at most 1 year (it goes sooner if another account signs in on that device, and comes back into use if the same account signs in again); a device with no valid sign-in that, in the past 7 days, has not connected or reported in at app launch, and to which the push service has accepted no standard push, is also marked deleted automatically.',
      support:
        '**Support actions by maintainers.** For support and debugging, project maintainers can, in the internal admin portal, override for a time the value the server uses for one of your devices\' TigerSync, server push or announcement push switch (the app\'s own setting stays as it is; until the app reports or changes that switch, the maintainer undoes it, or the device signs out), rerun a sync, clear stuck sync jobs, resend or test a push, end a sign-in session, remove a device, reset the Moodle sign-in, delete synced data, or end a pen pal pairing. Each action records what was done, the reason (including a written note), the values before and after, who did it and when, and is kept until your account is deleted. Separately, the admin portal\'s audit log (who did what and when, with the internal IDs of the account and device and related details, including devices the system removes automatically) is kept for 3 years, and stays until then even after the account is deleted; its record of an account deletion keeps a keyed hash in place of the student ID (so you can still ask for your deletion record later), with a receipt number, the number of devices and how many records of each kind were deleted. Maintainers may also put devices into internal groups used to send additional server notifications.',
      authReadIntro: 'Data we read includes:',
      authReadList: [
        'Student ID (used for SSO login)',
        'Timetable data (synced from the course-selection system)',
        'Homework data (synced from Moodle)',
        'Library account info (used for the entry QR code feature)',
      ],
      authDirectTitle: 'Information collected directly',
      authDirect: [
        { body: 'Student ID' },
        { body: 'NTUST portal password' },
        { body: 'Library system password' },
        { body: 'School mail password' },
      ],
      authIndirectTitle: 'Information obtained indirectly',
      authIndirect: [
        { body: 'Moodle token' },
        { body: 'Your name (from Moodle)' },
        { body: 'Moodle homework data' },
        { body: 'Historical grade transcript' },
        { body: 'Library entry QR code' },
        { body: 'Current-semester timetable (from the course-selection system)' },
      ],
      storage:
        'Your NTUST password, SSO session, library account, school mail password and messages, and grade transcript **live only on your own device**, with passwords and credentials in secure storage; school mail goes straight from your device to the school\'s mail server, never through ours. Data covered by TigerSync and the connection records (Section 01), push (Section 07) and pen pals (Section 08) is kept on our server for your account, is never sold or aggregated into a profile for any other purpose, and is deleted as described on the Delete Account page. The server takes three encrypted snapshots a day, plus a daily and a weekly encrypted full backup, kept on an off-site machine we run and on Cloudflare R2: off-site snapshots and weekly backups have a 3-year retention period and are pruned by a maintainer each month; on R2, snapshots and daily backups have a 30-day retention period, and only the latest weekly backup is kept. Deleted data is gone from the backups only once every backup holding it has been pruned. When we restore from a backup, we first delete removed accounts again from the restore log, so their data never returns to the service. Server logs record each request\'s IP address, time and URL path, along with operational and error messages (which may include your student ID, such as when a sign-in is refused, and internal IDs of your account and devices). They are kept for 1 year and used for security and debugging only.',
      external:
        'The app may link to external sites (NTUST portals, Moodle, etc.). Those sites have their own privacy policies, and TigerDuck takes no responsibility for their content.',
      thirdParty:
        'We **do not sell or rent** your personal data to anyone. We only use third-party processors as required by specific features: **Cloudflare** (network proxy and protection for api.tigerduck.app, hosting for this website and the share page, and storage for encrypted backups), **Apple APNs** (Apple push), **Google FCM** (Google Play Android push), **Firebase Analytics** (Google Play, only if you opt in) for aggregate usage analytics, **Google Analytics** on this website, and **GitHub** and **Gravatar**, from which the home page loads contributors\' avatars (see Section 05). In browsers on devices other than Apple\'s, this website loads its fonts from **Google Fonts**, so Google receives your IP address and browser information. Notification content, such as course names, classrooms and homework titles, or an announcement\'s title, summary, source link and publishing office, reaches your device through APNs or FCM. The F-Droid build uses none of APNs, FCM or Firebase and talks only to NTUST services and our own server. The pen pals feature gives the data you choose to share to the classmates you pair with, and a valid invite link shows your student ID and name to whoever holds it (Section 08). We never use your data for advertising or marketing.',
      cookies:
        'The app does not use cookies for tracking. **The Google Play build bundles the Firebase Analytics SDK**, which stays off until you enable analytics in first-time setup or in Settings; the App Store and F-Droid builds contain no analytics SDK. None of the three builds contains a crash-reporting SDK; the App Store and Google Play builds report crash diagnostics themselves, as the Diagnostics paragraphs say. This website (tigerduck.app) uses Google Analytics to count page views and download-button clicks, which sets cookies in your browser, with ad personalization turned off; pages embedded in the apps and shared class table links do not load it. The contributors list on the home page has your browser load each contributor\'s avatar straight from GitHub (github.com); for an account GitHub no longer shows, it loads one from Gravatar (gravatar.com), keyed by a SHA-256 hash of the contributor\'s commit email. Your browser makes these requests, so those services see your IP address.',
      revisions:
        'We may update this policy at any time. For material changes, we will post a notice on this page and update the "Last updated" date.',
      pushAnalyticsScope:
        'Here is what leaves your device for push, announcements, and diagnostics. The specifics vary by your device and where you installed the app.',
      pushAnalyticsPush:
        'Once you finish onboarding, iPhones, iPads and the Google Play Android build register your device with our server (**api.tigerduck.app**), usually when the platform push service (Apple APNs on Apple devices, Google FCM on Android) issues a token, **whether or not you are signed in**; an Apple device, the Mac included, also registers, possibly without a push token, when you change "Receive additional server notifications". The registration carries: the platform push token, a device identifier (a random UUID kept in the Keychain on Apple devices; on Android, an identifier derived from the Android ID; it usually survives a reinstall, but becomes a new random one when the server refuses the device secret and the device registers again), your device type (phone / tablet / Mac), the app\'s bundle ID on Apple devices, a device secret (the server keeps only its hash), and your "server push" opt-out; the server records when the device last registered. The Mac app does not use APNs. This signed-out registration currently has no deletion period: signing out or deleting your account only unlinks it from the account, a token the push service refuses is cleared from it, and the results of announcement pushes sent to this device are kept with the announcement. Once you sign in, the server creates a record of this device for your account, and links the registration above to your account when the device proves it made it (its device secret or push token matches). The account\'s device record holds the app and OS version, build number, device model, interface language (so notifications arrive in your language), the system notification permission (from version 4.1.1; allowed or denied, or provisional on Apple devices) and when it was reported, this device\'s TigerSync and announcement push switches, and when it last connected and signed in; the app also reports the list of icons its version ships, which the server keeps by platform and version only, not by device. The app sends no other personal data when it registers. A finished notification\'s record (its kind, content, scheduled and sent times, and which devices it went to with what result) is kept for 1 year from when it was created, and the result of each send through APNs or FCM (accepted or rejected, and the reason) for 14 days. A push token that has stopped working or expired, Live Activity update tokens included, is deleted 30 days later. Besides class, homework and announcement notifications, the server sends silent pushes that ask the app to sync in the background, and a notification asking you to open the app or sign in again when it can no longer reach Moodle for you or this device\'s sign-in has lapsed. You can opt out of additional server notifications any time in **Settings → TigerSync**.',
      pushAppleDevicesTitle: 'Apple Devices',
      pushAnalyticsSchedule:
        'Class and homework reminders are scheduled by the server from the timetable and homework you sync through TigerSync (Section 01). To start Live Activities while the app is closed, the app on iPhone and iPad, while Live Activities and Sync course information are on, uploads what its Live Activities will show over the next 48 hours whenever a data refresh changes it: course or homework names, classroom, instructor, times, identifiers, in-app links and display style. **Each upload replaces this device\'s schedule that has not been sent yet.** With Live Activities or Sync course information off, the app uploads an empty list, which cancels whatever the server had not yet sent to this device. Every notification record, sent or cancelled, is kept for 1 year only to look into notification problems, then deleted.',
      pushAnalyticsLiveActivity:
        'If you enable Live Activities, each running Live Activity also registers a Lock Screen update token and its content with the server, so it can update or end the countdown on your Lock Screen. A token that is replaced, expires, or that Apple reports as invalid is no longer used, and the job that ends the countdown is likewise deleted after 1 year.',
      pushAnalyticsBulletins:
        'Announcements: the app shows NTUST bulletins. If you subscribe to specific topics, your subscription rules (organizations, tags, and filters) are stored per device on our server under your account so we can send you matching announcements; the server also records which announcements matched and whether they were pushed to you, and those records are kept for a year from the match, or are deleted with the announcement if it goes first. The rules are removed together with your account data. The server has an interface that keeps read, starred and hidden marks for announcements (with when and on which device each was set) under your account if an app sends them; current apps do not send them, so which announcements you read stays on your device.',
      pushAnalyticsCourseAnnouncements:
        'Course announcements: the server keeps the list of your courses on Moodle and reads each course\'s announcements on Moodle with the Moodle token of one student in the course (possibly you); classification and extraction services we run ourselves find canceled, moved and exam changes, which once released appear on the timetable for the courses concerned. Released changes are course-level information: a signed-in app can look up the changes of any course by its course number. To do so, the app sends the course numbers it asks about with your sign-in: the courses on your timetable, on timetables you imported and on your pen pals\' timetables, also when TigerSync is off. The server uses that list only to find the matching changes and does not keep it. When the server\'s settings allow it, the whole term\'s changes can be fetched without signing in. The announcement text (and extracted content that quotes it) is cleared 1 year after the term ends; the server keeps the announcement\'s identifiers, times and classification, and the released changes.',
      pushAnalyticsWear:
        'Android Wear OS: the companion watch app mirrors your timetable from your phone and contacts the library API directly to generate your entry QR code. It does not store any additional personal data on our server.',
      pushAnalyticsDiagnostics:
        '**Diagnostics (App Store build, from version 4.1.1):** contains no analytics or crash-reporting SDK. After the app crashes, Apple provides crash diagnostics through MetricKit (possibly only at a later launch); once first-time setup is done, the app sends them to our server (**api.tigerduck.app**): the exception type, the app\'s call stack at the crash (with each binary image\'s name, offset and build ID), when it happened, the app version and build number, the OS version, the device model, and a random report ID. A report holds no error message and none of your data in the app, but it carries this device\'s identifier, signed in or not, so maintainers can find it by device. It is linked to an account only when the account it recorded at the crash is the one signed in when it is uploaded. Reports are kept for one year from the crash, used only by the maintainers for debugging, and those linked to an account are deleted with it. Other errors are written only to the system log on your device; if you chose to share analytics with app developers in your device settings, Apple also passes crash reports to us.',
      pushAndroidDevicesTitle: 'Android Devices',
      pushAnalyticsFirebase:
        '**Firebase Analytics (Google Play build, opt-in):** off by default. If you turn on analytics in first-time setup or in Settings, aggregate usage events (screen views, taps, etc.) are sent to Google for processing. It does not send your student ID, name, or any directly identifying data, and is never used for advertising.',
      pushAnalyticsDiagnosticsPlay:
        '**Diagnostics (Google Play build, from version 4.1.1):** contains no crash-reporting SDK. When the app crashes or stops responding, it keeps the diagnostics on the device; once first-time setup is done, it sends them to our server (**api.tigerduck.app**) when it starts (which may be in the background) or returns to the foreground: the exception\'s class name (for a crash in native code, the signal\'s name and code; for an unresponsive app, "ANR"), the app\'s call stack at the crash (native frames carry the library\'s file name, the function name, an offset and the library\'s build ID), when it happened, the app version and build number, the Android version, the device\'s make and model, and a random report ID. Reports of an unresponsive app need Android 11 or later, and reports of a crash in native code need Android 12 or later, both only when the system provides the diagnostics. A report holds no error message and none of your data in the app, but it carries this device\'s identifier, signed in or not, so maintainers can find it by device. It is linked to an account only when the account it recorded at the crash is the one signed in when it is uploaded. Reports are kept for one year from the crash, used only by the maintainers for debugging, and those linked to an account are deleted with it. Reports not yet sent stay on your device, at most 20 of them; the app drops any older than a year when it goes through them, and deletes them all when you sign out; a report made while signed in is never sent anonymously after sign-out. Crashes from before the update to this version are not reported. The F-Droid build collects and sends no diagnostics.',
      pushAnalyticsFdroid:
        '**F-Droid build:** bundles none of these services, has no push notifications, and never uploads your timetable or homework from the device. It still contacts our server to download announcements and the academic calendar, and signing in creates the same server account described in Section 01 (student ID, name, an encrypted Moodle token, and a record of this device) whenever our server is reachable. Once signed in, this device also reports the system notification permission (from version 4.1.1) and leaves the connection and troubleshooting records described in Section 01.',
      penPals: [
        '**Pen pals** let you and a classmate see each other\'s timetable and more. For now only the App Store build offers it, from version 4.2.0; the Android version has not been released. To pair, one student creates a one-time invite code and shares it as a link; the code works for at most 10 minutes. Another signed-in student asks to pair with it, and nothing is paired until the code\'s creator accepts. **While your invite code is still valid and no one has asked with it, anyone holding the invite link can see your student ID and name without signing in**; this stops once you take the code back, create a new one, or someone asks with it. A student who looks up or asks with the code sees your student ID and name too, and before you accept you see the requester\'s. Once paired, each of you sees the other\'s student ID and name. You can have up to 50 pen pals.',
        'Once paired, you choose for each pen pal what they can see: **timetable** (on when you pair) is the course numbers on your timetable for each term, with the colors you set, and your pen pal\'s app uses those course numbers to look up the courses from the school; **clubs** (off by default) is the clubs you follow and their colors; **homework** (off by default, and only with the timetable on) is the homework the server fetched from Moodle for you in the courses on your timetable: each assignment\'s ID, term, course number, title, its description as plain text (with images and link addresses removed, though any text visible in the original, including an address written out as text, stays), its due and cut-off times and whether it is done, but not grades, grading status, your notes, Moodle links or extensions, and not assignments you ignored or archived. The timetable and clubs come from what you synced through TigerSync, and homework is shared only while one of your devices has TigerSync on and syncs homework. While either of you has no device with TigerSync and Sync course information on, the pairing is paused: the server stops providing new timetable, club and homework data, but you both still see each other\'s student ID and name in your pen pal lists, and a timetable your pen pal\'s device already downloaded stays there; when you turn off timetable sharing, the timetable on your pen pal\'s device likewise stays.',
        'For each pairing the server keeps both accounts, when you paired and each side\'s sharing switches, until either of you ends the pairing or deletes the account; the nicknames, list groups and order you set for your pen pals sync through TigerSync (Section 01) and are removed when the pairing ends. An invite code is stored only as a hash, with who created it, who asked with it, its state and the related times: a code no one used is deleted when you create a new one, and the rest are deleted by a routine cleanup once they have been expired for 1 day. After a pairing ends, the restore log records its internal ID and the time it ended, so the pairing can be ended again after a restore from backup; invite code records that point to it are deleted by the cleanup above, and a pairing ended by a maintainer also leaves the support records described in Section 01. In the admin portal, maintainers see only whom you are paired with and since when, not nicknames, list groups, order or sharing switches.',
      ],
      courseEvaluations:
        'Course evaluations (App Store version 4.2.3 and later): the app fills in and submits evaluations directly with the school\'s system, and your answers never pass through our server. To fill in the captcha for you, the app sends the captcha image, with your sign-in, to our server, where a recognition service we host ourselves reads it. The image is discarded once read. The server keeps only your account and the time of the read, to limit each account to 20 reads in 30 days, and clears records older than 30 days the next time you use it. When the app cannot read an evaluation page (4.2.4 and later), it sends that page\'s content, with your student ID, name and the school session\'s values removed, together with your account, whether it is a midterm or final evaluation, your platform and the app version, to our server so we can correct the reading rules. These are kept for 90 days.',
    },
    footnotes: [],
  },
  deleteAccount: {
    documentTitle: 'Delete Account — TigerDuck',
    back: '← Back to home',
    eyebrow: 'Delete Account',
    title: 'Delete Account',
    lede: 'Removing the app erases everything stored on your device. The account and synced data held by the TigerDuck backend, however, are not deleted by signing out or uninstalling — you have to email us. Section 02 has the full steps; Section 04 lists what the backend holds.',
    lastUpdated: 'Last updated',
    importantLabel: 'Important',
    importantBody:
      'TigerDuck is not affiliated with National Taiwan University of Science and Technology. The dev team has no account-management privileges.',
    s1Title: 'About Account Deletion',
    s1Body:
      'TigerDuck authenticates you through NTUST SSO, but since version 2.0 signing in also creates a **TigerDuck account on our backend** (keyed by your student ID) so that push notifications and cross-device sync can work. There is no in-app button to delete that account yet — **full deletion has to be requested by email**. Section 02 has the steps; Section 04 describes what the backend holds.',
    s2Title: 'How to delete your data',
    s2Intro:
      'Local data lives on your own device and is erased when you remove the app. The synced data and account record held by the TigerDuck backend, however, are **not** deleted by signing out or uninstalling. Complete all three steps below:',
    s2Steps: [
      {
        label: 'Sign out in the app',
        body: "Go to Settings → Account and sign out. The app also asks the backend to mark this device deleted, invalidate its push token and revoke its sessions; if it is the last device you are signed in on, the backend also deletes the encrypted Moodle token. This is a best-effort request: if the device is offline at the time, that record may stay on the backend — step 3 covers it.",
      },
      {
        label: 'Remove the app',
        body: 'Once the app is removed, all local data on that device is erased automatically.',
        platforms: [
          {
            label: 'Apple',
            body: 'From the home screen, long-press TigerDuck → Remove App → Delete App',
          },
          {
            label: 'Android',
            body: 'From the app drawer, long-press TigerDuck → Uninstall',
          },
        ],
      },
      {
        label: 'Email us to request full deletion',
        body: '**Do not skip this step** — neither signing out nor uninstalling deletes the synced data or account record held by the TigerDuck backend. Email {EMAIL} with your student ID, ask us to delete all of your data, and **tell us whether you want a record of the deletion** (how many records of each kind we deleted, and how many devices were still in use at the time).',
      },
    ],
    s3Title: 'About your NTUST account',
    s3Prefix: 'To modify or delete your school account itself, contact',
    s3LinkLabel: 'the NTUST Electronic Computer Center',
    s3Suffix: ' directly. The TigerDuck team has no privileges over school accounts.',
    s4Title: 'Data held by the TigerDuck backend (account, sync, push)',
    s4Scope:
      'This section applies to the App Store and Google Play builds. **The F-Droid build never registers for push or uploads synced data**, but if you signed in while the backend was reachable it created the same account record (student ID, name, encrypted Moodle token, a device record, and connection and troubleshooting records), so the email request in Section 02 applies to it too.',
    s4Push:
      'The TigerDuck backend (**api.tigerduck.app**) may hold, for your account: your student ID, your name, an encrypted copy of your Moodle token (and, from the Apple app, Moodle\'s private token) with the credential\'s verification status, one record per device (push and Live Activity tokens, device identifier, device type and model, app and OS version, interface language, system notification permission, TigerSync and push switches, and when it last connected and signed in), the first and last time each device connected on each day with that day\'s app version, build number and install source (kept for 1 year), the 5-minute windows in which your account connected (kept for 1 year), each device\'s sign-in sessions, the data synced across your devices (timetables, hand-added or hidden courses, custom colors and names, homework and your marks, holiday reminder exceptions, reminder settings, club subscriptions, home page layout and tab bar, class table display settings, pen pal settings, and a 30-day change log), a sync activity log (each run kept for 1 year, individual events for 90 days), records of refused sign-ins and credential updates, switch changes and sync results (each kept for 30 days), notification records (kept for 1 year) and the result of each send (kept for 14 days), your announcement subscription rules and push records, pen pal pairings, records of support actions by maintainers, and (iPhone and iPad) the next 48 hours of Live Activity schedule.',
    s4SignOut:
      "**Signing out only affects the device you signed out from**: the backend marks that device deleted, revokes its sessions, and invalidates its push token; once your last device has signed out, the backend deletes the encrypted Moodle token. A device record marked deleted is kept for at most 1 year. Uninstalling without signing out stops delivery only once the push service reports the token as invalid; a device with no valid sign-in that, in the past 7 days, has not connected or reported in at app launch, and to which the push service has accepted no standard push, is also marked deleted automatically. **Neither one deletes the synced data, and neither deletes the account record (your student ID and name)** — those stay on the backend until you ask us to remove them.",
    s4Request:
      'For full deletion, email {EMAIL} with your student ID, ask us to delete all of your data, and say whether you want a record of the deletion (how many records of each kind we deleted, and how many devices were still in use at the time). We will process it as soon as we can. The server\'s encrypted backups are pruned on the schedule in Section 02 of the privacy policy: 3 years for off-site snapshots and weekly backups, 30 days for those on Cloudflare R2; deleted data is gone from the backups only once every backup holding it has been pruned. What stays after your account is deleted: the account\'s internal ID and deletion time in a restore log, so the account is deleted again first after a restore from backup; the admin portal\'s audit log (kept for 3 years), whose record of the deletion keeps a keyed hash in place of your student ID (so you can still ask for your deletion record later), with a receipt number, the number of devices, how many records of each kind were deleted and the operator\'s reason; the deletion preview and result (the account\'s internal ID, the hashed student ID, the counts and when the account was created), deleted by a routine cleanup once the preview has been expired for 1 day; server logs, pruned on their 1-year retention; a device\'s signed-out push registration, which currently has no deletion period and is only unlinked from the account, with the results of announcement pushes sent to it kept with the announcement; and crash reports not linked to the account, which carry the device identifier and are kept for 1 year from the crash.',
    s4Analytics:
      '**Firebase Analytics on the Google Play build** only runs if you enabled it in first-time setup or in Settings; usage data is processed by Google under their privacy policy, we keep no copy, and turning the setting off or removing the app stops collection. **The App Store and F-Droid builds** contain no analytics SDK. None of the three builds contains a crash-reporting SDK; the App Store and Google Play builds report crash diagnostics themselves, as the Diagnostics paragraphs say.',
    contactTitle: 'Contact us',
    contactPrefix: 'For other questions, email us:',
  },
  tigerSync: {
    documentTitle: 'TigerSync — TigerDuck',
    back: '← Back to home',
    eyebrow: 'TigerSync',
    title: 'TigerSync',
    lede: "TigerSync is TigerDuck's own backend server, and it serves the TigerDuck app only. This page covers what it is, which data uses it, why iPhone / iPad and Android need different things from it, and what it keeps for each of your devices.",
    lastUpdated: 'Last updated',
    importantLabel: 'Important',
    importantBody:
      'TigerSync is run and maintained by the TigerDuck team. It is not an NTUST system and is not hosted by the school; it serves the TigerDuck app only.',
    s1Title: 'What TigerSync is',
    s1Body: [
      "TigerSync is TigerDuck's backend server (**api.tigerduck.app**) — the service you manage in the app under Settings → TigerSync. It lets your iPhone, iPad, Mac and Android devices share one timetable and one set of homework states, delivers your notifications on time, and provides semester dates, the calendar and announcements.",
      'It **serves the TigerDuck app only**. The TigerDuck team runs it themselves; it is not an NTUST system and is not hosted by the school. Your NTUST password is never stored there — it stays on your own device.',
    ],
    s2Title: 'The three kinds of data that use TigerSync',
    s2Intro: "The app's Settings → TigerSync screen splits TigerSync into three kinds, each with its own switch:",
    s2Items: [
      {
        label: 'Essential information (Cannot be turned off)',
        body: 'Semester dates, the calendar and announcements. This one is always on, because the app cannot show any of that without it, and it only downloads from the server, never uploading your data. Announcement subscription rules belong to each device and are not synced between devices.',
      },
      {
        label: 'Sync course information',
        body: 'Your timetable, custom course colors and names, homework list and completion state, holiday reminder exceptions, and your assignment due reminder and Live Activity / Live Updates settings are uploaded and shared between your signed-in devices. Turn it off as a whole, or choose items one by one under Synced content.',
      },
      {
        label: 'Receive additional server notifications',
        body: 'Occasional extra notifications from the developers — never ads or spam. Turn it off and this device stops receiving them.',
      },
    ],
    s3Title: 'Why iPhone and iPad need Sync course information on to receive notifications, and Android does not',
    s3Intro:
      'On iPhone and iPad, **assignment due reminders** and **Live Activity** are both delivered by TigerSync, so turning Sync course information off disables them. Android handles both on the phone itself, so the switch does not affect them. The reason is what each platform lets an app do in the background:',
    s3Platforms: [
      {
        title: 'iPhone / iPad',
        body: "iOS does not let an app refresh its data in the background on a schedule; the app can only read your homework while you have it open. A reminder scheduled on the phone is therefore frozen at the last time you opened the app, and homework posted after that gets no reminder until you open it again. So TigerSync does it instead: the server fetches your latest homework from Moodle on your behalf and sends the reminder on time through Apple's push service (APNs). Live Activity works the same way — starting, updating or ending the countdown on your Lock Screen and in the Dynamic Island while the app is closed has to be done by the server, through push. All of this needs the server to know your timetable and homework, which is exactly what Sync course information uploads.",
      },
      {
        title: 'Android',
        body: 'Android lets an app wake up periodically in the background and fire alarms at set times, so assignment due reminders and Live Updates are scheduled and updated by the phone itself, without the server. They keep working on Android even with Sync course information off.',
      },
    ],
    s3Note: 'The Mac app does not receive notifications, so this difference does not apply to it.',
    s4Title: 'What TigerSync keeps for each device',
    s4Intro:
      'After onboarding, iPhones, iPads and the Google Play Android build usually leave one record per device on TigerSync once the device has a push token, and a Mac usually only once you sign in; when you sign in, that record is linked to your account. When a device signs out, the record linked to your account is marked deleted and kept for at most 1 year; the registration made while signed out currently has no deletion period.',
    s4DeviceTitle: 'For each device',
    s4Device: [
      'The device ID — the one the app shows under TigerSync Status (a random UUID kept in the Keychain on Apple devices; on Android, an identifier derived from the Android ID; it usually survives a reinstall, but becomes a new random one when the server refuses the device secret and the device registers again)',
      'Device type (phone / tablet / Mac), device model, app and OS version, and interface language (so notifications arrive in your language)',
      'The system notification permission (from version 4.1.1; allowed or denied, or provisional on Apple devices) and when it was reported',
      'Push tokens (APNs on Apple devices, FCM on the Google Play Android build), plus a Lock Screen update token while Live Activity is on',
      "This device's TigerSync switches: Sync course information and each Synced content item, Receive additional server notifications, and announcement push",
      'A history of changes to those switches (which switch, its new value and when), and the result the app reports after a sync (from version 4.1.1), each kept for 30 days',
      "This device's announcement subscription rules (organizations, tags and filters), used to push matching announcements to it; each device has its own, and they are not synced to your other devices",
      'When it last connected and last signed in',
      'The first and last time on each day it connected to sign in, renew its sign-in, sync or register, with that day\'s app version, build number and install source, kept for 1 year',
      '(iPhone and iPad only) What your Live Activities will show over the next 48 hours, used to start them while the app is closed; each upload replaces the schedule not yet sent',
    ],
    s4AccountTitle: 'For your account (shared by all your devices)',
    s4Account: [
      'Your student ID and name, an encrypted copy of your Moodle token (so the server can fetch your courses and homework on your behalf) and of the Moodle private token the Apple app sends, deleted once you have signed out on every device; and the credential\'s status, when it was last verified and when it was last found invalid, with the reason code',
      'What Sync course information uploads: your timetable for each semester, courses you added or hid by hand, custom course colors and names, your homework list (including descriptions and submission status) with done / ignored marks, holiday reminder exceptions, and your assignment due reminder and Live Activity / Live Updates settings',
      'Other settings synced while TigerSync is on: the clubs you follow, with their colors and order; and from Apple version 4.2.0, the club activities you ignored, your home page layout and tab bar, class table display settings, the nickname you set for yourself, and your pen pal settings (nicknames, list groups and order)',
      'A 30-day change log, so devices that were offline can catch up',
      'A sync activity log (when syncs ran and which device changed which mark), for support and debugging; each run of the server\'s own Moodle sync for you is kept for 1 year, and individual sync events for 90 days',
      'The 5-minute windows in which your account connected (kept for 1 year, after which only daily totals of active accounts remain), and records of refused sign-ins, refused sign-in renewals and refused Moodle token updates (kept for 30 days)',
      'Pen pal pairings and each side\'s sharing switches (see Section 08 of the privacy policy)',
    ],
    s4Note:
      'Your NTUST password, library account and grade transcript are never stored on TigerSync. TigerSync can keep read, starred and hidden marks for announcements, but current apps do not send them, so which announcements you have read stays on your device. The F-Droid build never registers for push or uploads your timetable or homework, but signing in while the server is reachable still creates the account record (student ID, name, encrypted Moodle token and a device record) along with connection and troubleshooting records.',
    s5Title: 'Removing your data from TigerSync',
    s5Prefix: 'Signing out or uninstalling the app does not delete your account or synced data on TigerSync. To have them removed, follow the steps on the',
    s5LinkLabel: 'Delete Account',
    s5Suffix: ' page and email us; we will delete your account and all of its synced data.',
    contactTitle: 'Contact us',
    contactPrefix: 'Questions about TigerSync? Email us:',
  },
  helpReceiveMail: {
    back: '← Back to home',
    eyebrow: 'Help',
    title: 'Read your school mail in a mail app',
    lastUpdated: 'Last updated',
    s1Title: 'Before you start',
    s1Intro: 'This page is still being written — check back soon.',
    platformToggleLabel: 'Choose a platform',
    platforms: {
      android: {
        label: 'Android',
        documentTitle: 'School mail on Android — TigerDuck',
        lede: 'Add your NTUST school mailbox to the mail app on your Android phone so it arrives alongside your other mail.',
      },
      apple: {
        label: 'iPhone / iPad',
        documentTitle: 'School mail on iPhone — TigerDuck',
        lede: 'Add your NTUST school mailbox to the built-in Mail app on your iPhone or iPad so it arrives alongside your other mail.',
      },
      other: {
        label: 'Other device',
        documentTitle: 'School mail on other devices — TigerDuck',
        lede: 'Add your NTUST school mailbox to the mail app on your other device so it arrives alongside your other mail.',
      },
      unknown: {
        label: 'Generic steps',
        documentTitle: 'School mail in a mail app — TigerDuck',
        lede: 'This address does not name a platform, so the steps below are the generic ones — follow the wording your own mail app uses.',
      },
    },
  },
  helpIndex: {
    documentTitle: 'Other help — TigerDuck',
    back: '← Back to home',
    eyebrow: 'Other help',
    title: 'Other help',
    lede: 'Extra guides for other campus-related apps. More topics will be added over time.',
    topics: {
      receiveMail: {
        title: 'Read your school mail in a mail app',
        summary:
          'Add your NTUST school mailbox to the mail app on your phone or computer, so it arrives alongside your other mail.',
      },
    },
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
