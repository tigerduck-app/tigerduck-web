import { DocPage } from '@/components/DocPage';
import { useLocale } from '@/hooks/useLocale';
import { terms } from '@/lib/terms';

export function TermsOfService() {
  const { locale } = useLocale();
  return <DocPage path="/terms" {...terms[locale]} />;
}
