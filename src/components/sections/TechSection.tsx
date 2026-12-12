import { GITHUB_ORG_URL } from '@/lib/constants';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';

import contributorList from '@/data/contributors.json';
import appleIcon from '@phosphor-icons/core/assets/bold/apple-logo-bold.svg?raw';
import androidIcon from '@phosphor-icons/core/assets/bold/android-logo-bold.svg?raw';
import backendIcon from '@phosphor-icons/core/assets/bold/hard-drives-bold.svg?raw';
import webIcon from '@phosphor-icons/core/assets/bold/globe-bold.svg?raw';
import translationIcon from '@phosphor-icons/core/assets/bold/translate-bold.svg?raw';

interface Contributor {
  login: string;
  roles: string[];
}

// Ranked by what each person changed across the organization's repos; written by
// scripts/sync-contributors.mjs, which .github/workflows/contributors.yaml runs every week.
const contributors = (contributorList as Contributor[]).map((c) => ({
    name: c.login,
    roles: c.roles,
    url: `https://github.com/${c.login}`,
    avatar: `https://github.com/${c.login}.png?size=120`,
}));

/**
 * Crops a Phosphor icon's 256-unit viewBox to a square around what it draws, [x, y, width,
 * height] as `getBBox()` measures it, so every role icon fills its box the same way: the
 * Android head no longer sits low and the apple no longer looks small.
 */
function fitted(svg: string, [x, y, width, height]: [number, number, number, number]): string {
  const side = Math.max(width, height);
  const box = [x + width / 2 - side / 2, y + height / 2 - side / 2, side, side].join(' ');
  return svg.replace('viewBox="0 0 256 256"', `viewBox="${box}"`);
}

// One icon per role the sync script names; a role without one is shown as its name.
const ROLE_ICONS: Record<string, string> = {
  Apple: fitted(appleIcon, [12, 0, 216, 228]),
  Android: fitted(androidIcon, [12, 36, 232, 168]),
  Backend: fitted(backendIcon, [28, 36, 200, 184]),
  Web: fitted(webIcon, [20, 20, 216, 216]),
  Translation: fitted(translationIcon, [20, 20, 232, 208.3]),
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
            {contributors.map((c, i) => (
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
                <img
                  src={c.avatar}
                  alt={c.name}
                  width={56}
                  height={56}
                  loading="lazy"
                  style={{ borderRadius: '50%', background: 'var(--td-border-soft)' }}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.visibility = 'hidden';
                  }}
                />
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
                      const label = messages.contributorRoles[role] ?? role;
                      const icon = ROLE_ICONS[role];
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
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
