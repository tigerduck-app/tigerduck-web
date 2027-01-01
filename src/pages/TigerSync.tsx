import { DocPage } from '@/components/DocPage';
import { useLocale } from '@/hooks/useLocale';
import { tigerSync } from '@/lib/tigerSync';

export function TigerSync() {
  const { locale } = useLocale();
  return <DocPage path="/tigersync" {...tigerSync[locale]} />;
}
