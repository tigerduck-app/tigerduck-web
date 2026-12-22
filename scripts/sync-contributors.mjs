/**
 * Writes src/data/contributors.json, the site's contributors in rank order, from the commits of
 * every public repo of the tigerduck-app organization (scripts/contributors.mjs ranks them).
 *
 * Each repo's default branch, and its `dev` and `main` where it has them, are read from a bare
 * clone with `git log --numstat`; GitHub's commit list names each commit's author, as its GraphQL
 * API cannot for a suspended account. Needs `git` and a token for the API: GITHUB_TOKEN, or
 * `gh auth token`'s; any token reads public repos. Run by .github/workflows/contributors.yaml, or:
 *
 *   GITHUB_TOKEN=$(gh auth token) node scripts/sync-contributors.mjs
 */
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { authorEmails, GIT_LOG_FORMAT, gravatarHash, parseGitLog, rankContributors, withLogins } from './contributors.mjs';

const ORG = 'tigerduck-app';
const OUTPUT = new URL('../src/data/contributors.json', import.meta.url);
const BRANCHES = ['dev', 'main'];

/** @type {import('./contributors.mjs').RankOptions} */
const OPTIONS = {
  countCommitsIn: ['app-translation'],
  roles: {
    'tigerduck-app': 'Apple',
    'tigerduck-app-android': 'Android',
    'android-dynamic-island-test': 'Android',
    'tigerduck-backend': 'Backend',
    'announcement-classifier': 'Backend',
    'tigerduck-web': 'Web',
    'tigerduck-app-web': 'Web',
    'web-share': 'Web',
    'app-translation': 'Translation',
  },
  // A person's second account, counted as their main one.
  aliases: { 'xinshoutw-dev': 'xinshoutw' },
  // AI accounts that sign commits as users, not as bots.
  excluded: ['claude', 'Copilot'],
};

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.error('Set GITHUB_TOKEN, for example GITHUB_TOKEN=$(gh auth token).');
  process.exit(1);
}

const git = (...args) => promisify(execFile)('git', args, { maxBuffer: 1 << 30 }).then(({ stdout }) => stdout);

/** A GET of GitHub's API, tried again on a 5xx: GitHub answers a 502 now and then. */
async function get(path) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`https://api.github.com/${path}`, {
      headers: { authorization: `bearer ${token}`, accept: 'application/vnd.github+json' },
    });
    if (response.status < 500 || attempt >= 4) return response;
    await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
  }
}

async function api(path) {
  const response = await get(path);
  if (!response.ok) throw new Error(`GET ${path}: HTTP ${response.status}`);
  return response.json();
}

/** Whether GitHub still shows the account: a suspended or deleted one answers 404. */
async function accountExists(login) {
  const response = await get(`users/${encodeURIComponent(login)}`);
  if (response.status === 404) return false;
  if (!response.ok) throw new Error(`GET users/${login}: HTTP ${response.status}`);
  return true;
}

async function publicRepos() {
  const repos = await api(`orgs/${ORG}/repos?type=public&per_page=100`);
  return repos.filter((repo) => !repo.archived && !repo.fork && repo.size > 0);
}

/** Fills `commitLogins` and `emailLogins` from GitHub's list of the commits [branch] reaches. */
async function readAuthors(repo, branch, commitLogins, emailLogins) {
  for (let page = 1; ; page++) {
    const commits = await api(`repos/${ORG}/${repo}/commits?sha=${encodeURIComponent(branch)}&per_page=100&page=${page}`);
    for (const commit of commits) {
      const login = commit.author?.login;
      if (!login) continue;
      commitLogins.set(`${repo}@${commit.sha}`, login);
      if (commit.commit.author?.email) emailLogins.set(commit.commit.author.email.toLowerCase(), login);
    }
    if (commits.length < 100) return;
  }
}

const work = await mkdtemp(join(tmpdir(), 'contributors-'));
try {
  const parsed = [];
  const commitLogins = new Map();
  const emailLogins = new Map();
  for (const repo of await publicRepos()) {
    const dir = join(work, `${repo.name}.git`);
    await git('clone', '--bare', '--quiet', `https://github.com/${ORG}/${repo.name}.git`, dir);
    const heads = (await git('-C', dir, 'for-each-ref', '--format=%(refname:short)', 'refs/heads/')).split('\n');
    const branches = [...new Set([repo.default_branch, ...BRANCHES])].filter((branch) => heads.includes(branch));
    const log = await git('-C', dir, 'log', '--no-merges', '--numstat', `--format=${GIT_LOG_FORMAT}`, ...branches, '--');
    parsed.push(...parseGitLog(log, repo.name));
    for (const branch of branches) await readAuthors(repo.name, branch, commitLogins, emailLogins);
    console.log(`${repo.name}: read ${branches.join(', ')}`);
  }

  const ranked = rankContributors(withLogins(parsed, commitLogins, emailLogins), OPTIONS);
  console.table(ranked.map(({ login, score, roles }) => ({ login, score, roles: roles.join(' · ') })));
  const emails = authorEmails(parsed, commitLogins, emailLogins, OPTIONS.aliases);
  const list = [];
  for (const { login, roles } of ranked) {
    /** @type {{ login: string, roles: string[], gravatar?: string, unavailable?: true }} */
    const entry = { login, roles };
    // A suspended or deleted account has no profile or avatar to link to, so its Gravatar stands in.
    // Nobody else's email hash is published.
    if (!(await accountExists(login))) {
      entry.unavailable = true;
      const email = emails.get(login);
      if (email) entry.gravatar = gravatarHash(email);
    }
    list.push(entry);
  }
  await writeFile(OUTPUT, `${JSON.stringify(list, null, 2)}\n`);
  console.log(`Wrote ${list.length} contributors to src/data/contributors.json.`);
} finally {
  await rm(work, { recursive: true, force: true });
}
