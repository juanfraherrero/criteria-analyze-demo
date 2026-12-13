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
