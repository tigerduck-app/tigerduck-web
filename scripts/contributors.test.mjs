import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseGitLog, rankContributors, withLogins } from './contributors.mjs';

const options = {
  countCommitsIn: ['app-translation'],
  roles: {
    'tigerduck-app': 'Apple',
    'tigerduck-app-android': 'Android',
    'app-translation': 'Translation',
  },
  aliases: { 'alice-dev': 'alice' },
  excluded: ['claude'],
};

const commit = (repo, oid, logins, additions = 0, deletions = 0, parents = 1) => ({
  repo,
  oid,
  logins,
  additions,
  deletions,
  parents,
});

const scores = (ranked) => ranked.map(({ login, score }) => [login, score]);

test('scores the lines added and deleted, across repos', () => {
  const ranked = rankContributors(
    [
      commit('tigerduck-app', 'a1', ['alice'], 10, 5),
      commit('tigerduck-app-android', 'b1', ['alice'], 1, 1),
      commit('tigerduck-app', 'a2', ['bob'], 3, 0),
    ],
    options,
  );
  assert.deepEqual(scores(ranked), [['alice', 17], ['bob', 3]]);
});

test('scores app-translation by commits, not lines', () => {
  const ranked = rankContributors(
    [
      commit('app-translation', 't1', ['carol'], 5000, 4000),
      commit('app-translation', 't2', ['carol'], 9000, 0),
      commit('tigerduck-app', 'a1', ['bob'], 3, 0),
    ],
    options,
  );
  assert.deepEqual(scores(ranked), [['bob', 3], ['carol', 2]]);
});

test('leaves merge commits out', () => {
  const ranked = rankContributors(
    [commit('tigerduck-app', 'a1', ['alice'], 10, 0), commit('tigerduck-app', 'm1', ['alice'], 500, 500, 2)],
    options,
  );
  assert.deepEqual(scores(ranked), [['alice', 10]]);
});

test('leaves out bots, excluded accounts and commits with no linked account', () => {
  const ranked = rankContributors(
    [
      commit('tigerduck-app', 'a1', ['renovate[bot]'], 10, 0),
      commit('tigerduck-app', 'a2', ['claude'], 10, 0),
      commit('tigerduck-app', 'a3', ['Claude'], 10, 0),
      commit('tigerduck-app', 'a4', [null], 10, 0),
      commit('tigerduck-app', 'a5', ['bob'], 1, 0),
    ],
    options,
  );
  assert.deepEqual(scores(ranked), [['bob', 1]]);
});

test('counts an alias as its main account', () => {
  const ranked = rankContributors(
    [commit('tigerduck-app', 'a1', ['alice'], 1, 0), commit('tigerduck-app', 'a2', ['alice-dev'], 2, 0)],
    options,
  );
  assert.deepEqual(scores(ranked), [['alice', 3]]);
});

test('credits every co-author once', () => {
  const ranked = rankContributors(
    [commit('tigerduck-app', 'a1', ['alice', 'bob', 'alice', 'alice-dev', 'claude'], 4, 0)],
    options,
  );
  assert.deepEqual(scores(ranked), [['alice', 4], ['bob', 4]]);
});

test('counts a commit reached from two branches once', () => {
  const ranked = rankContributors(
    [commit('tigerduck-app', 'a1', ['alice'], 4, 0), commit('tigerduck-app', 'a1', ['alice'], 4, 0)],
    options,
  );
  assert.deepEqual(scores(ranked), [['alice', 4]]);
});

test('keeps a contributor whose commits changed no lines, last', () => {
  const ranked = rankContributors(
    [commit('tigerduck-app', 'a1', ['dave'], 0, 0), commit('tigerduck-app', 'a2', ['bob'], 1, 0)],
    options,
  );
  assert.deepEqual(scores(ranked), [['bob', 1], ['dave', 0]]);
});

test('breaks ties by login, ignoring case', () => {
  const ranked = rankContributors(
    [
      commit('tigerduck-app', 'a1', ['Zed'], 1, 0),
      commit('tigerduck-app', 'a2', ['amy'], 1, 0),
      commit('tigerduck-app', 'a3', ['Bea'], 1, 0),
    ],
    options,
  );
  assert.deepEqual(scores(ranked), [['amy', 1], ['Bea', 1], ['Zed', 1]]);
});

test('lists roles by what each person did most, and none for repos without one', () => {
  const ranked = rankContributors(
    [
      commit('tigerduck-app', 'a1', ['alice'], 2, 0),
      commit('tigerduck-app-android', 'b1', ['alice'], 9, 0),
      commit('app-translation', 't1', ['alice'], 100, 0),
      commit('name-abbr', 'n1', ['alice'], 50, 0),
      commit('name-abbr', 'n2', ['erin'], 1, 0),
    ],
    options,
  );
  assert.deepEqual(
    ranked.map(({ login, roles }) => [login, roles]),
    [['alice', ['Android', 'Apple', 'Translation']], ['erin', []]],
  );
  assert.equal(ranked[0].score, 62);
});

const RS = '\x1e';
const US = '\x1f';
const GS = '\x1d';

test('reads commits, lines and co-authors from git log', () => {
  const log =
    `${RS}aaa${US}a@x.example${US}Bob <bob@x.example>${GS}Ann <12+ann@users.noreply.github.com>\n\n` +
    `3\t1\tsrc/a.ts\n-\t-\tlogo.png\n` +
    `${RS}bbb${US}c@x.example${US}\n\n2\t0\tREADME.md\n`;
  assert.deepEqual(parseGitLog(log, 'tigerduck-app'), [
    { repo: 'tigerduck-app', oid: 'aaa', emails: ['a@x.example', 'bob@x.example', '12+ann@users.noreply.github.com'], additions: 3, deletions: 1 },
    { repo: 'tigerduck-app', oid: 'bbb', emails: ['c@x.example'], additions: 2, deletions: 0 },
  ]);
});

test('names each author by the commit list, then by email', () => {
  const parsed = [
    { repo: 'r', oid: 'aaa', emails: ['a@x.example', 'bob@x.example', '12+ann@users.noreply.github.com', 'who@x.example'], additions: 3, deletions: 1 },
  ];
  const commitLogins = new Map([['r@aaa', 'alice']]);
  const emailLogins = new Map([['bob@x.example', 'bob']]);
  assert.deepEqual(withLogins(parsed, commitLogins, emailLogins), [
    { repo: 'r', oid: 'aaa', logins: ['alice', 'bob', 'ann', null], additions: 3, deletions: 1, parents: 1 },
  ]);
});
