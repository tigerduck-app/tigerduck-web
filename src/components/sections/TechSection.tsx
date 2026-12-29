import { GITHUB_ORG_URL } from '@/lib/constants';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';

import contributorList from '@/data/contributors.json';
import appleIcon from '@tabler/icons/outline/brand-apple.svg?raw';
import androidIcon from '@tabler/icons/outline/brand-android.svg?raw';
import backendIcon from '@tabler/icons/outline/server.svg?raw';
import webIcon from '@tabler/icons/outline/world.svg?raw';
import translationIcon from '@tabler/icons/outline/language.svg?raw';

interface Contributor {
  login: string;
  roles: string[];
  /** For an unavailable account, the SHA-256 Gravatar key of the email it committed with most. */
  gravatar?: string;
  /** GitHub no longer shows the account (suspended or deleted): no profile, no avatar. */
  unavailable?: true;
}

const gravatarUrl = (key: string) => `https://gravatar.com/avatar/${key}?s=120&d=404`;

// Ranked by what each person changed across the organization's repos; written by
// scripts/sync-contributors.mjs, which .github/workflows/contributors.yaml runs every week.
// An account GitHub no longer shows has its Gravatar for an avatar and links nowhere.
const contributors = (contributorList as Contributor[]).map((c) => {
  const gravatar = c.gravatar ? gravatarUrl(c.gravatar) : null;
  return {
    name: c.login,
    roles: c.roles,
    url: c.unavailable ? null : `https://github.com/${c.login}`,
    // GitHub serves no avatar for an unavailable account: its Gravatar, or none.
    avatar: c.unavailable ? gravatar : `https://github.com/${c.login}.png?size=120`,
  };
});

// One Tabler outline icon per role the sync script names, all drawn on the same 24-unit grid
// with the same stroke; a role without one is shown as its name.
const ROLE_ICONS: Record<string, string> = {
  Apple: appleIcon,
  Android: androidIcon,
  Backend: backendIcon,
  Web: webIcon,
  Translation: translationIcon,
};

export function TechSection() {
  const { locale } = useLocale();
  const messages = tFor(locale).tech;

  return (
    <section id="tech" className="td-section td-section--soft" aria-labelledby="tech-heading">
      <div className="td-container">
        <div className="td-section-head">
          <h2 id="tech-heading" className="td-h2">
            {messages.title}
          </h2>
          <p className="td-lede">{messages.lede}</p>
        </div>

        <ul className="td-facts">
          {messages.privacy.map((p) => (
            <li key={p.t}>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </li>
          ))}
        </ul>

        <div id="contributors" className="td-contributors">
          <div className="td-contributors-head">
            <h3>{messages.contributorsTitle}</h3>
            <p>
              {messages.contributorsLede.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <a href={GITHUB_ORG_URL} className="td-more">
              GitHub <span aria-hidden="true">→</span>
            </a>
          </div>
          <ul>
            {contributors.map((c) => {
              const body = (
                <>
                  <span className="td-contributor-avatar">
                    {c.avatar ? (
                      <img
                        src={c.avatar}
                        alt=""
                        width={48}
                        height={48}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.visibility = 'hidden';
                        }}
                      />
                    ) : null}
                  </span>
                  <span className="td-contributor-name">{c.name}</span>
                  <span className="td-contributor-roles">
                    {c.roles.map((role) => {
                      // Own keys only: a role named like an Object method is still shown as text.
                      const label = Object.hasOwn(messages.contributorRoles, role)
                        ? messages.contributorRoles[role]
                        : role;
                      const icon = Object.hasOwn(ROLE_ICONS, role) ? ROLE_ICONS[role] : undefined;
                      return icon ? (
                        <span
                          key={role}
                          role="img"
                          aria-label={label}
                          title={label}
                          dangerouslySetInnerHTML={{ __html: icon }}
                        />
                      ) : (
                        <span key={role}>{label}</span>
                      );
                    })}
                  </span>
                </>
              );
              return (
                <li key={c.name}>
                  {c.url ? (
                    <a href={c.url} className="td-contributor">
                      {body}
                    </a>
                  ) : (
                    <div className="td-contributor">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
