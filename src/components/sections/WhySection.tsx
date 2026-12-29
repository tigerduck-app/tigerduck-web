import { WhyArt } from '@/components/sections/WhyArt';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';

export function WhySection() {
  const { locale } = useLocale();
  const messages = tFor(locale).why;

  return (
    <section id="why" className="td-section td-section--soft" aria-labelledby="why-heading">
      <div className="td-container">
        <div className="td-section-head">
          <h2 id="why-heading" className="td-h2">
            {messages.title}
          </h2>
          <p className="td-lede">{messages.lede}</p>
        </div>
        <ul className="td-why">
          {messages.items.map((it, i) => (
            <li key={it.pain}>
              <WhyArt index={i} text={messages.art} />
              <h3>{it.pain}</h3>
              <p>{it.sol}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
