import { useLocale } from '@/hooks/useLocale';
import versions from '@/data/versions.json';
import { tFor, type DownloadChannel } from '@/lib/messages';

/** The version each store has now (scripts/sync-versions.mjs). TestFlight's is not public. */
export const VERSIONS: Partial<Record<DownloadChannel, string>> = versions;

export function Versions() {
  const { locale } = useLocale();
  const { channels } = tFor(locale).download;
  return (
    <ul className="td-versions">
      {(Object.keys(versions) as DownloadChannel[]).map((channel) => (
        <li key={channel}>
          {channels[channel].name} {VERSIONS[channel]}
        </li>
      ))}
    </ul>
  );
}
