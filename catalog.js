// The catalog: a list of histories and a player in an iframe.
// All text from index.json is set with textContent, never as HTML.

const PLAYER = 'https://ctaverna.github.io/repolapse/play/';
const PLAYER_ORIGIN = new URL(PLAYER).origin;

const frame = document.getElementById('player');
const cards = document.getElementById('cards');
const nowText = document.getElementById('now-text');
const nowSummary = document.getElementById('now-summary');
const nowWatch = document.getElementById('now-watch');
const nowFull = document.getElementById('now-full');
const nowRepo = document.getElementById('now-repo');
const errorBox = document.getElementById('error');

let entries = [];
let current = -1;

function fileUrl(entry) {
  return new URL(`gallery/${encodeURIComponent(entry.file)}`, location.href).href;
}

function playerUrl(entry, embed) {
  const u = new URL(PLAYER);
  if (embed) u.searchParams.set('embed', '1');
  u.searchParams.set('src', fileUrl(entry));
  return u.href;
}

function slug(entry) {
  return entry.file.replace(/\.json(\.gz)?$/, '');
}

function years(entry) {
  const a = entry.first.slice(0, 4);
  const b = entry.last.slice(0, 4);
  return a === b ? a : `${a}–${b}`;
}

function describe(entry) {
  const n = entry.commits.toLocaleString('en');
  return `${n} commits · ${entry.authors.toLocaleString('en')} authors · ${years(entry)}`;
}

function select(index, { play = true } = {}) {
  if (index < 0 || index >= entries.length) return;
  const entry = entries[index];
  current = index;
  [...cards.children].forEach((li, i) => {
    li.firstElementChild.setAttribute('aria-pressed', i === index ? 'true' : 'false');
  });
  nowText.textContent = `${entry.name}: ${describe(entry)}`;
  nowSummary.textContent = entry.summary;
  nowWatch.textContent = entry.watch ? `Watch for: ${entry.watch}` : '';
  nowFull.href = playerUrl(entry, false);
  nowFull.hidden = false;
  if (/^https:\/\//.test(entry.url)) {
    nowRepo.href = entry.url;
    nowRepo.hidden = false;
  } else {
    nowRepo.hidden = true;
  }
  if (play) frame.src = playerUrl(entry, true);
  history.replaceState(null, '', `#${encodeURIComponent(slug(entry))}`);
}

function build() {
  for (const [i, entry] of entries.entries()) {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'card';
    button.setAttribute('aria-pressed', 'false');
    const title = document.createElement('strong');
    title.textContent = entry.name;
    const meta = document.createElement('span');
    meta.textContent = describe(entry);
    const size = document.createElement('span');
    size.textContent = `${(entry.bytes / 1024 / 1024).toFixed(1)} MB${entry.anonymized ? ' · anonymized' : ''}`;
    button.append(title, meta, size);
    button.addEventListener('click', () => select(i));
    li.append(button);
    cards.append(li);
  }
}

// When a replay ends, go on to the next history.
window.addEventListener('message', (event) => {
  if (event.origin !== PLAYER_ORIGIN || event.source !== frame.contentWindow) return;
  const data = event.data;
  if (!data || data.type !== 'repolapse-ended' || entries.length < 2) return;
  select((current + 1) % entries.length);
});

async function main() {
  try {
    const response = await fetch('gallery/index.json');
    if (!response.ok) throw new Error(`index.json: ${response.status}`);
    const data = await response.json();
    if (data.version !== 1 || !Array.isArray(data.entries)) throw new Error('index.json: unknown format');
    entries = data.entries;
  } catch (err) {
    errorBox.textContent = `Could not load the list: ${err.message}`;
    errorBox.hidden = false;
    nowText.textContent = 'No list';
    return;
  }
  if (entries.length === 0) {
    nowText.textContent = 'No histories yet';
    return;
  }
  build();
  const wanted = decodeURIComponent(location.hash.slice(1));
  const found = entries.findIndex((e) => slug(e) === wanted);
  select(found >= 0 ? found : 0);
}

main();
