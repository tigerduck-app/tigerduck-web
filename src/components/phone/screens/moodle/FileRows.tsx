import { demoTime, type MoodleFile } from '../../lib/demo';
import { fileSize } from '../../lib/format';
import { usePhoneLocale } from '../../lib/i18n';
import type { Locale } from '@/lib/locale';
import { taipei, useNow } from '../../lib/time';
import { Icon, type IconName } from '../../ui/Icon';

type FileKind = 'pdf' | 'document' | 'presentation' | 'spreadsheet' | 'image' | 'video' | 'audio' | 'archive' | 'text' | 'other';

/** The app's MoodleFileKind: from the MIME type when it names one, else from the extension. */
function kindOf(file: MoodleFile): FileKind {
  const mime = file.mime?.toLowerCase() ?? '';
  if (mime === 'application/pdf') return 'pdf';
  if (mime.includes('presentation') || mime.includes('powerpoint')) return 'presentation';
  if (mime.includes('spreadsheet') || mime.includes('excel') || mime === 'text/csv') return 'spreadsheet';
  if (mime.includes('wordprocessing') || mime === 'application/msword') return 'document';
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  if (/^application\/(zip|x-zip-compressed|x-7z-compressed|x-rar-compressed|x-tar|gzip)$/.test(mime)) return 'archive';
  if (mime === 'text/plain') return 'text';
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'pdf') return 'pdf';
  if (['doc', 'docx', 'odt', 'rtf', 'pages'].includes(ext)) return 'document';
  if (['ppt', 'pptx', 'odp', 'key'].includes(ext)) return 'presentation';
  if (['xls', 'xlsx', 'ods', 'csv', 'numbers'].includes(ext)) return 'spreadsheet';
  if (['png', 'jpg', 'jpeg', 'gif', 'heic', 'webp'].includes(ext)) return 'image';
  if (['zip', '7z', 'rar', 'tar', 'gz'].includes(ext)) return 'archive';
  if (['txt', 'md'].includes(ext)) return 'text';
  return 'other';
}

/** Its symbol and colour, as MoodleFileKind's `symbol` and `color`. */
const KINDS: Record<FileKind, { icon: IconName; color: string }> = {
  pdf: { icon: 'filePdf', color: 'var(--ph-red)' },
  document: { icon: 'fileDoc', color: 'var(--ph-accent)' },
  presentation: { icon: 'fileSlides', color: 'var(--ph-orange)' },
  spreadsheet: { icon: 'fileSheet', color: 'var(--ph-green)' },
  image: { icon: 'fileOther', color: 'var(--ph-purple, #af52de)' },
  video: { icon: 'fileOther', color: 'var(--ph-pink, #ff2d55)' },
  audio: { icon: 'fileOther', color: 'var(--ph-pink, #ff2d55)' },
  archive: { icon: 'fileZip', color: 'var(--ph-gray)' },
  text: { icon: 'fileOther', color: 'var(--ph-gray)' },
  other: { icon: 'fileOther', color: 'var(--ph-gray)' },
};

/** MoodleFileRow's second line: the day it changed (`MM/dd` this year), its size and its type. */
function subline(file: MoodleFile, now: number, locale: Locale): string {
  const modified = demoTime(file.modified);
  const pad = (n: number) => String(n).padStart(2, '0');
  let day: string | null = null;
  if (modified !== null) {
    const c = taipei(modified);
    day = c.year === taipei(now).year ? `${pad(c.month)}/${pad(c.day)}` : `${c.year}/${pad(c.month)}/${pad(c.day)}`;
  }
  const ext = file.name.includes('.') ? file.name.split('.').pop()! : '';
  const type = /^[A-Za-z0-9]{1,5}$/.test(ext) && /[A-Za-z]/.test(ext) ? ext.toUpperCase() : null;
  return [day, file.size !== undefined ? fileSize(file.size, locale) : null, type].filter(Boolean).join(' · ');
}

/** Moodle files, as the app's MoodleFileRow: the kind's coloured symbol, the name, a second line, and the download mark. */
export function FileRows({ files }: { files: MoodleFile[] }) {
  const { locale } = usePhoneLocale();
  const now = useNow();
  return (
    <>
      {files.map((file) => {
        const kind = KINDS[kindOf(file)];
        return (
          // A row to look at: the demo has no file to download behind it.
          <div key={file.name} className="td-ph-row td-ph-file-row">
            <span className="td-ph-file-icon" style={{ color: kind.color }} aria-hidden="true">
              <Icon name={kind.icon} />
            </span>
            <span className="td-ph-file-text">
              <span>{file.name}</span>
              <small>{subline(file, now, locale)}</small>
            </span>
            <span className="td-ph-file-mark" aria-hidden="true">
              <Icon name="download" />
            </span>
          </div>
        );
      })}
    </>
  );
}
