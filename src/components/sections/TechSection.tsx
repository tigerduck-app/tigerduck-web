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
  /** The SHA-256 Gravatar key of the email they commit with most, when it is not GitHub's noreply. */
  gravatar?: string;
  /** GitHub no longer shows the account (suspended or deleted): no profile, no avatar. */
  unavailable?: true;
}

const gravatarUrl = (key: string) => `https://gravatar.com/avatar/${key}?s=120&d=404`;

// Ranked by what each person changed across the organization's repos; written by
// scripts/sync-contributors.mjs, which .github/workflows/contributors.yaml runs every week.
// An avatar GitHub cannot serve falls back to the Gravatar; an account it no longer shows starts
// there and links nowhere.
const contributors = (contributorList as Contributor[]).map((c) => {
  const gravatar = c.gravatar ? gravatarUrl(c.gravatar) : null;
  return {
    name: c.login,
    roles: c.roles,
    url: c.unavailable ? null : `https://github.com/${c.login}`,
    // GitHub serves no avatar for an unavailable account: its Gravatar, or none.
    avatar: c.unavailable ? gravatar : `https://github.com/${c.login}.png?size=120`,
    fallback: c.unavailable ? null : gravatar,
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

const ShieldIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

export function TechSection() {
  const { locale } = useLocale();
  const messages = tFor(locale).tech;
  const privacy = messages.privacy;

  return (
    <section id="tech" className="td-section td-section--soft" aria-labelledby="tech-heading">
      <div className="td-container">
        <div style={{ maxWidth: 720, marginBottom: 56 }}>
          <h2 id="tech-heading" className="td-h2">
            {messages.title}
          </h2>
          <p className="td-lede">{messages.lede}</p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16,
            marginBottom: 56,
          }}
        >
          {privacy.map((p) => (
            <div
              key={p.t}
              style={{
                background: 'var(--td-bg-card)',
                borderRadius: 'var(--td-radius-xl)',
                padding: 24,
                border: '1px solid var(--td-border-hairline)',
                display: 'flex',
                gap: 14,
                alignItems: 'flex-start',
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  flexShrink: 0,
                  background: 'var(--td-green)',
                  color: 'white',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <ShieldIcon />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 6 }}>{p.t}</div>
                <div style={{ fontSize: 14, color: 'var(--td-text-secondary)', lineHeight: 1.6 }}>
                  {p.d}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            background: 'var(--td-bg-card)',
            borderRadius: 'var(--td-radius-xl)',
            padding: 32,
            border: '1px solid var(--td-border-hairline)',
          }}
        >
          <div className="td-block-header">
            <div>
              <h3
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  letterSpacing: '-0.015em',
                  margin: 0,
                }}
              >
                {messages.contributorsTitle}
              </h3>
              <p
                style={{
                  fontSize: 14,
                  color: 'var(--td-text-secondary)',
                  margin: '8px 0 0',
                  maxWidth: '46ch',
                }}
              >
                {messages.contributorsLede.map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < messages.contributorsLede.length - 1 ? <br /> : null}
                  </span>
                ))}
              </p>
            </div>
            <a href={GITHUB_ORG_URL} className="td-btn td-btn--secondary td-block-cta">
              GitHub
              <span style={{ fontSize: 14 }}>→</span>
            </a>
          </div>

          <div className="td-contributors-grid">
            {contributors.map((c, i) => {
              const body = (
                <>
                  {c.avatar ? (
                    <img
                      src={c.avatar}
                      alt={c.name}
                      width={56}
                      height={56}
                      loading="lazy"
                      style={{ borderRadius: '50%', background: 'var(--td-border-soft)' }}
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (c.fallback && img.src !== c.fallback) {
                          img.src = c.fallback;
                          return;
                        }
                        img.style.visibility = 'hidden';
                      }}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--td-border-soft)' }}
                    />
                  )}
                  <div style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: 'var(--td-text)',
                        fontFamily: 'var(--td-font-mono)',
                      }}
                    >
                      @{c.name}
                    </div>
                    <div className="td-contributor-roles">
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
                            className="td-contributor-role"
                            dangerouslySetInnerHTML={{ __html: icon }}
                          />
                        ) : (
                          <span key={role} className="td-contributor-role td-contributor-role--text">
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </>
              );
              return c.url ? (
                <a
                  key={`${c.name}-${i}`}
                  href={c.url}
                  className="td-contributor-card"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {body}
                </a>
              ) : (
                <div key={`${c.name}-${i}`} className="td-contributor-card">
                  {body}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
