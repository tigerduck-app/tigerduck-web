import { useEffect, useState } from 'react';
import { isEmbedded } from '@/lib/embed';
import { subscribe } from '@/lib/router';

/**
 * Reactive `?embed=1`. Links inside an embedded page keep it (components/Link.tsx); Back can
 * still reach an entry without it.
 */
export function useEmbed(): boolean {
  const [embedded, setEmbedded] = useState<boolean>(() => isEmbedded());

  useEffect(() => subscribe(() => setEmbedded(isEmbedded())), []);

  return embedded;
}
