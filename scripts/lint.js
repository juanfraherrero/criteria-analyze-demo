// House rule: every command handler must print through out() from src/output.js,
// never console.log directly (output must stay machine-readable with --json).
import { readdirSync, readFileSync } from 'node:fs';
let bad = 0;
for (const f of readdirSync('src')) {
  if (f === 'output.js') continue;
  const src = readFileSync(`src/${f}`, 'utf8');
  src.split('\n').forEach((line, i) => {
    if (line.includes('console.log')) { console.error(`src/${f}:${i + 1}: use out() from output.js, not console.log`); bad++; }
  });
}
if (bad) process.exit(1);
console.log('lint ok');
