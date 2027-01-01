import { CONTACT_EMAIL } from './constants.ts';
import type { Doc } from './doc.ts';
import type { Locale } from './locale.ts';

const EMAIL = `[${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL})`;

/** The Terms of Service, one for every platform and this website. */
export const terms: Record<Locale, Doc> = {
  zh: {
    documentTitle: '服務條款 — TigerDuck',
    title: '服務條款',
    lede: '使用 TigerDuck 前，請先閱讀本條款。',
    updated: '2027-01-01',
    sections: [
      {
        id: 'scope',
        title: '適用範圍',
        blocks: [
          { p: '本條款適用於 TigerDuck 的各平台應用程式、本網站，以及應用程式所使用的伺服器 api.tigerduck.app（合稱「本服務」），由 TigerDuck 開發團隊（「我們」）提供。使用本服務，即表示您同意本條款；若不同意，請勿使用。' },
          { p: 'TigerDuck 由國立臺灣科技大學的學生開發，並非學校的官方服務，學校對本服務不負責任。' },
          { p: '我們如何處理個人資料，請見[隱私權政策](/privacy-policy)。' },
        ],
      },
      {
        id: 'account',
        title: '您的帳號',
        blocks: [
          {
            ul: [
              '請只以您本人的學校帳號登入，並妥善保管您的密碼與裝置。',
              '您使用學校的系統時，仍須遵守學校的規定。',
              '若發現帳號遭他人使用，請變更學校的密碼，並來信告訴我們。',
              '您可以隨時停止使用，並依[刪除帳號](/delete-account)的說明要求刪除伺服器上的資料。',
            ],
          },
        ],
      },
      {
        id: 'use',
        title: '使用規範',
        blocks: [
          { p: '使用本服務時，您不得：' },
          {
            ul: [
              '以他人的身分登入，或未經同意取得、公開他人的資料，包括他人分享給您的課表與聯絡方式',
              '干擾或攻擊本服務或學校的系統，或規避其安全措施與使用限制',
              '以自動化方式大量發送要求，或利用本服務騷擾他人',
              '將本服務用於違反法律的用途',
            ],
          },
          { p: '違反上述規定時，我們可以限制或停止您使用本服務的全部或一部分。' },
        ],
      },
      {
        id: 'accuracy',
        title: '內容的正確性',
        blocks: [
          { p: '課表、作業、成績、公告與停課等資訊取自學校的系統，可能延遲、缺漏或有誤；公告的摘要與課程異動由電腦自動產生，也可能出錯。**重要事項，例如考試時間、作業期限與成績，請以學校的公告與系統為準。**' },
          { p: '提醒與通知可能因網路、裝置設定或系統限制而延遲或未送達，請勿將其作為唯一的依據。' },
        ],
      },
      {
        id: 'third-parties',
        title: '第三方服務',
        blocks: [
          { p: '本服務會連線到學校的系統，也可能搭配第三方的服務使用，例如 App Store、Google Play，以及您裝置上的 Siri 或 Gemini 等助理。這些服務適用各自的條款，其運作與內容由各該提供者負責。助理的回答由助理產生，可能與 TigerDuck 顯示的內容不同。' },
        ],
      },
      {
        id: 'license',
        title: '智慧財產權',
        blocks: [
          { p: '應用程式的原始碼依 AGPL-3.0 授權條款公開，您可以依該授權使用、修改與散布；本條款不限制該授權給您的權利。TigerDuck 的名稱與圖示不在該授權範圍內。' },
          { p: '學校與課程的內容，權利屬於各該權利人。' },
        ],
      },
      {
        id: 'liability',
        title: '免責與責任限制',
        blocks: [
          { p: '本服務免費提供，並以「現狀」為準。我們會盡力維護，但不保證本服務不中斷、沒有錯誤，或符合您的特定需求。' },
          { p: '在法律允許的範圍內，對於因使用或無法使用本服務所生的損害，我們不負賠償責任。因我們的故意或重大過失所生的損害，以及法律不允許排除或限制的責任，不在此限。' },
        ],
      },
      {
        id: 'changes',
        title: '服務與條款的變更',
        blocks: [
          { p: '我們可能新增、變更或停止本服務的功能。若要停止整個服務，我們會盡可能事先在應用程式或本網站公告。' },
          { p: '我們可能修改本條款。新版本會公布在本頁並更新日期；重大變更會另行說明。變更生效後繼續使用本服務，即表示您同意新的條款。' },
        ],
      },
      {
        id: 'law',
        title: '準據法與聯絡方式',
        blocks: [
          { p: '本條款以中華民國法律為準據法。因本條款所生的爭議，以臺灣臺北地方法院為第一審管轄法院，但不影響法律為消費者規定的管轄法院。' },
          { p: '本條款以中文版為準，其他語言的版本僅供參考。' },
          { p: `如有任何問題，請寄信到 ${EMAIL}。` },
        ],
      },
    ],
  },
  en: {
    documentTitle: 'Terms of Service — TigerDuck',
    title: 'Terms of Service',
    lede: 'Please read these terms before you use TigerDuck.',
    updated: '2027-01-01',
    sections: [
      {
        id: 'scope',
        title: 'What these terms cover',
        blocks: [
          { p: 'These terms apply to the TigerDuck apps on every platform, to this website, and to the server api.tigerduck.app that the apps use (together, the “Service”), provided by the TigerDuck development team (“we” or “us”). By using the Service you agree to these terms; if you do not agree, please do not use it.' },
          { p: 'TigerDuck is developed by students of the National Taiwan University of Science and Technology. It is not an official service of the university, and the university is not responsible for it.' },
          { p: 'For how we handle personal data, see the [privacy policy](/privacy-policy).' },
        ],
      },
      {
        id: 'account',
        title: 'Your account',
        blocks: [
          {
            ul: [
              'Sign in only with your own school account, and keep your password and devices safe.',
              'The university’s rules still apply when you use its systems.',
              'If someone else has used your account, change your school password and email us.',
              'You can stop using the Service at any time, and ask us to delete your data on the server as described in [Delete Account](/delete-account).',
            ],
          },
        ],
      },
      {
        id: 'use',
        title: 'Acceptable use',
        blocks: [
          { p: 'When you use the Service, you must not:' },
          {
            ul: [
              'sign in as someone else, or obtain or publish other people’s data without their consent, including class tables and contact details they shared with you',
              'disrupt or attack the Service or the university’s systems, or get around their security measures or usage limits',
              'send large numbers of automated requests, or use the Service to harass others',
              'use the Service for anything unlawful',
            ],
          },
          { p: 'If you break these rules, we may limit or end your use of all or part of the Service.' },
        ],
      },
      {
        id: 'accuracy',
        title: 'Accuracy of the content',
        blocks: [
          { p: 'Class tables, homework, grades, announcements and canceled classes come from the university’s systems and may be late, incomplete or wrong; announcement summaries and course changes are produced automatically and may contain mistakes. **For anything important, such as exam times, homework deadlines and grades, rely on the university’s announcements and systems.**' },
          { p: 'Reminders and notifications may be late or not arrive because of the network, your device’s settings or system limits, so please do not rely on them alone.' },
        ],
      },
      {
        id: 'third-parties',
        title: 'Third-party services',
        blocks: [
          { p: 'The Service connects to the university’s systems and can be used with third-party services, such as the App Store, Google Play, and assistants on your device such as Siri or Gemini. Their own terms apply to them, and their providers are responsible for how they work and what they say. An assistant writes its own answers, which may differ from what TigerDuck shows.' },
        ],
      },
      {
        id: 'license',
        title: 'Intellectual property',
        blocks: [
          { p: 'The source code of the apps is public under the AGPL-3.0 license, and you may use, modify and distribute it under that license; nothing in these terms limits the rights it gives you. The TigerDuck name and icon are not covered by it.' },
          { p: 'Content from the university and its courses belongs to its respective owners.' },
        ],
      },
      {
        id: 'liability',
        title: 'Disclaimer and limitation of liability',
        blocks: [
          { p: 'The Service is free of charge and provided “as is”. We do our best to maintain it, but we do not guarantee that it will be uninterrupted, free of errors or fit for a particular need of yours.' },
          { p: 'To the extent the law allows, we are not liable for damage arising from using the Service or from being unable to use it. This does not apply to damage caused by our intent or gross negligence, or to any liability that the law does not allow to be excluded or limited.' },
        ],
      },
      {
        id: 'changes',
        title: 'Changes to the Service and these terms',
        blocks: [
          { p: 'We may add, change or end features of the Service. If we end the whole Service, we will announce it in the apps or on this website beforehand where possible.' },
          { p: 'We may revise these terms. The new version is published on this page with a new date, and material changes are explained. If you keep using the Service after a change takes effect, you agree to the new terms.' },
        ],
      },
      {
        id: 'law',
        title: 'Governing law and contact',
        blocks: [
          { p: 'These terms are governed by the laws of the Republic of China (Taiwan). The Taiwan Taipei District Court is the court of first instance for disputes arising from them, without affecting any court the law provides for consumers.' },
          { p: 'The Chinese version of these terms prevails; versions in other languages are for reference only.' },
          { p: `If you have any questions, please email ${EMAIL}.` },
        ],
      },
    ],
  },
};
