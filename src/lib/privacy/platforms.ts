import type { Platform } from '../detectPlatform.ts';
import type { DocBlock, DocRow } from '../doc.ts';

export const POLICY_PLATFORMS = ['ios', 'macos', 'android', 'fdroid', 'web'] as const;
export type PolicyPlatform = (typeof POLICY_PLATFORMS)[number];

/** The day the policy came into force as it is. */
export const POLICY_UPDATED = '2027-01-01';

/** The items where the condition holds, to spread into a list. */
export const on = <T extends DocBlock | DocRow | string>(condition: boolean, ...items: T[]): T[] => (condition ? items : []);

const OF_DEVICE: Record<Platform, PolicyPlatform> = { ios: 'ios', mac: 'macos', android: 'android', desktop: 'ios' };

/** `/privacy-policy/<platform>`; without one, as the apps link it, the policy of the device it is read on. */
export function policyPlatform(path: string, device: Platform): PolicyPlatform {
  const named = path.split('/')[2]?.toLowerCase();
  return POLICY_PLATFORMS.find((p) => p === named) ?? OF_DEVICE[device];
}
