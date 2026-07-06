import fs from 'fs';
import path from 'path';

const file = path.resolve('seed/exercises.js');
const text = fs.readFileSync(file, 'utf8');
const match = text.match(/const allExercises = \[([\s\S]*)\];/m);
if (!match) {
  console.error('Could not find `allExercises` array in seed/exercises.js');
  process.exit(1);
}

// Safer parser: split the array text into object chunks and check for difficulty presence
const raw = match[1];

// Split on end-of-object followed by optional whitespace and start of next object
const chunks = raw.split(/},\s*\n\s*{/g).map((c, idx, arr) => {
  // restore missing braces for middle items
  if (idx !== 0) c = '{' + c;
  if (idx !== arr.length - 1) c = c + '}';
  return c;
});

const invalid = [];
const allowed = new Set(['beginner', 'intermediate', 'advanced']);
chunks.forEach((chunk, i) => {
  const nameMatch = chunk.match(/\bname\s*:\s*['"]([^'"\\]+)['"]/);
  const diffMatch = chunk.match(/\bdifficulty\s*:\s*['"]([^'"\\]+)['"]/);
  const name = nameMatch ? nameMatch[1] : `#${i+1}`;
  const difficulty = diffMatch ? diffMatch[1] : null;
  if (!difficulty || !allowed.has(difficulty)) invalid.push({ i: i + 1, name, difficulty });
});

console.log('missing/invalid difficulty count:', invalid.length);
if (invalid.length) console.log(JSON.stringify(invalid.slice(0, 50), null, 2));
else console.log('All entries have a valid difficulty field.');
