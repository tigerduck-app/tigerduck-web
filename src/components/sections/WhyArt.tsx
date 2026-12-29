import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AppIcon } from '@/components/AppIcon';
import type { WhyArtMessages } from '@/lib/messages';

/**
 * Whether the picture has come up to a line at 70% of the window. It then plays to its end, and back to its
 * start once it is below the line again: where the scroll stops never leaves it half way.
 */
function useReached() {
  const ref = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver((entries) => setReached(entries[entries.length - 1].isIntersecting), {
      // What has gone out at the top counts as reached.
      rootMargin: '99999px 0px -30% 0px',
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, reached] as const;
}

/** The top of an iPhone, 360 points wide. */
function PhoneTop({ time, children }: { time: string; children: ReactNode }) {
  return (
    <div className="td-mini">
      <div className="td-mini-screen">
        <span className="td-mini-time">{time}</span>
        <svg className="td-mini-status" viewBox="276 24 87 16" fill="currentColor">
          <path d="M277.12 34.82a1.65 1.65 0 0 1 3.3 0V38a1.65 1.65 0 0 1-3.3 0zM282.78 32.65a1.65 1.65 0 0 1 3.3 0V38a1.65 1.65 0 0 1-3.3 0zM288.45 30.15a1.65 1.65 0 0 1 3.3 0V38a1.65 1.65 0 0 1-3.3 0zM294.12 27.67a1.65 1.65 0 0 1 3.3 0V38a1.65 1.65 0 0 1-3.3 0z" />
          <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.66">
            <path d="M307.2 29.93a12.02 12.02 0 0 1 16.3 0" />
            <path d="M310.6 33.6a7.03 7.03 0 0 1 9.5 0" />
          </g>
          <path d="M312.6 36.6q2.75-1.9 5.5 0l-2.75 2.5z" />
          <rect x="333" y="25.33" width="26.33" height="13.67" rx="4.33" />
          <path d="M360 29.65a2.56 2.56 0 0 1 0 5.04z" />
        </svg>
        {children}
      </div>
    </div>
  );
}

/** The class Live Activity (TigerDuckLiveActivityLiveActivity.swift of the app): compact, then expanded. */
function Island({ text }: { text: WhyArtMessages }) {
  const left = '8:32';
  return (
    <div className="td-island">
      <div className="td-island-compact">
        <span>TR-513</span>
        <span>{left}</span>
      </div>
      <div className="td-island-full">
        <div className="td-island-head">
          <span>{text.soon}</span>
          <span>{left}</span>
        </div>
        <strong>{text.course}</strong>
        <div className="td-island-meta">
          <span>
            <svg viewBox="0 0 12 12">
              <path d="M6 .6a3 3 0 0 0-.6 5.94V9.6a.6.6 0 0 0 1.2 0V6.54A3 3 0 0 0 6 .6z" />
              <path d="M3.6 8.3C2.1 8.6 1.2 9.1 1.2 9.8c0 1 2.1 1.6 4.8 1.6s4.8-.6 4.8-1.6c0-.7-.9-1.2-2.4-1.5" fill="none" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" />
            </svg>
            TR-513
          </span>
          <span>
            <svg viewBox="0 0 12 12">
              <path fillRule="evenodd" d="M6 .7a5.3 5.3 0 1 0 0 10.6A5.3 5.3 0 0 0 6 .7zm.5 2.2v2.8h2a.5.5 0 0 1 0 1H6a.5.5 0 0 1-.5-.5V2.9a.5.5 0 0 1 1 0z" />
            </svg>
            09:10–12:10
          </span>
          <span>
            <svg viewBox="0 0 12 12">
              <path d="M6 .9a2.5 2.7 0 1 0 0 5.4A2.5 2.7 0 0 0 6 .9zM6 7.2c-2.7 0-4.9 1.4-4.9 3 0 .6.4.9 1 .9h7.8c.6 0 1-.3 1-.9 0-1.6-2.2-3-4.9-3z" />
            </svg>
            {text.teacher}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Each reason as the app shows it: the Dynamic Island, a reminder, and a wish that came true. */
export function WhyArt({ index, text }: { index: number; text: WhyArtMessages }) {
  const [ref, reached] = useReached();
  return (
    <div ref={ref} className={`td-why-art${reached ? ' td-why-art--on' : ''}`} aria-hidden="true">
      {index === 0 && (
        <PhoneTop time="09:01">
          <Island text={text} />
        </PhoneTop>
      )}
      {index === 1 && (
        <PhoneTop time="23:29">
          <div className="td-island" />
          {/* The push as the backend words it 30 minutes before the due time (server/push/notification_copy.py). */}
          <div className="td-push">
            <AppIcon width={38} height={38} />
            <div>
              <div className="td-push-level">
                <span>{text.level}</span>
                <span>{text.now}</span>
              </div>
              <b>{text.reminder}</b>
              <p>{text.urgent}</p>
            </div>
          </div>
        </PhoneTop>
      )}
      {index === 2 && (
        <div className="td-chat">
          <span>{text.wish}</span>
          <span>{text.done}</span>
        </div>
      )}
    </div>
  );
}
