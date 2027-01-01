import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { useLocale } from '@/hooks/useLocale';
import { GITHUB_ORG_URL } from '@/lib/constants';
import { contributors, ROLES } from '@/lib/contributors';
import { tFor } from '@/lib/messages';

import appleIcon from '@tabler/icons/outline/brand-apple.svg?raw';
import androidIcon from '@tabler/icons/outline/brand-android.svg?raw';
import backendIcon from '@tabler/icons/outline/server.svg?raw';
import webIcon from '@tabler/icons/outline/world.svg?raw';
import translationIcon from '@tabler/icons/outline/language.svg?raw';

// One Tabler outline icon per role the sync script names, all drawn on the same 24-unit grid
// with the same stroke; a role without one is shown as its name.
const ROLE_ICONS: Record<string, string> = {
  Apple: appleIcon,
  Android: androidIcon,
  Backend: backendIcon,
  Web: webIcon,
  Translation: translationIcon,
};

const ROLE_KEY = 'tdRole';

/** Everyone who worked on TigerDuck. The home page shows the first of them and links here. */
export function ContributorsPage() {
  const { locale } = useLocale();
  const messages = tFor(locale).contributors;
  // Kept in the history entry, for the way back to the page.
  const [role, setRole] = useState<string | undefined>(() =>
    typeof window === 'undefined' ? undefined : (history.state as Record<string, string> | null)?.[ROLE_KEY],
  );
  const choose = (next: string | undefined) => {
    history.replaceState({ ...(history.state as object | null), [ROLE_KEY]: next }, '');
    setRole(next);
  };
  useEffect(() => {
    document.title = messages.documentTitle;
  }, [messages.documentTitle]);

  return (
    <article className="td-people">
      <h1 className="td-display">{messages.title}</h1>
      <p className="td-lede">
        {messages.lede.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </p>
      <a href={GITHUB_ORG_URL} className="td-more">
        GitHub <span aria-hidden="true">→</span>
      </a>
      <div className="td-chips" role="group" aria-label={messages.filter}>
        {[undefined, ...ROLES].map((r) => (
          <button key={r ?? ''} type="button" aria-pressed={r === role} onClick={() => choose(r)}>
            {r ? messages.roles[r] : messages.all}
          </button>
        ))}
      </div>
      <ul>
        {contributors.filter((c) => !role || c.roles.includes(role)).map((c) => {
          const body = (
            <>
              <Avatar src={c.avatar} />
              <span className="td-person-name">{c.name}</span>
              <span className="td-person-roles">
                {c.roles.map((role) => {
                  // Own keys only: a role named like an Object method is still shown as text.
                  const label = Object.hasOwn(messages.roles, role) ? messages.roles[role] : role;
                  const icon = Object.hasOwn(ROLE_ICONS, role) ? ROLE_ICONS[role] : undefined;
                  return icon ? (
                    <span key={role} role="img" aria-label={label} title={label} dangerouslySetInnerHTML={{ __html: icon }} />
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
                <a href={c.url} className="td-person">
                  {body}
                </a>
              ) : (
                <div className="td-person">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </article>
  );
}
