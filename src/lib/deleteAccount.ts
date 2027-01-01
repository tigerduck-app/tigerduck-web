import { CONTACT_EMAIL } from './constants.ts';
import type { Doc } from './doc.ts';
import type { Locale } from './locale.ts';

const EMAIL = `[${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL})`;

const mail = (subject: string, body: string) =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const deleteAccount: Record<Locale, Doc> = {
  zh: {
    documentTitle: '刪除帳號 — TigerDuck',
    title: '刪除帳號',
    lede: '登出或移除 App 時，不會自動刪除伺服器上的 TigerDuck 帳號。',
    updated: '2027-01-01',
    sections: [
      {
        id: 'request',
        title: '要求刪除帳號',
        blocks: [
          { p: `請寄信到 ${EMAIL}，並說明：` },
          { ul: ['您的學號', '內容要求「刪除帳號與所有資料」', '是否需要「刪除的紀錄」（各類資料的數量），預設「否」'] },
          { p: '請以您的校園信箱寄出，以便我們確認您的身分。所有平台的版本皆適用，包括 F-Droid 版本。' },
          {
            action: '撰寫刪除要求',
            to: mail('要求刪除 TigerDuck 帳號', '學號：\n\n我要求刪除我的 TigerDuck 帳號與所有資料。\n\n是否需要刪除的紀錄：否'),
          },
        ],
      },
      {
        id: 'device',
        title: '清除裝置上的資料',
        blocks: [
          { p: '請先登出，再移除 App。只移除 App 時，Apple 裝置的系統可能仍保留鑰匙圈中的項目。' },
          {
            ol: [
              '前往「設定 → 帳號」，分別登出校務系統、圖書館系統與信箱。Mac 版本只需登出校務系統。',
              '在您使用的每台裝置上移除 App。',
            ],
          },
          {
            wide: true,
            head: ['裝置', '移除方式'],
            rows: [
              { what: 'iPhone、iPad', value: '長按 TigerDuck 圖示 → 移除 App → 刪除 App' },
              { what: 'Mac', value: '從「應用程式」檔案夾將 TigerDuck 移到垃圾桶' },
              { what: 'Android', value: '長按 TigerDuck 圖示 → 解除安裝' },
            ],
          },
          { p: '您自行匯出或下載的檔案，須另外刪除。' },
        ],
      },
      {
        id: 'deleted',
        title: '會刪除的資料',
        blocks: [
          { p: '確認身分後，我們會刪除您的帳號，以及與帳號連結的下列資料：' },
          {
            ul: [
              '學號、姓名、Moodle 使用者編號與 Moodle Token',
              '所有裝置的紀錄、登入工作階段、連線紀錄與推播 Token',
              '同步的資料，包括課表、作業、社團與設定',
              '通知紀錄與公告訂閱條件',
              '筆友配對與分享設定',
              '連結到帳號的閃退報告與教學評量回報',
            ],
          },
        ],
      },
      {
        id: 'kept',
        title: '刪除後仍會保留的資料',
        blocks: [
          {
            head: ['資料', '保存期限'],
            rows: [
              { what: '伺服器備份', value: '異地的快照與每週備份 3 年；Cloudflare R2 上的快照與每日備份 30 天，每週備份僅保留最新一份' },
              { what: '已刪除帳號的清單', detail: '僅含內部編號與刪除時間，避免從備份還原時恢復您的帳號', value: '沒有刪除期限' },
              { what: '管理後台的稽核紀錄', detail: '以雜湊值代替您的學號，讓您日後仍可索取刪除紀錄', value: '3 年' },
              { what: '伺服器日誌', value: '1 年' },
              { what: '未登入時的裝置登記', detail: '僅解除與帳號的連結', value: '目前沒有刪除期限' },
              { what: '沒有連結到帳號的閃退報告', value: '自閃退起 1 年' },
              { what: '與您有關的檢舉，以及停止新增筆友的紀錄', value: '1 年' },
              { what: '其他使用者封鎖您的紀錄', value: '至對方解除封鎖或刪除帳號為止' },
            ],
          },
          { p: '各項資料的完整說明，請見[隱私權政策](/privacy-policy)。' },
        ],
      },
      {
        id: 'sign-out',
        title: '只登出會發生什麼事？',
        blocks: [
          {
            p: '登出校務系統時，伺服器會移除這台裝置的登入，並停止推送與帳號有關的通知；您在所有裝置都登出後，伺服器會刪除 Moodle Token。**帳號與同步的資料會繼續保留，直到您要求刪除為止。**',
          },
          { p: '登出時若沒有網路連線，伺服器可能不會立即收到。' },
        ],
      },
      {
        id: 'school',
        title: '學校帳號',
        blocks: [
          {
            p: '刪除 TigerDuck 帳號不影響您的校務系統、Moodle、圖書館與校園信箱帳號。TigerDuck 與國立臺灣科技大學沒有隸屬關係，無法管理學校的帳號；如需協助，請洽[國立臺灣科技大學電子計算機中心](https://www.cc.ntust.edu.tw/)。',
          },
        ],
      },
    ],
  },
  en: {
    documentTitle: 'Delete Account — TigerDuck',
    title: 'Delete Account',
    lede: 'Signing out or removing the app does not automatically delete your TigerDuck account on the server.',
    updated: '2027-01-01',
    sections: [
      {
        id: 'request',
        title: 'Request deletion',
        blocks: [
          { p: `Send an email to ${EMAIL} and include:` },
          { ul: ['your student ID', 'a request to “delete my account and all of its data”', 'whether you want a “record of the deletion” (how many items of each kind); the default is “no”'] },
          { p: 'Please send it from your school mail address so that we can verify your identity. This applies to the versions for every platform, including F-Droid.' },
          {
            action: 'Write the request',
            to: mail('Request to delete my TigerDuck account', 'Student ID: \n\nPlease delete my TigerDuck account and all of its data.\n\nDo you want a record of the deletion: No'),
          },
        ],
      },
      {
        id: 'device',
        title: 'Clear the data on your devices',
        blocks: [
          { p: 'Sign out first, then remove the app. If you only remove the app, the system on an Apple device may keep its Keychain items.' },
          {
            ol: [
              'Go to Settings → Account and sign out of the school system, the library system and mail separately. On the Mac there is only the school system.',
              'Remove the app from every device you use.',
            ],
          },
          {
            wide: true,
            head: ['Device', 'How to remove the app'],
            rows: [
              { what: 'iPhone, iPad', value: 'Touch and hold the TigerDuck icon → Remove App → Delete App' },
              { what: 'Mac', value: 'Move TigerDuck from the Applications folder to the Trash' },
              { what: 'Android', value: 'Touch and hold the TigerDuck icon → Uninstall' },
            ],
          },
          { p: 'Files you exported or downloaded have to be deleted separately.' },
        ],
      },
      {
        id: 'deleted',
        title: 'What is deleted',
        blocks: [
          { p: 'Once we have verified your identity, we delete your account and the following data linked to it:' },
          {
            ul: [
              'your student ID, name, Moodle user number and Moodle token',
              'the records, sign-in sessions, connection records and push tokens of all your devices',
              'synced data, including your class table, homework, clubs and settings',
              'notification records and announcement subscription rules',
              'pen pal pairings and sharing settings',
              'crash reports and course evaluation reports linked to your account',
            ],
          },
        ],
      },
      {
        id: 'kept',
        title: 'What remains after the deletion',
        blocks: [
          {
            head: ['Data', 'Kept for'],
            rows: [
              { what: 'Server backups', value: 'Off-site snapshots and weekly backups for 3 years; on Cloudflare R2, snapshots and daily backups for 30 days and only the latest weekly backup' },
              { what: 'List of deleted accounts', detail: 'Only the internal number and the time of deletion, so that restoring a backup does not bring your account back', value: 'No deletion period' },
              { what: 'Audit log of the admin portal', detail: 'Holds a hash in place of your student ID, so that you can still ask for the deletion record later', value: '3 years' },
              { what: 'Server logs', value: '1 year' },
              { what: 'Device registration without signing in', detail: 'Only unlinked from your account', value: 'Currently no deletion period' },
              { what: 'Crash reports not linked to an account', value: '1 year from the crash' },
              { what: 'Reports that involve you, and records of you being stopped from adding pen pals', value: '1 year' },
              { what: 'Other users’ records of having blocked you', value: 'Until they unblock you or delete their account' },
            ],
          },
          { p: 'For a full description of each kind of data, see the [privacy policy](/privacy-policy).' },
        ],
      },
      {
        id: 'sign-out',
        title: 'What happens if you only sign out?',
        blocks: [
          {
            p: 'When you sign out of the school system, the server removes this device’s sign-in and stops sending it notifications about your account; once you have signed out on every device, it deletes your Moodle token. **Your account and synced data remain until you ask us to delete them.**',
          },
          { p: 'If there is no network connection when you sign out, the server may not be told right away.' },
        ],
      },
      {
        id: 'school',
        title: 'Your school account',
        blocks: [
          {
            p: 'Deleting your TigerDuck account does not affect your school system, Moodle, library or school mail accounts. TigerDuck is not affiliated with the National Taiwan University of Science and Technology and cannot manage school accounts; for help, contact the [NTUST Computer Center](https://www.cc.ntust.edu.tw/).',
          },
        ],
      },
    ],
  },
};
