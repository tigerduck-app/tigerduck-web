import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';

export function RoadmapSection() {
  const { locale } = useLocale();
  const messages = tFor(locale).roadmap;

  return (
    <section id="roadmap" className="td-section" aria-labelledby="roadmap-heading">
      <div className="td-container td-roadmap">
        <div>
          <h2 id="roadmap-heading" className="td-h2">
            {messages.title}
          </h2>
          <a
            href="https://github.com/tigerduck-app/tigerduck-app/milestones"
            target="_blank"
            rel="noreferrer"
            className="td-more"
          >
            {messages.cta} <span aria-hidden="true">→</span>
          </a>
        </div>
        <ul className="td-rows">
          {messages.items.map((it) => (
            <li key={it.t}>
              <h3>{it.t}</h3>
              <p>{it.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
