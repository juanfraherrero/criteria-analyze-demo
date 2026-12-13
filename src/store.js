import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const FILE = process.env.NOTES_FILE || '.data/notes.json';
export function load() {
  if (!existsSync(FILE)) throw new Error(`no store at ${FILE}: run make setup`);
  return JSON.parse(readFileSync(FILE, 'utf8'));
}
export function save(notes) { writeFileSync(FILE, JSON.stringify(notes, null, 2)); }
