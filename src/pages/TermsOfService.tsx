import { DocPage } from '@/components/DocPage';
import { useLocale } from '@/hooks/useLocale';
import { terms } from '@/lib/terms';

export function TermsOfService() {
  const { locale } = useLocale();
  return <DocPage {...terms[locale]} updated="2027-01-01" />;
}
