import { Avatar } from '@/components/Avatar';
import { Link } from '@/components/Link';
import { useLocale } from '@/hooks/useLocale';
import { contributors } from '@/lib/contributors';
import { tFor } from '@/lib/messages';

/** One row at every width, however many people there are; the rest are a number. */
const PILE = 9;
const shown = contributors.length > PILE ? contributors.slice(0, PILE - 1) : contributors;
const more = contributors.length - shown.length;

export function TechSection() {
  const { locale } = useLocale();
  const all = tFor(locale);
  const messages = all.tech;

  return (
    <section id="tech" className="td-section td-section--soft" aria-labelledby="tech-heading">
      <div className="td-container">
        <div className="td-section-head">
          <h2 id="tech-heading" className="td-h2">
            {messages.title}
          </h2>
          <p className="td-lede">{messages.lede}</p>
        </div>

        <ul className="td-facts">
          {messages.privacy.map((p) => (
            <li key={p.t}>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </li>
          ))}
        </ul>

        <Link to="/contributors" id="contributors" className="td-pile">
          <span className="td-pile-text">
            <strong>{all.contributors.title}</strong>
            {all.contributors.lede[0]}
          </span>
          <span className="td-pile-faces" aria-hidden="true">
            {/* The one before lies over the next: the first have done the most. */}
            {shown.map((c, i) => (
              <Avatar key={c.name} src={c.avatar} layer={shown.length - i} />
            ))}
            {more ? <span className="td-avatar td-pile-more">+{more}</span> : null}
          </span>
          <span className="td-pile-go" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
