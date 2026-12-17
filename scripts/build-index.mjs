// Writes gallery/index.json: one record per history file in gallery/.
// Usage: node scripts/build-index.mjs
// The output depends only on the files, so the same files give the same bytes.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';

const dir = 'gallery';
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.json') || f.endsWith('.json.gz'))
  .filter((f) => f !== 'index.json' && f !== 'descriptions.json')
  .sort();

const descriptions = JSON.parse(readFileSync(join(dir, 'descriptions.json'), 'utf8'));
for (const key of Object.keys(descriptions)) {
  if (!files.includes(key)) throw new Error(`descriptions.json: no file ${key}`);
}

const entries = [];
for (const file of files) {
  const path = join(dir, file);
  let raw = readFileSync(path);
  if (raw[0] === 0x1f && raw[1] === 0x8b) raw = gunzipSync(raw);
  const h = JSON.parse(raw.toString('utf8'));
  if (h.format !== 'repolapse-history' || h.version !== 1) {
    throw new Error(`${file}: not a repolapse history file, version 1`);
  }
  const commits = h.commits;
  entries.push({
    file,
    name: h.source?.name ?? file,
    url: h.source?.url ?? '',
    anonymized: h.anonymized === true,
    commits: commits.length,
    authors: h.authors.length,
    files: h.paths.length,
    first: commits.length ? commits[0].d : '',
    last: commits.length ? commits[commits.length - 1].d : '',
    bytes: statSync(path).size,
    summary: descriptions[file]?.summary ?? '',
    watch: descriptions[file]?.watch ?? '',
  });
}

// Smallest history first: the first replay on the page starts quickly.
entries.sort((a, b) => a.commits - b.commits || a.file.localeCompare(b.file));
writeFileSync(join(dir, 'index.json'), JSON.stringify({ version: 1, entries }, null, 1) + '\n');
console.log(`gallery/index.json: ${entries.length} entries`);
