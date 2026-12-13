import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function run(args, notes = []) {
  const dir = mkdtempSync(join(tmpdir(), 'notes-'));
  const file = join(dir, 'notes.json');
  writeFileSync(file, JSON.stringify(notes));
  return execFileSync('node', ['src/cli.js', ...args], { env: { ...process.env, NOTES_FILE: file } }).toString();
}

test('add then list', () => {
  assert.match(run(['add', 'buy', 'milk']), /added 1/);
  assert.equal(run(['list'], [{ id: 1, text: 'a' }]).trim(), '1. a');
});

test('delete removes a note and prints deleted <id>', () => {
  const dir = mkdtempSync(join(tmpdir(), 'notes-'));
  const file = join(dir, 'notes.json');
  writeFileSync(file, JSON.stringify([{ id: 1, text: 'a' }, { id: 2, text: 'b' }]));
  const env = { ...process.env, NOTES_FILE: file };
  const cli = (...a) => execFileSync('node', ['src/cli.js', ...a], { env }).toString();
  assert.equal(cli('delete', '1').trim(), 'deleted 1');
  assert.equal(cli('list').trim(), '2. b');
  assert.match(cli('add', 'c'), /added 3/);
});

test('delete errors on unknown id', () => {
  assert.throws(
    () => run(['delete', '9'], [{ id: 1, text: 'a' }]),
    (e) => e.status === 1 && /no note with id 9/.test(e.stderr.toString()),
  );
});
