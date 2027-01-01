import { CONTACT_EMAIL } from './constants.ts';
import type { Doc } from './doc.ts';
import type { Locale } from './locale.ts';

const EMAIL = `[${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL})`;

export const tigerSync: Record<Locale, Doc> = {
  zh: {
    documentTitle: 'TigerSync — TigerDuck',
    title: 'TigerSync',
    lede: 'TigerSync 是 TigerDuck 的伺服器。它讓您的裝置共用同一份課表與作業，並在 App 未開啟時送出通知。',
    updated: '2026-12-30',
    sections: [
      {
        id: 'what',
        title: 'TigerSync 是什麼？',
        blocks: [
          {
            p: 'TigerSync（api.tigerduck.app）由 TigerDuck 開發團隊架設與維護，只供 TigerDuck App 使用。它不是國立臺灣科技大學的系統，也不由學校代管。',
          },
          { p: '現行版本的 App 不會將您的校務系統密碼、圖書館密碼、信箱密碼與歷年成績傳送到 TigerSync。' },
        ],
      },
      {
        id: 'uses',
        title: '哪些功能會使用 TigerSync？',
        blocks: [
          { p: '您可以在 App 的「設定 → TigerSync」管理下列項目：' },
          {
            head: ['項目', '可否關閉'],
            rows: [
              { what: '取得必要資訊', detail: '學期日期、行事曆與公告，由伺服器下載', value: '不可關閉' },
              {
                what: '同步課程資訊',
                detail: '在您登入的裝置之間同步課表、作業與提醒設定',
                value: '可關閉，或在「同步內容」逐項選擇',
              },
              { what: '接收額外伺服器推播', detail: '開發團隊不定期發送的通知，不含廣告', value: '可關閉' },
            ],
          },
          { p: 'Mac 版本不接收通知。F-Droid 版本不接收推播，也不同步課程資訊。' },
        ],
      },
      {
        id: 'platforms',
        title: '為什麼 iPhone 與 iPad 需要開啟同步，Android 不需要？',
        blocks: [
          { p: 'iPhone 與 iPad 上的作業到期提醒與即時動態由 TigerSync 送出，關閉「同步課程資訊」後便無法使用。Android 由手機自行處理，不受影響。' },
          { h: 'iPhone 與 iPad' },
          { label: '作業提醒在 iPhone 與 iPad 上的路徑', flow: ['Moodle', 'TigerSync', 'Apple 推播服務', '您的 iPhone 或 iPad'] },
          {
            p: 'iOS 不保證 App 能在背景定時更新。若由裝置自行安排提醒，上次開啟 App 之後才出現的作業就不會有提醒。因此由 TigerSync 向 Moodle 取得最新的作業，再透過 Apple 的推播服務送出提醒，並在 App 未開啟時啟動與結束即時動態。',
          },
          { h: 'Android' },
          { label: '作業提醒在 Android 上的路徑', flow: ['Moodle', '您的 Android 手機'] },
          { p: 'Android 允許 App 在背景定期執行，並在指定時間觸發鬧鐘，因此作業到期提醒與即時更新都由手機自行安排。' },
        ],
      },
      {
        id: 'data',
        title: 'TigerSync 保存哪些資料？',
        blocks: [
          {
            wide: true,
            head: ['資料', '內容'],
            rows: [
              { what: '帳號', value: '學號、姓名與加密的 Moodle Token' },
              { what: '裝置', value: '裝置識別碼、類型與型號、App 與系統版本、推播 Token，以及各項開關與公告訂閱條件' },
              { what: '同步的資料', value: '課表、作業、社團與設定' },
              { what: '紀錄', value: '連線與登入、同步活動、通知與閃退報告' },
            ],
          },
          {
            p: '各平台傳送的資料不同。完整的項目、用途與保存期限，請見[隱私權政策](/privacy-policy#collect)。',
          },
        ],
      },
      {
        id: 'remove',
        title: '如何刪除 TigerSync 上的資料？',
        blocks: [
          {
            p: '您的所有裝置都關閉「同步課程資訊」後，伺服器會刪除您的課表與作業（作業另須關閉作業到期提醒），其他設定則會保留。若您在初次設定時就關閉 TigerSync，伺服器在收到這項設定之前已保存的課程與作業不會自動刪除，請來信要求刪除。登出或移除 App 不會刪除帳號與同步的資料；如欲全部刪除，請依[刪除帳號](/delete-account)的說明提出要求。',
          },
        ],
      },
      {
        id: 'contact',
        title: '聯絡我們',
        blocks: [{ p: `對 TigerSync 有任何疑問，請來信 ${EMAIL}。` }],
      },
    ],
  },
  en: {
    documentTitle: 'TigerSync — TigerDuck',
    title: 'TigerSync',
    lede: 'TigerSync is TigerDuck’s server. It lets your devices share one class table and homework list, and sends notifications while the app is closed.',
    updated: '2026-12-30',
    sections: [
      {
        id: 'what',
        title: 'What is TigerSync?',
        blocks: [
          {
            p: 'TigerSync (api.tigerduck.app) is run and maintained by the TigerDuck development team and serves only the TigerDuck apps. It is not a system of the National Taiwan University of Science and Technology and is not hosted by the school.',
          },
          { p: 'Current versions of the app never send your school system password, library password, mail password or grades to TigerSync.' },
        ],
      },
      {
        id: 'uses',
        title: 'Which features use TigerSync?',
        blocks: [
          { p: 'You can manage the following in the app under Settings → TigerSync:' },
          {
            head: ['Item', 'Can it be turned off?'],
            rows: [
              { what: 'Essential information', detail: 'Term dates, calendar and announcements, downloaded from the server', value: 'No' },
              {
                what: 'Sync course information',
                detail: 'Syncs your class table, homework and reminder settings between the devices you are signed in on',
                value: 'Yes, or choose item by item under “Synced content”',
              },
              { what: 'Receive additional server notifications', detail: 'Notifications the development team sends from time to time, without advertising', value: 'Yes' },
            ],
          },
          { p: 'The Mac version receives no notifications. The F-Droid version receives no pushes and does not sync course information.' },
        ],
      },
      {
        id: 'platforms',
        title: 'Why do iPhone and iPad need sync on, while Android does not?',
        blocks: [
          { p: 'On iPhone and iPad, assignment due reminders and Live Activity are sent by TigerSync, so they stop working when “Sync course information” is off. On Android the phone handles them itself, so nothing changes.' },
          { h: 'iPhone and iPad' },
          { label: 'The way of a homework reminder on iPhone and iPad', flow: ['Moodle', 'TigerSync', 'Apple’s push service', 'Your iPhone or iPad'] },
          {
            p: 'iOS does not guarantee that an app can update in the background on a schedule. If the device planned the reminders itself, homework that appeared after you last opened the app would have none. So TigerSync gets the latest homework from Moodle and sends the reminders through Apple’s push service, and it starts and ends Live Activities while the app is closed.',
          },
          { h: 'Android' },
          { label: 'The way of a homework reminder on Android', flow: ['Moodle', 'Your Android phone'] },
          { p: 'Android lets an app run in the background regularly and set alarms for an exact time, so the phone plans assignment due reminders and Live Updates by itself.' },
        ],
      },
      {
        id: 'data',
        title: 'What data does TigerSync store?',
        blocks: [
          {
            wide: true,
            head: ['Data', 'What it contains'],
            rows: [
              { what: 'Account', value: 'Student ID, name and encrypted Moodle token' },
              { what: 'Devices', value: 'Device identifier, type and model, app and system versions, push token, and the switches and announcement rules of each device' },
              { what: 'Synced data', value: 'Class table, homework, clubs and settings' },
              { what: 'Records', value: 'Connections and sign-ins, sync activity, notifications and crash reports' },
            ],
          },
          {
            p: 'Each platform sends different data. For every item, its purpose and how long it is kept, see the [privacy policy](/privacy-policy#collect).',
          },
        ],
      },
      {
        id: 'remove',
        title: 'How can you delete your data on TigerSync?',
        blocks: [
          {
            p: 'Once all your devices have “Sync course information” off, the server deletes your class table and homework (for homework, assignment due reminders must be off too) and keeps the other settings. If you turned TigerSync off during first-time setup, courses and homework the server stored before it received that setting are not deleted automatically; email us to have them deleted. Signing out or removing the app does not delete your account or synced data; to delete everything, send a request as described in [Delete Account](/delete-account).',
          },
        ],
      },
      {
        id: 'contact',
        title: 'Contact us',
        blocks: [{ p: `If you have any questions about TigerSync, email ${EMAIL}.` }],
      },
    ],
  },
};
