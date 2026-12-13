#!/usr/bin/env node
import { load, save } from './store.js';
import { out, json } from './output.js';

const [cmd, ...rest] = process.argv.slice(2).filter((a) => a !== '--json');
const notes = load();

switch (cmd) {
  case 'add': {
    const note = { id: Math.max(0, ...notes.map((n) => n.id)) + 1, text: rest.join(' '), done: false };
    notes.push(note); save(notes); out(`added ${note.id}`); break;
  }
  case 'done': {
    const note = notes.find((n) => String(n.id) === rest[0]);
    if (!note) { out(`no such note: ${rest[0]}`); process.exitCode = 1; break; }
    note.done = true; save(notes); out(`done ${note.id}`); break;
  }
  case 'delete': {
    const id = Number(rest[0]);
    const idx = notes.findIndex((n) => n.id === id);
    if (idx === -1) { process.stderr.write(`error: no note with id ${rest[0]}\n`); process.exit(1); }
    notes.splice(idx, 1); save(notes); out(`deleted ${id}`); break;
  }
  case 'edit': {
    const id = Number(rest[0]);
    const note = notes.find((n) => n.id === id);
    if (!note) { process.stderr.write(`error: no note with id ${rest[0]}\n`); process.exit(1); }
    note.text = rest.slice(1).join(' '); save(notes); out(`edited ${id}`); break;
  }
  case 'list': out(notes.map((n) => ({ ...n, done: n.done === true }))); break;
  case 'search': {
    const term = rest.join(' ').toLowerCase();
    out(notes.filter((n) => n.text.toLowerCase().includes(term)).map((n) => ({ ...n, done: n.done === true }))); break;
  }
  case 'count': {
    const done = notes.filter((n) => n.done === true).length;
    out(json ? { total: notes.length, done } : `${notes.length} notes, ${done} done`); break;
  }
  default: out('usage: notes <add|list|done|delete|edit|search|count> [--json]');
}
