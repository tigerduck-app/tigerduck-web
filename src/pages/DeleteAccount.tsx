import { DocPage } from '@/components/DocPage';
import { useLocale } from '@/hooks/useLocale';
import { deleteAccount } from '@/lib/deleteAccount';

export function DeleteAccount() {
  const { locale } = useLocale();
  return <DocPage {...deleteAccount[locale]} updated="2026-12-30" />;
}
