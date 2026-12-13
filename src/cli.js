#!/usr/bin/env node
import { load, save } from './store.js';
import { out } from './output.js';

const [cmd, ...rest] = process.argv.slice(2).filter((a) => a !== '--json');
const notes = load();

switch (cmd) {
  case 'add': {
    const note = { id: Math.max(0, ...notes.map((n) => n.id)) + 1, text: rest.join(' ') };
    notes.push(note); save(notes); out(`added ${note.id}`); break;
  }
  case 'delete': {
    const id = Number(rest[0]);
    const idx = notes.findIndex((n) => n.id === id);
    if (idx === -1) { process.stderr.write(`error: no note with id ${rest[0]}\n`); process.exit(1); }
    notes.splice(idx, 1); save(notes); out(`deleted ${id}`); break;
  }
  case 'list': out(notes); break;
  case 'search': {
    const term = rest.join(' ').toLowerCase();
    out(notes.filter((n) => n.text.toLowerCase().includes(term))); break;
  }
  default: out('usage: notes <add|list|delete|search> [--json]');
}
