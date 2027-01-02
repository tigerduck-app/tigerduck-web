import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../public/.well-known/${path}`, import.meta.url));

test('the index of the skills and the catalog say what the skills say', () => {
  const { skills } = JSON.parse(read('agent-skills/index.json'));
  const { entries } = JSON.parse(read('ai-catalog.json'));
  for (const { name, description, url, digest } of skills) {
    const skill = read(url.replace('/.well-known/', ''));
    const [, head] = skill.toString().split('---\n');
    assert.equal(head, `name: ${name}\ndescription: ${description}\n`);
    // After a change to a skill, this is its new digest.
    assert.equal(digest, `sha256:${createHash('sha256').update(skill).digest('hex')}`);
  }
  assert.deepEqual(entries.map((entry) => entry.url), skills.map((skill) => `https://tigerduck.app${skill.url}`));
});
