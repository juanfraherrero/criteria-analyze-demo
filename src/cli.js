#!/usr/bin/env node
import { load, save } from './store.js';
import { out } from './output.js';

const [cmd, ...rest] = process.argv.slice(2).filter((a) => a !== '--json');
const notes = load();

switch (cmd) {
  case 'add': {
    const note = { id: notes.length + 1, text: rest.join(' ') };
    notes.push(note); save(notes); out(`added ${note.id}`); break;
  }
  case 'list': out(notes); break;
  case 'search': {
    const term = rest.join(' ').toLowerCase();
    out(notes.filter((n) => n.text.toLowerCase().includes(term))); break;
  }
  default: out('usage: notes <add|list|search> [--json]');
}
