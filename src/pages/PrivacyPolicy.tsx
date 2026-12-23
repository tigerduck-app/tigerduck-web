import { useEffect } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { Link } from '@/components/Link';
import { useLocale } from '@/hooks/useLocale';
import { tFor } from '@/lib/messages';

const SUPPORT_EMAIL = 'tigerduckapp@gmail.com';

/**
 * Render text that contains `**bold**` segments. Keeps copy translatable
 * without exposing JSX in the messages file.
 */
function richText(input: string): ReactNode {
  const parts = input.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}

function smoothScrollTo(targetId: string, flash = false) {
  const target = document.getElementById(targetId);
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (flash) {
    target.classList.add('td-footnote-flash');
    window.setTimeout(() => target.classList.remove('td-footnote-flash'), 1400);
  }
}

function FootnoteRef({ id }: { id: string }) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    smoothScrollTo(`footnote-${id}`, true);
  };
  return (
    <a
      id={`footnote-ref-${id}`}
      href={`#footnote-${id}`}
      className="td-footnote-ref"
      onClick={handleClick}
      aria-label={`See footnote ${id}`}
    >
      <sup>{id}</sup>
    </a>
  );
}

function FootnoteBack({ id }: { id: string }) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    smoothScrollTo(`footnote-ref-${id}`);
  };
  return (
    <a
      href={`#footnote-ref-${id}`}
      className="td-footnote-back"
      onClick={handleClick}
      aria-label="Back to citation"
    >
      ↩
    </a>
  );
}

export function PrivacyPolicy() {
  const { locale } = useLocale();
  const messages = tFor(locale).privacy;

  useEffect(() => {
    document.title = messages.documentTitle;
  }, [messages.documentTitle]);

  const renderItems = (items: { body: string; footnoteId?: string }[]) =>
    items.map((item, i) => (
      <li key={i}>
        {item.body}
        {item.footnoteId ? <FootnoteRef id={item.footnoteId} /> : null}
      </li>
    ));

  const bodyByIndex: ReactNode[] = [
    <>
      <p key="auth1">{richText(messages.bodies.auth1)}</p>
      <p key="authIntro">{messages.bodies.authReadIntro}</p>
      <ul key="authList" className="td-policy-list">
        {messages.bodies.authReadList.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
      <h3 key="directHead" className="td-policy-subhead">
        {messages.bodies.authDirectTitle}
      </h3>
      <ul key="directList" className="td-policy-list">
        {renderItems(messages.bodies.authDirect)}
      </ul>
      <h3 key="indirectHead" className="td-policy-subhead">
        {messages.bodies.authIndirectTitle}
      </h3>
      <ul key="indirectList" className="td-policy-list">
        {renderItems(messages.bodies.authIndirect)}
      </ul>
      <p key="account">{richText(messages.bodies.account)}</p>
      <p key="cloudSync">{richText(messages.bodies.cloudSync)}</p>
      <p key="records">{richText(messages.bodies.records)}</p>
      <p key="support">{richText(messages.bodies.support)}</p>
    </>,
    <p key="storage">{richText(messages.bodies.storage)}</p>,
    <p key="external">{richText(messages.bodies.external)}</p>,
    <p key="thirdParty">{richText(messages.bodies.thirdParty)}</p>,
    <p key="cookies">{richText(messages.bodies.cookies)}</p>,
    <p key="revisions">{messages.bodies.revisions}</p>,
    <>
      <p key="pushScope">{richText(messages.bodies.pushAnalyticsScope)}</p>
      <p key="pushPush">{richText(messages.bodies.pushAnalyticsPush)}</p>
      <p key="pushBulletins">{richText(messages.bodies.pushAnalyticsBulletins)}</p>
      <p key="pushCourseAnnouncements">{richText(messages.bodies.pushAnalyticsCourseAnnouncements)}</p>
      <div key="pushApple" className="td-policy-block">
        <h3 className="td-policy-subhead">{messages.bodies.pushAppleDevicesTitle}</h3>
        <p key="pushSchedule">{richText(messages.bodies.pushAnalyticsSchedule)}</p>
        <p key="pushLiveActivity">{richText(messages.bodies.pushAnalyticsLiveActivity)}</p>
        <p key="pushDiagnostics">{richText(messages.bodies.pushAnalyticsDiagnostics)}</p>
      </div>
      <div key="pushAndroid" className="td-policy-block">
        <h3 className="td-policy-subhead">{messages.bodies.pushAndroidDevicesTitle}</h3>
        <p key="pushWear">{richText(messages.bodies.pushAnalyticsWear)}</p>
        <p key="pushFirebase">{richText(messages.bodies.pushAnalyticsFirebase)}</p>
        <p key="pushDiagnosticsPlay">{richText(messages.bodies.pushAnalyticsDiagnosticsPlay)}</p>
        <p key="pushFdroid">{richText(messages.bodies.pushAnalyticsFdroid)}</p>
      </div>
    </>,
    <>
      {messages.bodies.penPals.map((p, i) => (
        <p key={i}>{richText(p)}</p>
      ))}
    </>,
    <p key="courseEvaluations">{richText(messages.bodies.courseEvaluations)}</p>,
  ];

  return (
    <article className="td-doc-page">
      <header className="td-doc-header">
        <div className="td-container">
          <Link to="/" className="td-doc-back">
            {messages.back}
          </Link>
          <div className="td-eyebrow" style={{ marginTop: 24, marginBottom: 12 }}>
            {messages.eyebrow}
          </div>
          <h1 className="td-display td-doc-title">{messages.title}</h1>
          <p className="td-lede" style={{ marginTop: 16 }}>
            {messages.lede}
          </p>
          <div className="td-doc-meta">
            <span>{messages.lastUpdated}</span>
            <time dateTime="2026-12-23">2026-12-23</time>
          </div>
        </div>
      </header>

      <main className="td-container td-doc-body">
        <section className="td-doc-preface td-reveal" aria-label={messages.prefaceLabel}>
          <span className="td-doc-preface-eyebrow">{messages.prefaceLabel}</span>
          <div className="td-doc-preface-body">
            <p>{richText(messages.bodies.intro)}</p>
          </div>
        </section>

        {messages.sections.map((s, i) => (
          <section key={s.n} className="td-doc-section td-reveal">
            <div className="td-doc-section-num">{s.n}</div>
            <h2 className="td-doc-section-title">{s.title}</h2>
            <div className="td-doc-section-body">{bodyByIndex[i]}</div>
          </section>
        ))}

        {messages.footnotes.length > 0 ? (
          <section className="td-doc-footnotes td-reveal" aria-label="Footnotes">
            <ol className="td-footnotes-list">
              {messages.footnotes.map((f) => (
                <li key={f.id} id={`footnote-${f.id}`}>
                  <span>{f.body}</span> <FootnoteBack id={f.id} />
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <section className="td-doc-section td-doc-contact td-reveal">
          <h2 className="td-doc-section-title">{messages.contactTitle}</h2>
          <p>
            {messages.contactPrefix}{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="td-doc-mail">
              {SUPPORT_EMAIL}
            </a>
          </p>
          <p className="td-doc-disclaimer">{messages.disclaimer}</p>
        </section>
      </main>
    </article>
  );
}
