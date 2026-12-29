import { useEffect } from 'react';
import { HeroB } from '@/components/hero/HeroB';
import { WhySection } from '@/components/sections/WhySection';
import { FeaturesSection } from '@/components/sections/FeaturesSection';
import { TechSection } from '@/components/sections/TechSection';
import { RoadmapSection } from '@/components/sections/RoadmapSection';
import { CTASection } from '@/components/sections/CTASection';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';

export function HomePage() {
  const { locale } = useLocale();
  useEffect(() => {
    document.title = tFor(locale).documentTitle;
  }, [locale]);

  return (
    <>
      <HeroB />
      <WhySection />
      <FeaturesSection />
      <TechSection />
      <RoadmapSection />
      <CTASection />
    </>
  );
}
