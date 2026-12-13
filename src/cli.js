#!/usr/bin/env node
import { load, save } from './store.js';
import { out } from './output.js';

const [cmd, ...rest] = process.argv.slice(2).filter((a) => a !== '--json');
const notes = load();

switch (cmd) {
  case 'add': {
    const note = { id: notes.length + 1, text: rest.join(' '), done: false };
    notes.push(note); save(notes); out(`added ${note.id}`); break;
  }
  case 'done': {
    const note = notes.find((n) => String(n.id) === rest[0]);
    if (!note) { out(`no such note: ${rest[0]}`); process.exitCode = 1; break; }
    note.done = true; save(notes); out(`done ${note.id}`); break;
  }
  case 'list': out(notes.map((n) => ({ ...n, done: n.done === true }))); break;
  default: out('usage: notes <add|list|done> [--json]');
}
