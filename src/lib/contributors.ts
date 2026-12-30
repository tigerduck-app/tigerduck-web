import contributorList from '@/data/contributors.json';

interface Entry {
  login: string;
  roles: string[];
  /** For an unavailable account, the SHA-256 Gravatar key of the email it committed with most. */
  gravatar?: string;
  /** GitHub no longer shows the account (suspended or deleted): no profile, no avatar. */
  unavailable?: true;
}

export interface Contributor {
  name: string;
  roles: string[];
  url: string | null;
  avatar: string | null;
}

/** Roles are always shown in this order, whatever the list has; one it does not know comes last. */
export const ROLES = ['Apple', 'Android', 'Backend', 'Web', 'Translation'];
const rank = (role: string) => (ROLES.indexOf(role) + ROLES.length + 1) % (ROLES.length + 1);

const gravatarUrl = (key: string) => `https://gravatar.com/avatar/${key}?s=120&d=404`;

// Ranked by what each person changed across the organization's repos; written by
// scripts/sync-contributors.mjs, which .github/workflows/contributors.yaml runs every week.
// An account GitHub no longer shows has its Gravatar for an avatar and links nowhere.
export const contributors: Contributor[] = (contributorList as Entry[]).map((c) => ({
  name: c.login,
  roles: [...c.roles].sort((a, b) => rank(a) - rank(b)),
  url: c.unavailable ? null : `https://github.com/${c.login}`,
  // GitHub serves no avatar for an unavailable account: its Gravatar, or none.
  avatar: c.unavailable ? (c.gravatar ? gravatarUrl(c.gravatar) : null) : `https://github.com/${c.login}.png?size=120`,
}));
