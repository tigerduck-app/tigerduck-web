export const APP_STORE_URL = 'https://apps.apple.com/app/id6761084888';
export const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=org.ntust.app.tigerduck';
/**
 * The site's own links to the stores, as the download page uses them: `public/_redirects` answers
 * each with a 302 to the store above. Every link to a store on the site goes through these.
 */
export const APP_STORE_LINK = '/download/apple';
export const GOOGLE_PLAY_LINK = '/download/android';

export const GITHUB_ORG_URL = 'https://github.com/tigerduck-app';
export const GITHUB_IOS_REPO = 'https://github.com/tigerduck-app/tigerduck-app';
export const GITHUB_ANDROID_REPO = 'https://github.com/tigerduck-app/tigerduck-app-android';
export const LICENSE_URL = 'https://www.gnu.org/licenses/agpl-3.0.en.html';

export const GDG_NTUST_URL = 'https://gdg-ntust.org';

export const CONTACT_EMAIL = 'service@tigerduck.app';
const FEEDBACK_FORM_URL = 'https://forms.gle/SDQTK59C1TSwgbUX8';
const DISCORD_URL = 'https://discord.gg/6kh8qFJmBZ';
/** The site's own addresses of the two, which every link goes through, as those to the stores do. */
export const FEEDBACK_LINK = '/feedback';
export const DISCORD_LINK = '/discord';
export const WIKI_URL = 'https://wiki.tigerduck.app';

/** `public/_redirects` answers these first; the page itself does where it does not run, as on the dev server. */
export const EXTERNAL_REDIRECTS: Readonly<Record<string, string>> = {
  [FEEDBACK_LINK]: FEEDBACK_FORM_URL,
  '/support-form': FEEDBACK_FORM_URL,
  [DISCORD_LINK]: DISCORD_URL,
};
