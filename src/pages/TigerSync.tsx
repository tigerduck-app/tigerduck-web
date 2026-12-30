import { DocPage } from '@/components/DocPage';
import { useLocale } from '@/hooks/useLocale';
import { tigerSync } from '@/lib/tigerSync';

export function TigerSync() {
  const { locale } = useLocale();
  return <DocPage {...tigerSync[locale]} updated="2026-12-30" />;
}
