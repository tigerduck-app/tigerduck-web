import { useEffect, useState, type ComponentProps } from 'react';

/** The app's icons for websites (docs/api-v4.md of tigerduck-backend). The default is chosen in its portal. */
const API = 'https://api.tigerduck.app/v4/app-icons';
/** Small copies, for the pictures of the API are near 1 MB each; AGENTS.md says how to add one. */
const SMALL = import.meta.glob<string>('../assets/app-icons/*.webp', { eager: true, import: 'default', query: '?url' });

let current: string | undefined;
let asked: Promise<string> | undefined;

async function askForDefault(): Promise<string> {
  let name = 'TigerDuck';
  let unknown = '';
  try {
    const answer = await fetch(API, { signal: AbortSignal.timeout(3000) });
    const body = (await answer.json()) as { default?: unknown };
    if (answer.ok && typeof body.default === 'string') name = body.default;
    unknown = `${API}/default/rounded.png`;
  } catch {
    // Offline, or the server is: the icon the app has always had.
  }
  current = SMALL[`../assets/app-icons/${name}.webp`] ?? unknown;
  document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', current);
  return current;
}

/** The icon the app has now. Its place is kept until the API has said which one that is. */
export function AppIcon(props: ComponentProps<'img'>) {
  const [src, setSrc] = useState(current);
  useEffect(() => {
    if (src) return;
    let gone = false;
    asked ??= askForDefault();
    void asked.then((found) => gone || setSrc(found));
    return () => {
      gone = true;
    };
  }, [src]);
  return <img alt="" {...props} src={src} />;
}
