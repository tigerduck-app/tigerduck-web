import { useEffect, useLayoutEffect, useState } from 'react';
import { applyRouteScroll, getPath, subscribe } from '@/lib/router';

export function useRoute(): string {
  const [path, setPath] = useState<string>(() => getPath());

  useEffect(() => subscribe(() => setPath(getPath())), []);

  // After the new page has rendered and before the browser paints it: back, forward and a reload
  // land where the visitor left that page, a new page starts at its #hash target or the top.
  useLayoutEffect(() => {
    applyRouteScroll(path);
  }, [path]);

  return path;
}
