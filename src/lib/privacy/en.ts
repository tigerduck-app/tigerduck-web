import { CONTACT_EMAIL, DISCORD_LINK } from '../constants.ts';
import type { DocSection } from '../doc.ts';
import type { PolicyPlatform } from './platforms.ts';
import { on } from './platforms.ts';

const EMAIL = `[${CONTACT_EMAIL}](mailto:${CONTACT_EMAIL})`;
const DISCORD = `[Discord](https://tigerduck.app${DISCORD_LINK})`;

const PRODUCT: Record<Exclude<PolicyPlatform, 'web'>, string> = {
  ios: 'the TigerDuck app for iPhone, iPad and Apple Watch on the App Store',
  macos: 'the TigerDuck app for Mac on the App Store',
  android: 'the TigerDuck app for Android and Wear OS on Google Play',
  fdroid: 'the TigerDuck app for Android on F-Droid',
};

const CONTROLLER: DocSection = {
  id: 'controller',
  title: 'Who is responsible for your data?',
  blocks: [
    { p: 'The TigerDuck development team operates the Service and is responsible for collecting, processing and using the personal data described in this policy.' },
    { ul: ['Name: TigerDuck development team', `Email: ${EMAIL}`] },
    { p: 'For questions about the protection of your personal data, or to exercise your rights, please contact us at the email address above.' },
  ],
};

/** What Article 8 of the Personal Data Protection Act asks to be told, in one place. */
function notice(rows: { purpose: string; categories: string; recipients: string; refusal: string }): DocSection {
  return {
    id: 'notice',
    title: 'Notice under the Personal Data Protection Act',
    blocks: [
      { p: 'As Article 8 of the Personal Data Protection Act requires, we inform you of the following:' },
      {
        wide: true,
        head: ['Item', 'Content'],
        rows: [
          { what: 'Collected by', value: 'The TigerDuck development team' },
          { what: 'Purpose', value: rows.purpose },
          { what: 'Categories', value: rows.categories },
          { what: 'Period of use', value: 'For the periods listed under [How long is your data kept?](#retention)' },
          { what: 'Area of use', value: 'The Republic of China (Taiwan), and wherever the third parties below process data' },
          { what: 'Recipients', value: rows.recipients },
          { what: 'Manner of use', value: 'Collected, processed and used within the purpose above, by automated or other means' },
          { what: 'Your rights', value: 'See [What rights do you have over your data?](#rights)' },
          { what: 'If you do not provide it', value: rows.refusal },
        ],
      },
    ],
  };
}

const RIGHTS: DocSection = {
  id: 'rights',
  title: 'What rights do you have over your data?',
  blocks: [
    { p: 'Under Article 3 of the Personal Data Protection Act of the Republic of China (Taiwan), you have the following rights over your personal data. They cannot be waived in advance or limited by a separate agreement:' },
    { ul: ['to inquire about and review your data', 'to request a copy of your data', 'to supplement or correct your data', 'to demand that its collection, processing or use stop', 'to have your data deleted'] },
    {
      p: `Send your request by email to ${EMAIL}. We will first verify your identity. Under Article 13 of the Act, we decide within 15 days on a request to inquire about, review or copy your data, and within 30 days on a request to supplement, correct or delete it or to stop its collection, processing or use. Either period may be extended where the law allows, and we will then tell you why.`,
    },
  ],
};

const CHILDREN: DocSection = {
  id: 'children',
  title: 'How is children’s privacy protected?',
  blocks: [
    {
      p: `The Service is designed for students of the National Taiwan University of Science and Technology and is not directed at children. We do not deliberately collect personal data from children. If you find that a child has given us personal data, please email ${EMAIL} and we will delete it.`,
    },
  ],
};

const BREACH: DocSection = {
  id: 'breach',
  title: 'What will we do if there is a data breach?',
  blocks: [
    { p: 'If personal data is stolen, disclosed, altered or otherwise compromised, we will notify the affected users by appropriate means once the facts have been established, as the Personal Data Protection Act requires, and explain what happened and what we have done about it.' },
  ],
};

const CHANGES: DocSection = {
  id: 'changes',
  title: 'How will you be told about changes to this policy?',
  blocks: [
    { p: 'We may revise this policy when features or laws change. The revised version is published on this page with a new effective date at the top, and material changes are described on this page.' },
    { p: 'Every earlier version of this policy can be read in this website’s [public source code repository](https://github.com/tigerduck-app/tigerduck-web/commits/main).' },
  ],
};

function contact(app: boolean): DocSection {
  return {
    id: 'contact',
    title: 'How can you contact us?',
    blocks: [
      { p: `If you have any questions about this policy or how we handle data, please email ${EMAIL}.` },
      {
        p: app
          ? `We use what you provide when you email us, fill in the feedback form or join the ${DISCORD} community only to reply to you and to improve the Service, and keep it until it is no longer needed; you can ask us to delete it at any time.`
          : `We use what you provide when you email us, fill in the feedback form or join the ${DISCORD} community only to reply to you and to improve our services, and keep it until it is no longer needed; you can ask us to delete it at any time.`,
      },
    ],
  };
}

function app(platform: Exclude<PolicyPlatform, 'web'>): DocSection[] {
  const ios = platform === 'ios';
  const mac = platform === 'macos';
  const play = platform === 'android';
  const fdroid = platform === 'fdroid';
  const apple = ios || mac;
  const android = play || fdroid;
  /** Uploads the student's courses and homework. */
  const sync = !fdroid;
  /** Receives pushes. */
  const push = ios || play;
  /** Has the library, school mail, the in-app browser and course evaluations. */
  const handheld = !mac;
  const watch = ios ? 'Apple Watch' : 'Wear OS watch';

  return [
    {
      id: 'scope',
      title: 'What does this policy cover?',
      blocks: [
        {
          p: `This privacy policy applies to ${PRODUCT[platform]} (the “App”) and to the server api.tigerduck.app that the App uses (the “Server”), which is operated by the TigerDuck development team (“we” or “us”). Together they are the “Service”.`,
        },
        {
          p: 'The App is developed by students of the National Taiwan University of Science and Technology (“NTUST”) and its source code is public under the AGPL-3.0 license. It is not an official NTUST project.',
        },
        {
          p: 'The versions for other platforms and this website process different data and have their own terms. Use the menu at the top of the page to switch between them.',
        },
      ],
    },
    CONTROLLER,
    notice({
      purpose: `Information and communication services (135) and information and database management (136): providing your class table, homework${push ? ', notifications' : ''}${sync ? ' and sync between devices' : ' and announcements'}, and maintaining and improving the Service`,
      categories: `Identifying data (C001): student ID, name, Moodle user number, device identifier${push ? ', push token' : ''} and IP address. School records (C051): courses${apple ? ', department' : ''} and homework. Other: Moodle token, device information, connection and sign-in records${sync ? ', sync records, crash diagnostics, synced settings and clubs, pen pal pairings' : ''}${push ? ', notification records and announcement rules' : ''}`,
      recipients: `The TigerDuck development team, [third-party services](#third-parties), and the people you choose to share with`,
      refusal: `You choose whether to provide your student ID, name and school data; none of it is sent unless you sign in${push ? `. The device identifier and push token are sent automatically after you finish first-time setup${ios ? ' or allow notifications' : ''}, your IP address with every connection, and crash diagnostics cannot be turned off separately` : sync ? '. Your IP address and crash diagnostics are sent automatically and cannot be turned off separately' : '. Your IP address is sent automatically with every connection'}. Without signing in to the school system, features such as the class table, homework and grades are not available${sync ? `; with “Sync course information” off, your devices do not sync${mac ? ' and pen pals receive no new data' : ''}` : ''}${ios ? ' and assignment due reminders, Live Activity and pen pals do not work' : play ? ' and pen pals do not work' : ''}${handheld ? '. The library, school mail and each device permission affect only their own features' : ''}`,
    }),
    {
      id: 'collect',
      title: 'What data do we collect, and how is it used?',
      blocks: [
        { h: 'Account and school data' },
        {
          head: ['Data and purpose', 'Where it is stored'],
          rows: [
            { what: 'Student ID', detail: 'Signs you in to the school’s systems and identifies your account on the Server', value: 'Your device and the Server' },
            { what: 'School system password', detail: 'Signs you in to the school’s single sign-on (SSO) and Moodle', value: 'Your device only' },
            { what: 'Name', detail: `Obtained when the Server confirms your identity with Moodle; shown on your account${ios || play ? ' and in the pen pals feature' : ''}`, value: 'Your device and the Server' },
            { what: 'Moodle user number', detail: `Obtained when the Server confirms your identity with Moodle${fdroid ? '' : '; used to show your Moodle picture in the pen pals feature'}`, value: 'The Server' },
            {
              what: 'Moodle token',
              detail: 'An access credential issued by Moodle, used to read your courses and homework',
              value: 'Your device and the Server (encrypted)',
            },
            {
              what: 'Class table and homework',
              detail: 'Read from the school’s course selection system and Moodle',
              value: sync ? 'Your device; also the Server while TigerSync is on (for the exception, see “Data synced by TigerSync” below)' : 'Your device only (for the exception, see “A brief read after sign-in” below)',
            },
            { what: 'Grades', detail: 'Read from the school’s grade system', value: 'Your device only' },
            ...on(
              handheld,
              {
                what: 'Library account and password',
                detail: 'Generate the library entry QR code',
                value: fdroid ? 'Your device only' : `Your device and a paired ${watch}`,
              },
              { what: 'School mail password and messages', detail: 'Send and receive school mail', value: 'Your device only' }
            ),
          ],
        },
        { h: 'How your school system password is used' },
        {
          p: `The App signs in with your student ID and password directly at the school’s single sign-on, ssoam2.ntust.edu.tw.${
            handheld
              ? ' When you open certain school websites in the built-in browser, the App fills in or submits your student ID and password, and only on specific pages whose address belongs to ntust.edu.tw. If you sign in to school mail with the same password, it is sent to the school’s mail server, mail.ntust.edu.tw.'
              : ''
          }`,
        },
        {
          p: '**Current versions never send your school system password to our Server.** Some older versions sent it when signing in; the Server now ignores any password it receives, and neither uses nor stores it.',
        },
        { h: 'Data sent to the Server when you sign in' },
        { p: 'When you sign in to the school system, the App sends the following to the Server to create and maintain your TigerDuck account:' },
        {
          ul: [
            'your student ID',
            apple ? 'your Moodle token, and the private token that Moodle issues' : 'your Moodle token, which is sent again each time you return to the App so that it stays valid',
            'the device identifier, platform, device model, operating system version, and app version and build number',
          ],
        },
        { p: 'The Server confirms with Moodle that the token belongs to your student ID, and obtains your name and Moodle user number. The Moodle token is stored encrypted.' },
        ...on(
          sync,
          { h: 'Data synced by TigerSync' },
          {
            p: 'TigerSync is on by default. You can turn it off during first-time setup or in Settings → TigerSync. While “Sync course information” is on, the following is stored on the Server and synced between the devices you are signed in on:',
          },
          {
            ul: [
              'class table: for each term, course numbers, names, instructors, credits, classrooms and class times, a mark for withdrawn courses, courses you added or hid by hand, and your custom colors and names',
              ...on(apple, 'your department (from version 4.2.17), which the App reads from the school'),
              'homework: title, description, due and submission times, submission status, personal extensions and Moodle link, and the homework you ignored',
              mac
                ? 'reminder settings: holiday reminder exceptions, and the settings for assignment due reminders and Live Activity made in the iPhone or iPad version'
                : `reminder settings: holiday reminder exceptions, and your settings for assignment due reminders and ${ios ? 'Live Activity' : 'Live Updates'}`,
              'the clubs you follow, with their colors and order',
              ...on(
                apple,
                ios
                  ? 'club activities you skipped, your home page layout and tab bar, class table display settings, the nickname you set for yourself, and the nicknames, groups and order you set for your pen pals'
                  : 'club activities you skipped, class table display settings, the nickname you set for yourself, and the nicknames, groups and order you set for your pen pals'
              ),
              ...on(play, 'the nicknames, groups and order you set for your pen pals (from version 4.2.0)'),
            ],
          },
          {
            p: 'To keep this data up to date, the Server uses your Moodle token to read your courses and homework from Moodle while the App is closed. Under “Synced content” you can turn off “Class table” or “Assignments” separately.',
          },
          {
            p: 'Even if you turn TigerSync off during first-time setup, the Server may still read your courses and homework between your sign-in and the moment it receives that setting. What is stored in that time is not deleted automatically; to have it deleted, send us a request by email.',
          }
        ),
        ...on(
          fdroid,
          { h: 'A brief read after sign-in' },
          {
            p: 'This version does not upload your class table, homework or settings, and TigerSync’s sync features cannot be turned on in it. However, between the moment the Server creates your account and the moment it receives this version’s registration, there is a short time in which the Server may use your Moodle token to read your courses and homework from Moodle and store them. That data is deleted when you ask us to delete your account.',
          }
        ),
        { h: 'Course changes' },
        {
          p: `${
            sync
              ? 'To mark canceled classes, moved classes and exam changes on the class table, the Server records the courses you take on Moodle, and reads each course’s announcements with the Moodle token of one student in that course (possibly you).'
              : 'The Server extracts canceled classes, moved classes and exam changes from course announcements.'
          }${
            apple
              ? ' To look up changes, the App sends the course numbers on your class table, on class tables you imported and on your pen pals’ class tables, together with your sign-in; it does so even when TigerSync is off. The Server uses these course numbers only to find the matching changes and does not store them.'
              : play
                ? ' Up to version 4.1.1, the App downloads the changes for the whole term without sending your identity or any course number. From version 4.2.0, it sends the course numbers it asks about together with your sign-in; the Server uses them only to find the matching changes and does not store them.'
                : ' This version downloads the changes for the whole term without sending your identity or any course number.'
          }`,
        },
        ...on(
          push,
          { h: 'Announcement subscriptions' },
          {
            p: 'When you subscribe to school announcements, your subscription rules (offices, tags and filters) are stored on the Server for each device and used to send you the announcements that match. The Server also records which announcements matched your rules and whether they were sent. Which announcements you have read is recorded only on your device.',
          }
        ),
        ...on(
          handheld,
          { h: 'Course evaluations' },
          {
            p: `From version ${ios ? '4.2.3' : '4.2.0'}, the App can help you fill in the school’s course evaluations. Your answers go directly to the school’s system and never pass through our Server.`,
          },
          {
            ul: [
              'To fill in the captcha for you, the App sends the captcha image, together with your sign-in, to the Server to be recognized. The image is discarded once it has been read; the Server records only your account and the time, to limit how often this can be used.',
              'When the App cannot read an evaluation page, it sends the content of that page (with your student ID, name and school sign-in data removed) and the problems met while reading it, together with your account, the type of evaluation, the term, the version of the reading rules, the platform and the app version, to the Server so that the reading rules can be corrected.',
            ],
          }
        ),
      ],
    },
    {
      id: 'automatic',
      title: 'What data does the App collect automatically?',
      blocks: [
        { p: 'Once you are signed in, the Server stores the following for your account and each device, to keep the Service running, to detect abuse, and to investigate problems with sign-in, sync and notifications:' },
        {
          ul: [
            `device information: device identifier, device type and model, operating system version, app version and build number, interface language and install source${handheld ? ', and the system’s notification permission' : ''}`,
            'connection records: the first and last time each device connected on each day, and the five-minute periods in which your account connected',
            'sign-in sessions: when each was created, last used and revoked, and why it was revoked',
            'refused sign-ins and credential updates: the type, a reason code, the time and the device. A refused sign-in with your student ID is recorded under your account even if someone else attempted it',
            ...on(sync, 'changes to your TigerSync switches, sync results, and a sync activity log (when each sync ran and which device changed which items)'),
            ...on(push, 'notification records: the type and content of each notification, when it was scheduled and sent, the devices it went to, and the result'),
          ],
        },
        {
          p: 'The App also reports its list of icons, which the Server stores by platform and version only and does not link to your device.',
        },
        { h: 'Server logs' },
        {
          p: 'The Server records the IP address, time and URL of every request, along with operational and error messages. The logs may contain your student ID and the identifiers of your account and devices. They are used only for security and debugging.',
        },
        { h: 'Device identifier' },
        {
          p: apple
            ? 'The device identifier is a random number that the App generates and keeps in the Keychain. It is not related to your Apple Account or to any hardware serial number. It usually stays the same after a reinstall; when the Server cannot confirm the device’s identity, it is replaced by a new one.'
            : 'The device identifier is derived from the Android ID; the App does not send the Android ID itself. It usually stays the same after a reinstall; when the Server cannot confirm the device’s identity, it is replaced by a new random one. The App does not use the advertising ID.',
        },
        ...on(
          push,
          { h: 'Device registration without signing in' },
          {
            p: `Even if you do not sign in, the App registers the device with the Server after you finish first-time setup${ios ? ' or allow notifications' : ''}, so that announcements and service notifications can be sent to it. The registration contains the push token, the device identifier, the device type, ${
              ios ? 'the app’s bundle identifier, ' : ''
            }a secret that confirms the device’s identity (the Server stores only its hash), and whether you accept additional notifications. When you sign in, this registration is linked to your account.`,
          }
        ),
        {
          p: `${push ? 'In addition, when' : 'When'} you are not signed in, the App downloads the term dates, a list of trusted certificates${android ? ', announcements' : ''} and version information from the Server. These requests contain neither your identity nor the device identifier; as with any request, the Server still receives your IP address and the app and system versions.`,
        },
        ...on(
          sync,
          { h: 'Crash diagnostics' },
          {
            p: apple
              ? 'After the App crashes, it sends the diagnostic data provided by Apple’s MetricKit to the Server: the exception type, the call stack, the time, the app and operating system versions, the device model, and a randomly generated report number.'
              : 'When the App crashes or stops responding, it sends diagnostic data to the Server: the name of the exception or signal, the call stack, the time, the app and Android versions, the device’s make and model, and a randomly generated report number.',
          },
          {
            p: `A report contains no error message and none of your content in the App, but it does record the device identifier, whether or not you are signed in. It is linked to your account only if the account signed in at the time of the crash is the same as the one signed in at the time of the upload. Reports that have not been sent stay on your device, at most 20 of them${play ? ', and are deleted when you sign out' : ''}. There is currently no separate option to turn this off.`,
          },
          ...on(apple, {
            p: 'If you chose in the system settings to share analytics with app developers, Apple also provides crash reports to us.',
          })
        ),
        ...on(fdroid, { h: 'Crash diagnostics' }, { p: 'This version neither collects nor sends any crash diagnostics.' }),
      ],
    },
    {
      id: 'on-device',
      title: 'What data stays only on your device?',
      blocks: [
        {
          ul: [
            'your school system password, and your sign-in session with the school’s single sign-on (except the Moodle token)',
            'your grades',
            ...on(handheld, 'your school mail password, messages, attachments and search index'),
            'other people’s class tables that you imported',
            'the announcements you have read',
            ...on(handheld, 'cookies and website data of the built-in browser'),
          ],
        },
        ...on(handheld, {
          p: 'For school mail, your device connects directly to the school’s mail server, and messages never pass through our Server. Remote images in messages are not loaded by default; if you choose to load them, your device requests them directly from the server that hosts them, which then learns your IP address.',
        }),
        { h: 'How it is stored' },
        {
          p: apple
            ? `Passwords and credentials are stored in the system Keychain for this device only and are not synced to iCloud Keychain. ${
                ios ? 'Other files are stored in the App’s own storage and may be included in device backups that you make.' : 'Other files are stored inside the App’s sandbox.'
              }`
            : 'Passwords and credentials are encrypted with a key held in the Android Keystore; other files are stored in the App’s private storage. The App’s data is excluded from Google cloud backup and device transfer.',
        },
        ...on(ios, {
          p: 'After you delete the App, the system may keep its Keychain items. When you reinstall the App and open it for the first time, it clears the credentials for the school system, but not the device identifier or the school mail password. To clear the mail password, sign out of school mail before you delete the App.',
        }),
        ...on(mac, {
          p: 'After you move the App to the Trash, its files and Keychain items may remain on your Mac. Sign out before you remove it, so that your credentials and school data are cleared.',
        }),
        ...on(
          ios || play,
          { h: ios ? 'Apple Watch' : 'Wear OS watch' },
          {
            p: 'A paired watch receives your class table and your library account and password from your phone, and connects directly to the school’s library system to generate the entry QR code. The library credentials are deleted when the watch learns that you signed out of the library; after seven days without an update from the phone, they are deleted the next time the watch reads them. The watch never receives your school system password and never connects to our Server.',
          }
        ),
      ],
    },
    {
      id: 'permissions',
      title: 'What device permissions does the App use?',
      blocks: [
        ...on(ios, {
          head: ['Permission', 'Purpose'],
          rows: [
            { what: 'Notifications', value: 'Assignment due reminders, announcements, school mail and service notifications' },
            { what: 'Camera', value: 'Scans class table and pen pal QR codes; the picture is read on the device and never sent' },
            { what: 'Add photos', value: 'Saves class table pictures and your pen pal QR code to Photos; the App cannot read your library' },
          ],
        }),
        ...on(ios, {
          p: 'When you choose a mail attachment or a Moodle profile picture, the App uses the system’s photo picker and can access only the items you select. Turning the phone over to open the library QR code (off by default) and the motion effects on the home page read the motion sensor; that data never leaves the device.',
        }),
        ...on(mac, {
          p: 'The App asks for no system permission that needs your approval, and it sends no notifications. When you import a file, it can read only the file you select.',
        }),
        ...on(android, {
          head: ['Permission', 'Purpose'],
          rows: [
            { what: 'Notifications', value: `Assignment due reminders, Live Updates, school mail${play ? ', announcements and service notifications' : ''}` },
            { what: 'Alarms and reminders', value: 'Sending homework reminders on time, refreshing Live Updates, and checking school mail' },
            { what: 'Run at startup', value: 'Restoring reminders, widget updates and mail checks after a restart' },
            { what: 'Camera', value: 'Scanning class table QR codes, which are read on the device; in the built-in browser, taking a photo to upload to a page you opened' },
            { what: 'Vibration', value: 'Touch feedback' },
            { what: 'Network access and network state', value: 'Connecting to the school and to our Server, and checking for a connection' },
          ],
        }),
        {
          p: `The App does not ask for permission to use the microphone, contacts, calendar or location${apple ? ', and does not track your activity in other apps or on other websites' : ''}.`,
        },
      ],
    },
    {
      id: 'location',
      title: 'Does the App collect location information?',
      blocks: [
        {
          p: `No. The App does not ask for the location permission and does not collect the location of your device.${handheld ? ' “Empty classrooms” suggests nearby rooms from the classrooms on your class table, not from your location.' : ''}`,
        },
      ],
    },
    {
      id: 'ai',
      title: 'Does the Service use artificial intelligence (AI)?',
      blocks: [
        { p: handheld ? 'Yes. On the Server, we use AI for the following purposes only:' : 'Yes, on the Server only, for the following purposes:' },
        {
          ul: [
            'generating tags, titles and summaries for the school’s public announcements',
            'finding canceled classes, moved classes and exam changes in course announcements',
            ...on(handheld, 'recognizing the captcha of course evaluations'),
          ],
        },
        {
          p: 'These models run on machines that we manage ourselves, and nothing is sent to an external AI service. What the models receive is the title, publisher and text of announcements, course codes' + (handheld ? ', and captcha images' : '') + ', without your name, student ID or account; the text of an announcement may itself mention people by name.',
        },
        ...on(
          android,
          { h: 'Gemini and other assistants on your phone' },
          {
            p: 'From version 4.3.0, on Android 16 and later, you can ask Gemini, or another assistant that your phone allows, about your classes. The App then hands that assistant the course name, room, date and times of the classes you asked about, and a request to open your library QR code opens it in the App; the code itself, your student ID, grades and passwords are never handed over. The App gives this only in answer to such a request. What the assistant does with the answer, including sending it to its provider (Google for Gemini), is subject to that provider’s privacy policy.',
          },
          { p: 'To stop this, turn TigerDuck off in the assistant’s settings, or sign out of the school system in the App.' }
        ),
        ...on(
          ios,
          { h: 'Siri and Shortcuts' },
          {
            p: 'From version 4.3.0, you can ask about your classes through Siri or the Shortcuts app, also while the device is locked. The App gives the system the name, room and time of the classes you ask about; a request to open the virtual pass opens it in the App. The pass itself, your student ID, homework, grades and passwords are never given. The App does this only when such a request arrives. How Siri handles the content is covered by Apple’s privacy policy.',
          },
          { p: 'To stop this, sign out of the school system in the App.' }
        ),
        { p: 'We do not use AI to analyze your personal characteristics, and we make no decision affecting your rights or interests by automated means alone.' },
      ],
    },
    {
      id: 'notifications',
      title: 'How do notifications work?',
      blocks: [
        ...on(
          ios,
          {
            p: 'The Server delivers notifications through Apple’s push service (APNs), so their content, such as course names, classrooms, homework titles, the titles and summaries of announcements, and the names of pen pals, passes through Apple. Notifications for school mail are created by your device and do not involve the Server.',
          },
          {
            ul: [
              'Assignment due reminders: scheduled by the Server from the homework you sync.',
              'Live Activity: while Live Activity and “Sync course information” are on, the App uploads what it will show over the next 48 hours (course or homework names, classrooms, instructors, times, identifiers, links and style), so that it can start while the App is closed. Each upload replaces the schedule that has not been sent yet; turning either feature off cancels it. Each Live Activity on display also registers a token used to update it.',
              'Announcements: sent according to your subscription rules.',
              'Service notifications: when the Server can no longer reach Moodle for you, or your sign-in has lapsed, it asks you to reopen the App or sign in again; it also sends silent pushes that ask the App to sync in the background.',
              'Additional notifications: sent by us from time to time, possibly to groups of devices, to particular users, or to users taking a particular course. They contain no advertising. Turn them off in Settings → TigerSync → Receive additional server notifications.',
            ],
          },
          {
            p: 'Notifications, widgets and Live Activity may show courses, classrooms, instructors, homework titles, or the subject and sender of a message on the Lock Screen. You can change this in the system settings.',
          }
        ),
        ...on(
          play,
          {
            p: 'The Server delivers announcements and service notifications through Google’s Firebase Cloud Messaging (FCM), so their content passes through Google. Assignment due reminders, Live Updates and school mail notifications are scheduled by your phone and do not involve the Server.',
          },
          {
            p: 'When the App starts for the first time, Google’s FCM component registers with Google and obtains a push token. The App does not send this token to our Server until you have finished first-time setup.',
          },
          {
            p: 'The Server also sends silent pushes that ask the App to sync in the background, and may from time to time send additional notifications, possibly to groups of devices, to particular users, or to users taking a particular course. They contain no advertising. Turn them off in Settings → TigerSync → Receive additional server notifications.',
          },
          {
            p: 'Live Updates hide their content on the lock screen by default, and you can choose to show it. How homework reminders and mail notifications appear on the lock screen depends on your system settings.',
          }
        ),
        ...on(fdroid, {
          p: 'This version has no push notifications and does not use Google’s push service. Assignment due reminders, Live Updates and school mail notifications are all scheduled by your phone. Live Updates hide their content on the lock screen by default, and you can choose to show it.',
        }),
        ...on(mac, { p: 'This version sends no notifications and does not use Apple’s push service.' }),
      ],
    },
    {
      id: 'sharing',
      title: 'What do others see when you use the sharing features?',
      blocks: [
        { p: 'The following is provided to others only when you use the feature.' },
        { h: 'Sharing a class table' },
        {
          p: 'Your device generates the share link and QR code. They themselves contain your student ID, the time of sharing, the terms and the course codes, and are not uploaded to our Server. **The link is not encrypted, does not expire and cannot be revoked; anyone who has it can read its content.** When the link is opened in a browser, the browser itself decodes the content; the share page (share.tigerduck.app) stores nothing and uses no analytics.',
        },
        {
          p: 'If you choose “Compatible with TAT”, the link generated belongs to a third-party website, ntust-tat.web.app, and contains your student ID, the term, course codes and class times. We do not operate that website.',
        },
        ...on(handheld, {
          p: 'Class table pictures and calendar files are created on your device and go only to the recipient you choose. The picture shows your student ID or nickname.',
        }),
        ...on(
          !fdroid,
          { h: 'Pen pals' },
          {
            p: mac
              ? 'Pen pals let you and a classmate see each other’s class table and other data. In this version you can view existing pen pals, rename them or end a pairing; inviting a new pen pal and changing what you share require the iPhone or iPad version.'
              : `Pen pals let you and a classmate see each other’s class table and other data. The feature is available from version 4.2.0${play ? ' and requires TigerSync’s “Sync course information” to be on' : ''}.`,
          },
          ...on(
            ios,
            {
              p: 'From version 4.3.0, each account has one lasting pen pal link and QR code. You can reset it at any time, and the old one stops working at once. **Anyone who opens your link while signed in sees your student ID, name and Moodle picture.** Once they send a request, you see theirs, and nothing is paired until you accept.',
            },
            {
              p: 'You can also send a request by entering a student ID. The other person is not notified, and we do not tell you whether that student ID uses the Service; you are paired only when both of you have sent each other a request.',
            },
            { p: 'Your device loads Moodle pictures directly from Moodle, not through our Server.' },
            {
              p: 'Earlier versions use an invite code, valid for at most 10 minutes. While the code is valid and no one has asked to pair with it, anyone who has the invite link can see the student ID and name of the person inviting without signing in.',
            }
          ),
          ...on(
            play,
            {
              p: 'An invite code is valid for at most 10 minutes, and nothing is paired until you accept. **While the code is valid and no one has asked to pair with it, anyone who has the invite link can see your student ID and name without signing in.** A classmate who looks up the code or asks to pair with it also sees your student ID and name; before you accept, you see theirs.',
            }
          ),
          { p: 'Once paired, each of you sees the other’s student ID and name. You decide separately for each pen pal whether to share the following:' },
          {
            ul: [
              ...on(!ios, 'class table (on by default): the course numbers for each term and the colors you set'),
              ...on(
                ios,
                'latest class table (on by default): the course numbers for the current term and later ones, and the colors you set',
                'past class tables (off by default): the course numbers for earlier terms, and the colors you set. Pen pals you already shared your class table with before the update keep seeing them'
              ),
              'clubs (off by default): the clubs you follow and their colors',
              `homework (off by default, and only ${ios ? 'for terms whose class table you share' : 'while the class table is shared'}): each assignment’s number, term, course number, title, plain-text description, due and cut-off times, and whether it is done. It does not include grades, grading status, your notes, Moodle links or extensions, nor homework you ignored or courses you withdrew from`,
            ],
          },
          {
            p: `When all of either person’s devices have “Sync course information” off, the Server stops providing new data, but you both still see each other’s student ID and name. After a pairing ends, a class table that the other person’s device has already downloaded stays there until that device next updates its pen pal list, or until that person signs out. ${
              ios
                ? 'If you only stop sharing a class table, the other person’s device removes its copy at its next update; a version earlier than 4.3.0 may keep it.'
                : 'If you only stop sharing your class table, a copy already downloaded may remain.'
            }`,
          },
          ...on(ios, {
            p: 'You can block other users; we do not tell them. When you report someone, we keep the student IDs and names of both of you, the reason and any details you enter, for our maintainers to review. We do not tell the other person about your report. If we find misuse, we may stop that user from adding pen pals.',
          })
        ),
      ],
    },
    {
      id: 'tracking',
      title: 'Does the App use cookies or tracking technologies?',
      blocks: [
        { p: 'The App does not use cookies to track you and contains no advertising components.' },
        ...on(
          play,
          { h: 'Firebase Analytics' },
          {
            p: 'This version includes Google’s Firebase Analytics, which is **off by default** and runs only after you turn it on during first-time setup or in Settings → Other settings → Usage analytics. While it is on, the following is sent to Google:',
          },
          {
            ul: ['the names of the screens you open', 'the kinds and number of home screen widgets you use', 'the app version', 'events and device information that Firebase collects automatically, such as sessions and the device model'],
          },
          { p: 'We never send your student ID or name, and never use this data for advertising.' }
        ),
        ...on(!play, { p: 'This version contains no third-party components for analytics or crash reporting.' }),
        { p: 'For the cookies and analytics used on this website, see [the website’s privacy policy](/privacy-policy/web).' },
      ],
    },
    {
      id: 'third-parties',
      title: 'Do third parties receive your data?',
      blocks: [
        { p: '**We do not sell or rent your personal data, and we do not use it for advertising or marketing.** The Service uses the following third-party services only as far as its features require. Each handles data under its own privacy policy:' },
        {
          head: ['Third party and purpose', 'Privacy policy'],
          rows: [
            {
              what: 'NTUST',
              detail: `The school’s systems, Moodle${handheld ? ', library, school mail' : ''}, clubs and other services; your device connects to them directly and signs in as you`,
              value: '[Personal data management policy (Chinese)](https://www.secretariat.ntust.edu.tw/var/file/63/1063/img/828108222.pdf)',
            },
            {
              what: 'Cloudflare',
              detail: 'Network proxy and protection for the Server, storage of encrypted backups, hosting of the share page',
              value: '[Cloudflare](https://www.cloudflare.com/privacypolicy/)',
            },
            ...on(apple, {
              what: 'Apple',
              detail: `${ios ? 'Delivery of push notifications, app' : 'App'} version lookup, network connection check${ios ? ', crash diagnostics, and the classes you [ask Siri](#ai) about' : ' and crash diagnostics'}`,
              value: '[Apple](https://www.apple.com/legal/privacy/)',
            }),
            ...on(play, {
              what: 'Google',
              detail: 'Delivery of push notifications, app updates and ratings, usage analytics if you turn it on, and your classes when you [ask Gemini](#ai)',
              value: '[Google](https://policies.google.com/privacy), [Firebase](https://firebase.google.com/support/privacy)',
            }),
          ],
        },
        ...on(fdroid, { p: 'This version contains no components of Google services. If you ask Gemini about your classes, Google receives the answer, as described under [artificial intelligence](#ai).' }),
        {
          p: 'In Settings → Other settings → API endpoint you can make the App connect to another server. Data that would have been sent to our Server then goes to the server you specify, and this policy does not apply to that server.',
        },
        { p: 'The App may link to external websites. They have their own privacy policies, and we are not responsible for their content.' },
      ],
    },
    {
      id: 'disclosure',
      title: 'When do we disclose your data?',
      blocks: [
        { p: 'Apart from the sharing features and third-party services described in this policy, we disclose your data only:' },
        { ul: ['when a law, a court or a competent authority lawfully requires it', 'when it is necessary to prevent serious harm to the life, body, freedom or property of you or another person', 'with your consent'] },
        { h: 'Access by maintainers' },
        {
          p: 'To operate the Service, provide support and debug problems, the maintainers of the project can access the data on the Server, including your account, devices, connection records and crash reports, and the data you sync. The admin portal requires authentication, and what is viewed and done in it is recorded. Maintainers can also query the database and logs directly; such queries are not part of that record.',
        },
        {
          p: `To resolve a problem, maintainers can adjust the settings the Server uses for your device, rerun a sync, ${push ? 'resend or test a notification, ' : ''}end a sign-in session, remove a device, reset the Moodle sign-in, ${fdroid ? 'or delete synced data' : ios ? 'delete synced data, end a pen pal pairing, handle reports, and stop or restore a user’s ability to add pen pals' : 'delete synced data, or end a pen pal pairing'}. Each action is recorded with its content, reason, operator and time.`,
        },
      ],
    },
    {
      id: 'transfer',
      title: 'Is your data transferred to other countries?',
      blocks: [
        {
          p: `Cloudflare${apple ? ' and Apple' : play ? ' and Google' : ''} may process data outside the Republic of China (Taiwan). We use these services only as far as providing the Service requires.`,
        },
      ],
    },
    {
      id: 'retention',
      title: 'How long is your data kept?',
      blocks: [
        { p: 'The Server keeps data for the periods below, after which routine jobs delete it. For what happens when you ask us to delete your account, see [how to delete your data](#deletion).' },
        {
          head: ['Data', 'Kept for'],
          rows: [
            { what: 'Student ID, name, Moodle user number and account status', value: 'Until you ask us to delete your account' },
            { what: 'Moodle token', value: `Until you sign out on every device; if all sign-ins expire, about one day after your devices have also gone 7 days without connecting${push ? ' or receiving a push' : ''}` },
            ...on(
              sync,
              {
                what: `Class table${apple ? ', department' : ''} and homework`,
                detail: 'TigerSync',
                value: 'Until all your devices have stopped syncing the item (for homework, assignment due reminders must be off too), or until you ask us to delete your account; if you turned syncing off during first-time setup, what was already stored is kept until you ask us to delete it',
              },
              { what: 'Your list of courses on Moodle', detail: 'Used to extract course changes', value: 'Until you ask us to delete your account' },
              {
                what: 'Other synced settings',
                detail: `Reminder settings, clubs${apple ? ', layout, nicknames' : ''} and others`,
                value: 'Until you ask us to delete your account; settings for a pen pal are deleted when the pairing ends',
              },
              { what: 'Sync change log', value: '30 days' },
              { what: 'Sync activity log', value: '1 year for each run; 90 days for individual events' }
            ),
            { what: 'Device records', value: 'Up to 1 year after signing out' },
            { what: 'Daily connection times and five-minute periods', value: '1 year; after that only daily totals without personal data remain' },
            { what: 'Sign-in sessions', value: '7 days after their original expiry date, or 14 days after they are replaced; the latest one of each device for at least 28 days after it ends' },
            { what: 'Refused sign-ins and credential updates', value: '30 days' },
            ...on(sync, { what: 'TigerSync switch changes and sync results', value: '30 days' }),
            ...on(
              push,
              { what: 'Push tokens', value: '30 days after they stop working or expire' },
              { what: 'Device registration without signing in', value: 'Currently no deletion period' },
              { what: 'Announcement subscription rules', detail: 'Including rules you changed or removed', value: 'Until you ask us to delete your account' },
              { what: 'Records of matched and sent announcements', value: '1 year; for devices not signed in, until the announcement is deleted' },
              { what: 'Notification records', detail: 'Including the result on each device', value: '1 year; 14 days for individual send attempts' }
            ),
            ...on(sync, { what: 'Crash reports', value: '1 year from the crash' }),
            ...on(
              handheld,
              { what: 'Records of captcha recognition', detail: 'Course evaluations', value: 'Records older than 30 days are cleared the next time you use it; without another use, until your account is deleted' },
              { what: 'Evaluation pages that could not be read', detail: 'Course evaluations', value: '90 days' }
            ),
            ...on(
              !fdroid,
              { what: 'Pen pal pairings and sharing settings', value: 'Until either of you ends the pairing or deletes the account' },
              ...on(
                ios,
                { what: 'Pen pal link', value: 'Until you reset it or delete your account; an old link for 30 days after the reset' },
                { what: 'Pen pal requests', value: 'Up to 30 days when sent by link, up to 7 days when sent by student ID' },
                { what: 'Blocked users', value: 'Until you unblock them or delete your account' }
              ),
              { what: 'Reports', value: '1 year, also after an account is deleted' },
              { what: 'Records of a user being stopped from adding pen pals', value: '1 year after it is lifted or the account is deleted' },
              ...on(!mac, { what: 'Pen pal invite codes', value: '1 day after they expire; an unused code is deleted when you create a new one' })
            ),
            { what: 'Records of maintainers’ actions on your account', value: 'Until you ask us to delete your account' },
            { what: 'Audit log of the admin portal', value: '3 years, also after your account is deleted' },
            { what: 'Server logs', value: '1 year' },
          ],
        },
        { h: 'Course announcements' },
        {
          p: 'The text of course announcements is cleared one year after the term ends. The Server keeps each announcement’s identifiers, times and classification, and the course changes that were published; these describe the course and do not contain your identity.',
        },
        { h: 'Backups' },
        {
          p: 'The Server makes several encrypted snapshots and a full backup every day, and a weekly backup, stored on an off-site machine that we manage and on Cloudflare R2. Off-site snapshots and weekly backups are kept for 3 years and pruned regularly by a maintainer; on Cloudflare R2, snapshots and daily backups are kept for 30 days, and only the latest weekly backup is kept. Deleted data is completely gone only after every backup that contains it has been pruned.',
        },
      ],
    },
    {
      id: 'opt-out',
      title: 'How can you stop the collection of data?',
      blocks: [
        {
          ul: [
            ...on(sync, 'Stop syncing: turn off “Sync course information” in Settings → TigerSync, or turn off “Class table” and “Assignments” separately under “Synced content”. Once all your devices have it off, the Server deletes your class table and homework (for homework, assignment due reminders must be off too; if you turned it off during first-time setup, email us to have the data deleted); reminder settings, clubs and other settings are kept until you ask us to delete your account.'),
            ...on(push, 'Stop additional notifications: turn off “Receive additional server notifications” in Settings → TigerSync.', 'Stop announcement notifications: remove your announcement notification rules, or turn off notifications in the system settings.'),
            ...on(play, 'Stop usage analytics: turn off “Usage analytics” in Settings → Other settings.'),
            `Sign out: go to Settings → Account → School system. The Server removes this device’s sign-in${push ? ' and stops sending it notifications about your account; the device may still receive announcements and additional notifications through its registration without sign-in' : ''}. Once you have signed out on every device, the Server deletes your Moodle token.${
              handheld ? ' The library and school mail have their own sign-out.' : ''
            }`,
            'Remove the App: this stops collection from that device, but **does not delete** data already sent to the Server.',
          ],
        },
      ],
    },
    {
      id: 'deletion',
      title: 'How can you delete your data?',
      blocks: [
        {
          p: `Your account cannot currently be deleted from within the App. Please email ${EMAIL}, give your student ID and ask us to delete your account. For the steps and details, see [Delete Account](/delete-account).`,
        },
        {
          p: `Once we have verified your identity, we delete your account and all data linked to it, including device records${sync ? ', synced data, crash reports' : ''}${push ? ', notification records, announcement subscriptions' : ''}${fdroid ? '' : ', pen pal pairings'} and connection records. The following remains after the deletion:`,
        },
        {
          ul: [
            'data in backups, until those backups are pruned',
            'the list of deleted accounts: only the internal number of the account and the time it was deleted, so that restoring a backup does not bring the account back; it has no deletion period',
            'the audit log of the admin portal, for 3 years; it holds a hash in place of your student ID, so that you can still ask for the deletion record later',
            'server logs, for 1 year',
            ...on(push, 'the device registration made without signing in, which is only unlinked from your account'),
            ...on(sync, 'crash reports not linked to an account, for 1 year from the crash'),
            ...on(
              !fdroid,
              'reports that involve you, and records of you being stopped from adding pen pals, for 1 year',
              'other users’ records of having blocked you, until they unblock you or delete their account'
            ),
          ],
        },
      ],
    },
    RIGHTS,
    CHILDREN,
    {
      id: 'security',
      title: 'How do we protect your data?',
      blocks: [
        {
          ul: [
            'Connections between the App, the school’s systems and our Server are encrypted with TLS.',
            'Moodle tokens on the Server are encrypted with AES-256-GCM, and the keys are kept apart from the database.',
            'Of the renewal credentials we issue and the device secrets, the Server stores only hashes.',
            'Only maintainers can use the admin portal, after authentication, and an audit log is kept.',
            'The source code of the App and of the Server is public, and anyone can inspect it.',
          ],
        },
        { p: 'No system can be guaranteed to be completely secure. If you find a security problem, please tell us by email.' },
      ],
    },
    BREACH,
    CHANGES,
    {
      id: 'consent',
      title: 'How do you give your consent?',
      blocks: [
        {
          p: `By signing in and using the Service, you confirm that you have read this policy and agree to our collection, processing and use of your data under it.${
            play ? ' Usage analytics requires you to turn it on separately.' : ''
          } You can withdraw your consent at any time as described in [how to stop the collection of data](#opt-out) and [how to delete your data](#deletion); processing carried out before the withdrawal is not affected.`,
        },
      ],
    },
    contact(true),
  ];
}

const WEB: DocSection[] = [
  {
    id: 'scope',
    title: 'What does this policy cover?',
    blocks: [
      {
        p: 'This privacy policy applies to the TigerDuck website tigerduck.app (the “Website”) and to the class table share page share.tigerduck.app. The Website is operated by the TigerDuck development team (“we” or “us”) and is not an official website of the National Taiwan University of Science and Technology.',
      },
      { p: 'The TigerDuck apps process different data. Use the menu at the top of the page to switch to the platform you use.' },
    ],
  },
  {
    ...CONTROLLER,
    blocks: [
      { p: 'The TigerDuck development team operates the Website and is responsible for collecting, processing and using the personal data described in this policy.' },
      ...CONTROLLER.blocks.slice(1),
    ],
  },
  notice({
    purpose: 'Information and communication services (135) and survey, statistics and research analysis (157): providing the Website and understanding how it is used',
    categories: 'Identifying data (C001): IP address and the cookie identifiers of Google Analytics. When a pen pal link is opened: the code in it, and for invite links of earlier versions the student ID and name of the person inviting',
    recipients: 'The TigerDuck development team and [third-party services](#third-parties)',
    refusal: 'You can block cookies and Google Analytics; the Website works the same without them',
  }),
  {
    id: 'collect',
    title: 'What data do we collect, and how is it used?',
    blocks: [
      { p: 'You do not need to register or sign in to browse the Website, and we never ask for your name, student ID or password.' },
      { p: 'The phone demo on the home page uses made-up data, and what you do in it is not sent to us.' },
    ],
  },
  {
    id: 'automatic',
    title: 'What data does the Website collect automatically?',
    blocks: [
      {
        p: 'The Website uses Google Analytics to understand how it is used. The following is sent to Google:',
      },
      {
        ul: [
          'the address and title of the pages you view',
          'whether you saw the feature tour, and which download button you clicked',
          'the platform inferred from your browser (iOS, Android, Mac or other)',
          'data that Google Analytics collects automatically, such as the type of browser and device, the language, the referring page, and an approximate region inferred from your IP address',
        ],
      },
      { p: 'We have turned off ad personalization. Pages that the apps open inside themselves, and class table share links whose path is /T/, do not load Google Analytics.' },
      { p: 'The Website is hosted by Cloudflare, which processes the IP address and browser information of every request in order to deliver pages and defend against attacks.' },
      { p: 'The Website asks our server api.tigerduck.app for the current icon of the app. The server records the IP address, time and URL of that request and keeps them for 1 year.' },
    ],
  },
  {
    id: 'cookies',
    title: 'Does the Website use cookies?',
    blocks: [
      {
        head: ['Name and purpose', 'How it is stored'],
        rows: [
          { what: '_ga, _ga_*', detail: 'Used by Google Analytics to tell visitors and sessions apart', value: 'Cookie, up to 2 years' },
          { what: 'td-theme, td-locale', detail: 'Remember the appearance and language you chose', value: 'The browser’s local storage, until you clear it' },
          { what: 'td-scroll-offsets', detail: 'Returns you to where you were when you go back a page', value: 'The browser’s session storage, cleared when you close the tab' },
          { what: 'td:link-sweep-slow', detail: 'Turns off the buttons’ transition on a device too slow for it', value: 'The browser’s session storage, cleared when you close the tab' },
        ],
      },
      {
        p: 'You can block or delete cookies in your browser, or install Google’s [Google Analytics opt-out add-on](https://tools.google.com/dlpage/gaoptout). The Website works the same without them.',
      },
    ],
  },
  {
    id: 'location',
    title: 'Does the Website collect location information?',
    blocks: [{ p: 'The Website never asks for your location. Google Analytics may infer an approximate region from your IP address.' }],
  },
  {
    id: 'ai',
    title: 'Does the Website use artificial intelligence (AI)?',
    blocks: [{ p: 'No. The Website does not use AI to process your data.' }],
  },
  {
    id: 'sharing',
    title: 'What is processed when a share link is opened?',
    blocks: [
      { h: 'Class table share links' },
      {
        p: 'A class table share link itself contains the student ID of the person sharing, the time of sharing, the terms and the course codes. When the link is opened, your browser decodes the content itself; the share page stores nothing and uses no analytics. The link is not encrypted, does not expire and cannot be revoked; anyone who has it can read its content.',
      },
      { h: 'Pen pal links' },
      {
        p: 'When a pen pal link is opened, the share page sends the code in it to our server api.tigerduck.app. For the lasting links of version 4.3.0 and later, the page shows no one’s data; for invite links of earlier versions, it shows the student ID and name of the person inviting. The server records the IP address, time and URL of that request and keeps them for 1 year.',
      },
    ],
  },
  {
    id: 'third-parties',
    title: 'Do third parties receive your data?',
    blocks: [
      {
        p: '**We do not sell or rent your personal data, and we do not use it for advertising or marketing.** When you open the Website, your browser connects to the following third parties, which learn your IP address and browser information:',
      },
      {
        head: ['Third party and purpose', 'Privacy policy'],
        rows: [
          {
            what: 'Cloudflare',
            detail: 'Hosting and protection of the Website',
            value: '[Cloudflare](https://www.cloudflare.com/privacypolicy/)',
          },
          {
            what: 'Google',
            detail: 'Google Analytics, and fonts from Google Fonts; Safari on Apple devices uses the system fonts but may still connect to Google Fonts',
            value: '[Google](https://policies.google.com/privacy)',
          },
          {
            what: 'GitHub',
            detail: 'the avatars of contributors',
            value: '[GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)',
          },
          {
            what: 'Gravatar',
            detail: 'Avatars of contributors GitHub no longer shows',
            value: '[Automattic](https://automattic.com/privacy/)',
          },
        ],
      },
      { p: 'The Website may link to external websites. They have their own privacy policies, and we are not responsible for their content.' },
    ],
  },
  {
    id: 'transfer',
    title: 'Is your data transferred to other countries?',
    blocks: [{ p: 'The third parties above may process data outside the Republic of China (Taiwan).' }],
  },
  {
    id: 'retention',
    title: 'How long is your data kept?',
    blocks: [
      {
        p: 'Except for pen pal links and requests for the app’s icon (see above), we keep no record of your visits to the Website on our own servers. The records of icon requests are kept for 1 year. Data held by Google Analytics and Cloudflare is kept according to the settings and policies of each service.',
      },
    ],
  },
  RIGHTS,
  CHILDREN,
  {
    id: 'security',
    title: 'How do we protect your data?',
    blocks: [
      {
        p: 'The Website is served over TLS throughout, and its source code is fully public. No system can be guaranteed to be completely secure; if you find a security problem, please tell us by email.',
      },
    ],
  },
  BREACH,
  CHANGES,
  contact(false),
];

export const enPolicy = (platform: PolicyPlatform): DocSection[] => (platform === 'web' ? WEB : app(platform));
