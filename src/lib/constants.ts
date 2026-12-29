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
export const SUPPORT_FORM_URL = 'https://forms.gle/SDQTK59C1TSwgbUX8';
export const DISCORD_URL = 'https://discord.gg/6kh8qFJmBZ';
export const WIKI_URL = 'https://wiki.tigerduck.app';

export const EXTERNAL_REDIRECTS: Readonly<Record<string, string>> = {
  '/support-form': SUPPORT_FORM_URL,
  '/discord': DISCORD_URL,
};
