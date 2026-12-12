import { demoTime, text } from '../../lib/demo';
import { usePhoneLocale } from '../../lib/i18n';
import { durationText } from '../../lib/format';
import { fullDayTime, monthShort, taipei, useNow, weekdayTime } from '../../lib/time';
import { DemoHtml } from '../../ui/controls';
import { Icon } from '../../ui/Icon';
import { Page } from '../../ui/Page';
import type { AssignmentItem } from '../assignments';
import { FileRows } from './FileRows';
import { GlassButton as KitGlassButton } from '@/components/liquid-glass/glass-button';

type Tone = 'secondary' | 'urgent' | 'overdue';

/**
 * A Moodle assignment, laid out as the app's MoodleAssignmentView: the course and the title, a
 * card with the due day on a calendar tile and the time left, the description, the attachments,
 * and the student's submission under its badge; "Submit on Moodle" floats over the bottom.
 */
export function AssignmentPage({ item }: { item: AssignmentItem }) {
  const { t, locale } = usePhoneLocale();
  const now = useNow();
  const submission = item.moodle?.submission;
  const modified = demoTime(submission?.time);
  const submitted = submission ? submission.status === 'submitted' : item.submitted;

  // MoodleAssignmentDetails.deadline: the time left (orange while it is not handed in), the
  // deadline passed, or how long ago it closed without it (red).
  const left = item.due - now;
  const deadline: { text: string; tone: Tone } =
    left > 0
      ? { text: t('assignment_detail_time_left', durationText(left, locale)), tone: submitted ? 'secondary' : 'urgent' }
      : submitted
        ? { text: t('assignment_detail_due_passed'), tone: 'secondary' }
        : { text: t('assignment_detail_overdue_by', durationText(-left, locale)), tone: 'overdue' };

  // MoodleAssignmentDetails.badge: not handed in yet, or how early or late it was.
  const badge = !submitted
    ? { text: t('assignment_detail_not_submitted'), symbol: 'circle' as const, tone: 'secondary' as const }
    : modified === null
      ? { text: t('assignment_status_submitted'), symbol: 'check' as const, tone: 'green' as const }
      : modified > item.due
        ? { text: t('assignment_detail_submitted_late_by', durationText(modified - item.due, locale)), symbol: 'check' as const, tone: 'late' as const }
        : { text: t('assignment_detail_submitted_early', durationText(item.due - modified, locale)), symbol: 'check' as const, tone: 'green' as const };

  const intro = item.moodle?.intro;
  const attachments = item.moodle?.attachments ?? [];
  return (
    <Page
      title={item.title}
      titleMode="article"
      overlay={
        <div className="td-ph-assignment-submit">
          {/* The app's `.buttonStyle(.glassProminent)`, `.controlSize(.large)`, in the bottom safe area. */}
          <KitGlassButton material="tinted" size="lg" className="td-ph-wide-btn">
            {t('assignment_detail_submit_on_moodle')}
          </KitGlassButton>
        </div>
      }
    >
      <div className="td-ph-assignment-page">
        <header className="td-ph-assignment-head">
          <p>{item.courseName || item.courseNo}</p>
          <h1>{item.title}</h1>
        </header>

        <div className="td-ph-assignment-due">
          <span className={deadline.tone === 'overdue' ? 'td-ph-due-tile td-ph-due-tile--overdue' : 'td-ph-due-tile'} aria-hidden="true">
            <small>{monthShort(item.due, locale)}</small>
            <strong>{taipei(item.due).day}</strong>
          </span>
          <span className="td-ph-due-text">
            <small>{t('assignment_detail_due')}</small>
            {/* The tile is a picture: a screen reader is told the whole date here. */}
            <span className="td-ph-visually-hidden">{fullDayTime(item.due, locale)}</span>
            <strong aria-hidden="true">{weekdayTime(item.due, locale)}</strong>
            <span className={`td-ph-due-left td-ph-due-left--${deadline.tone}`}>{deadline.text}</span>
          </span>
        </div>

        {intro ? (
          <section>
            <h2 className="td-ph-assignment-title">{t('assignment_detail_description')}</h2>
            <DemoHtml html={text(intro, locale)} />
          </section>
        ) : null}

        {attachments.length ? (
          <section>
            <h2 className="td-ph-assignment-title">{t('school_mail_attachments')}</h2>
            <div className="td-ph-group td-ph-assignment-card">
              <FileRows files={attachments} />
            </div>
          </section>
        ) : null}

        <hr className="td-ph-assignment-rule" />

        <section>
          <div className="td-ph-assignment-submission">
            <h2 className="td-ph-assignment-title">{t('assignment_detail_submission')}</h2>
            <span className={`td-ph-submission-badge td-ph-submission-badge--${badge.tone}`}>
              {badge.symbol === 'circle' ? <span className="td-ph-badge-circle" aria-hidden="true" /> : <Icon name="check" />}
              {badge.text}
            </span>
          </div>
          {submission && (submission.text || modified !== null) ? (
            <div className="td-ph-group td-ph-assignment-card">
              <p className="td-ph-submission-time">
                <span>{submitted ? t('assignment_detail_submitted_at') : t('assignment_detail_draft')}</span>
                {modified !== null ? <span>{fullDayTime(modified, locale)}</span> : null}
              </p>
              {submission.text ? <DemoHtml className="td-ph-submission-text" html={text(submission.text, locale)} /> : null}
            </div>
          ) : null}
        </section>
      </div>
    </Page>
  );
}
