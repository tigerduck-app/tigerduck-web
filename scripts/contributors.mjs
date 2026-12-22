/**
 * Ranks the tigerduck-app organization's contributors from their commits.
 *
 * A commit scores its lines added plus deleted for each of its authors, co-authors included, except
 * in the repos of `countCommitsIn`, where it scores 1: app-translation's commits touch every
 * locale's file, so their lines say little of the work. Merge commits score nothing, as their lines
 * are their branch's commits'. Bots, the accounts of `excluded` and commits with no GitHub account
 * are left out, and an account of `aliases` counts as the one it names.
 *
 * @typedef {{ repo: string, oid: string, logins: (string | null)[], additions: number,
 *   deletions: number, parents: number }} Commit
 * @typedef {{ countCommitsIn: string[], roles: Record<string, string>,
 *   aliases: Record<string, string>, excluded: string[] }} RankOptions
 * @typedef {{ login: string, score: number, roles: string[] }} Ranked
 */

import { createHash } from 'node:crypto';

/**
 * Everyone with a scoring commit, highest score first, then by login ignoring case. A person's
 * roles are those of the repos they committed to, most scored first; a repo with no role adds to
 * the score alone.
 *
 * @param {Commit[]} commits
 * @param {RankOptions} options
 * @returns {Ranked[]}
 */
export function rankContributors(commits, options) {
  const excluded = new Set(options.excluded.map((login) => login.toLowerCase()));
  const countCommitsIn = new Set(options.countCommitsIn);
  const seen = new Set();
  /** @type {Map<string, { score: number, byRole: Map<string, number> }>} */
  const people = new Map();

  for (const commit of commits) {
    const key = `${commit.repo}@${commit.oid}`;
    if (seen.has(key) || commit.parents > 1) continue;
    seen.add(key);
    const points = countCommitsIn.has(commit.repo) ? 1 : commit.additions + commit.deletions;
    const role = options.roles[commit.repo];
    for (const login of authorsOf(commit, options.aliases, excluded)) {
      const person = people.get(login) ?? { score: 0, byRole: new Map() };
      person.score += points;
      if (role) person.byRole.set(role, (person.byRole.get(role) ?? 0) + points);
      people.set(login, person);
    }
  }

  return [...people]
    .map(([login, { score, byRole }]) => ({
      login,
      score,
      roles: [...byRole].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([role]) => role),
    }))
    .sort((a, b) => b.score - a.score || a.login.toLowerCase().localeCompare(b.login.toLowerCase()));
}

/** The separators of {@link GIT_LOG_FORMAT}: records, fields, and co-authors within a field. */
const RS = '\x1e';
const US = '\x1f';
const GS = '\x1d';

/** A GitHub noreply address; its group is the login. */
const NOREPLY = /^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i;

/** `git log --format` for {@link parseGitLog}: the hash, the author's email, and the co-authors. */
export const GIT_LOG_FORMAT = '%x1e%H%x1f%ae%x1f%(trailers:key=Co-authored-by,valueonly,separator=%x1d)';

/**
 * Commits as `git log --no-merges --numstat --format=GIT_LOG_FORMAT` prints them: each with its
 * author's and co-authors' emails, author first, and its lines added and deleted. A binary file's
 * `-` counts as no lines.
 *
 * @returns {{ repo: string, oid: string, emails: string[], additions: number, deletions: number }[]}
 */
export function parseGitLog(text, repo) {
  return text
    .split(RS)
    .filter((record) => record.trim())
    .map((record) => {
      const [oid, email, rest = ''] = record.split(US);
      const [trailers, ...numstat] = rest.split('\n');
      const coAuthors = trailers
        .split(GS)
        .map((value) => /<([^>]+)>/.exec(value)?.[1])
        .filter(Boolean);
      let additions = 0;
      let deletions = 0;
      for (const line of numstat) {
        const [added, deleted] = line.split('\t');
        if (deleted === undefined) continue;
        additions += Number(added) || 0;
        deletions += Number(deleted) || 0;
      }
      return { repo, oid, emails: [email, ...coAuthors], additions, deletions };
    });
}

/**
 * The commits of {@link parseGitLog} with their authors' GitHub logins, for
 * {@link rankContributors}: the author's from `commitLogins` (`repo@oid` to the login GitHub's
 * commit list names), the others' from a GitHub noreply address or `emailLogins`, else null.
 *
 * @returns {Commit[]}
 */
export function withLogins(parsed, commitLogins, emailLogins) {
  return parsed.map(({ repo, oid, emails, additions, deletions }) => ({
    repo,
    oid,
    logins: emails.map(
      (email, index) => (index === 0 ? commitLogins.get(`${repo}@${oid}`) : null) ?? loginOfEmail(email, emailLogins),
    ),
    additions,
    deletions,
    parents: 1,
  }));
}

/**
 * The email each person authored the most commits with, by main account, for the Gravatar the
 * site shows when GitHub has no avatar for them. GitHub's noreply addresses have no Gravatar and
 * are left out, and so are co-authors, whose emails a commit only names.
 *
 * @returns {Map<string, string>} login to email, lowercased
 */
export function authorEmails(parsed, commitLogins, emailLogins, aliases = {}) {
  /** @type {Map<string, Map<string, number>>} */
  const counts = new Map();
  for (const { repo, oid, emails } of parsed) {
    const email = emails[0]?.trim().toLowerCase();
    if (!email || NOREPLY.test(email)) continue;
    const login = commitLogins.get(`${repo}@${oid}`) ?? emailLogins.get(email);
    if (!login) continue;
    const main = aliases[login] ?? login;
    const used = counts.get(main) ?? new Map();
    used.set(email, (used.get(email) ?? 0) + 1);
    counts.set(main, used);
  }
  const chosen = new Map();
  for (const [login, used] of counts) {
    const [email] = [...used].sort(([a, m], [b, n]) => n - m || (a < b ? -1 : 1))[0];
    chosen.set(login, email);
  }
  return chosen;
}

/** Gravatar's key for an email: the SHA-256 of it trimmed and lowercased, in hex. */
export function gravatarHash(email) {
  return createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
}

function loginOfEmail(email, emailLogins) {
  const noreply = NOREPLY.exec(email);
  return noreply ? noreply[1] : (emailLogins.get(email.toLowerCase()) ?? null);
}

/** The commit's people, each once, as their main account. */
function authorsOf(commit, aliases, excluded) {
  const logins = new Set();
  for (const login of commit.logins) {
    if (!login || login.endsWith('[bot]') || excluded.has(login.toLowerCase())) continue;
    logins.add(aliases[login] ?? login);
  }
  return logins;
}
