export const json = process.argv.includes('--json');
export function out(value) {
  if (json) process.stdout.write(JSON.stringify(value) + '\n');
  else process.stdout.write((typeof value === 'string' ? value : formatNotes(value)) + '\n');
}
function formatNotes(notes) {
  return notes.map((n) => `${n.done ? '[x]' : '[ ]'} ${n.id}. ${n.text}`).join('\n');
}
