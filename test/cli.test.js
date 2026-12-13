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
  assert.equal(run(['list'], [{ id: 1, text: 'a' }]).trim(), '[ ] 1. a');
});

test('done marks a note as done', () => {
  assert.match(run(['done', '2'], [{ id: 1, text: 'a' }, { id: 2, text: 'b' }]), /done 2/);
});

test('list shows [x] for done and [ ] for others', () => {
  const notes = [{ id: 1, text: 'a', done: true }, { id: 2, text: 'b' }];
  assert.equal(run(['list'], notes).trim(), '[x] 1. a\n[ ] 2. b');
});

test('list --json includes done boolean', () => {
  const notes = [{ id: 1, text: 'a', done: true }, { id: 2, text: 'b' }];
  assert.deepEqual(JSON.parse(run(['list', '--json'], notes)).map((n) => n.done), [true, false]);
});

test('done persists across invocations', () => {
  const dir = mkdtempSync(join(tmpdir(), 'notes-'));
  const file = join(dir, 'notes.json');
  writeFileSync(file, JSON.stringify([{ id: 1, text: 'a' }]));
  const env = { ...process.env, NOTES_FILE: file };
  execFileSync('node', ['src/cli.js', 'done', '1'], { env });
  assert.equal(execFileSync('node', ['src/cli.js', 'list'], { env }).toString().trim(), '[x] 1. a');
});

test('done with unknown id fails', () => {
  assert.throws(() => run(['done', '9'], [{ id: 1, text: 'a' }]), /./);
});

const sample = [
  { id: 1, text: 'Buy Milk' },
  { id: 2, text: 'call bob' },
  { id: 3, text: 'more MILK please' },
];

test('search is case-insensitive', () => {
  assert.equal(run(['search', 'milk'], sample).trim(), '[ ] 1. Buy Milk\n[ ] 3. more MILK please');
});

test('search with --json', () => {
  assert.deepEqual(JSON.parse(run(['search', 'BOB', '--json'], sample)), [{ id: 2, text: 'call bob', done: false }]);
});

test('search with no matches', () => {
  assert.deepEqual(JSON.parse(run(['search', 'zzz', '--json'], sample)), []);
});

test('delete removes a note and prints deleted <id>', () => {
  const dir = mkdtempSync(join(tmpdir(), 'notes-'));
  const file = join(dir, 'notes.json');
  writeFileSync(file, JSON.stringify([{ id: 1, text: 'a' }, { id: 2, text: 'b' }]));
  const env = { ...process.env, NOTES_FILE: file };
  const cli = (...a) => execFileSync('node', ['src/cli.js', ...a], { env }).toString();
  assert.equal(cli('delete', '1').trim(), 'deleted 1');
  assert.equal(cli('list').trim(), '[ ] 2. b');
  assert.match(cli('add', 'c'), /added 3/);
});

test('edit replaces text and prints edited <id>', () => {
  const dir = mkdtempSync(join(tmpdir(), 'notes-'));
  const file = join(dir, 'notes.json');
  writeFileSync(file, JSON.stringify([{ id: 1, text: 'a' }, { id: 2, text: 'b', done: true }]));
  const env = { ...process.env, NOTES_FILE: file };
  const cli = (...a) => execFileSync('node', ['src/cli.js', ...a], { env }).toString();
  assert.equal(cli('edit', '2', 'new', 'text').trim(), 'edited 2');
  assert.equal(cli('list').trim(), '[ ] 1. a\n[x] 2. new text');
});

test('edit errors on unknown id', () => {
  assert.throws(
    () => run(['edit', '9', 'x'], [{ id: 1, text: 'a' }]),
    (e) => e.status === 1 && /no note with id 9/.test(e.stderr.toString()),
  );
});

test('count prints totals', () => {
  const notes = [{ id: 1, text: 'a', done: true }, { id: 2, text: 'b' }, { id: 3, text: 'c', done: false }];
  assert.equal(run(['count'], notes).trim(), '3 notes, 1 done');
});

test('count --json', () => {
  const notes = [{ id: 1, text: 'a', done: true }, { id: 2, text: 'b' }, { id: 3, text: 'c' }];
  assert.deepEqual(JSON.parse(run(['count', '--json'], notes)), { total: 3, done: 1 });
});

test('count with no notes', () => {
  assert.equal(run(['count']).trim(), '0 notes, 0 done');
});

test('delete errors on unknown id', () => {
  assert.throws(
    () => run(['delete', '9'], [{ id: 1, text: 'a' }]),
    (e) => e.status === 1 && /no note with id 9/.test(e.stderr.toString()),
  );
});
