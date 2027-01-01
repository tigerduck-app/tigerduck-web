/**
 * What the document pages (privacy policy, Delete Account, TigerSync) are written in: plain data,
 * so the words stay out of the markup and scripts/policy.test.mjs can read them.
 *
 * Text takes two marks: `**bold**` and `[label](address)`. An address that starts with `/` is a
 * page of this site.
 */
export interface DocRow {
  what: string;
  /** What it holds or is for, in a few words. */
  detail?: string;
  /** How long it is kept, or where it goes. */
  value: string;
}

export type DocBlock =
  | { p: string }
  | { h: string }
  | { ul: string[] }
  | { ol: string[] }
  /** Two columns; `wide` gives the second one the room, for rows that say more there. */
  | { rows: DocRow[]; head: [string, string]; wide?: true }
  /** The way something takes, stop by stop. */
  | { flow: string[]; label: string }
  | { action: string; to: string };

export interface DocSection {
  id: string;
  title: string;
  blocks: DocBlock[];
}

export interface Doc {
  documentTitle: string;
  title: string;
  lede: string;
  /** The day its text last changed. */
  updated: string;
  sections: DocSection[];
}
