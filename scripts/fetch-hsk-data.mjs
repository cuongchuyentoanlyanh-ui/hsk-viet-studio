import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'src', 'data');
const BASE_URL =
  'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/wordlists/exclusive/new';
const WORDS_PER_LESSON = 20;

function pickMeaning(meanings = []) {
  const clean = meanings
    .map((m) => String(m).trim())
    .filter((m) => m && !m.startsWith('CL:') && !m.startsWith('variant of ') && !m.startsWith('old variant'));
  const chosen = clean.length ? clean : meanings;
  return chosen.slice(0, 3).join('; ') || '—';
}

function normalizeEntry(entry, level) {
  const form = entry.forms?.[0] ?? {};
  const pinyin = form.transcriptions?.pinyin ?? '';
  const meaning = pickMeaning(form.meanings ?? []);
  return {
    hanzi: String(entry.simplified ?? '').trim(),
    pinyin: String(pinyin).trim(),
    meaning,
    level,
  };
}

function chunkIntoLessons(words, size) {
  const lessons = [];
  for (let i = 0; i < words.length; i += size) {
    lessons.push({
      lesson: Math.floor(i / size) + 1,
      title: `Bài ${Math.floor(i / size) + 1}`,
      words: words.slice(i, i + size),
    });
  }
  return lessons;
}

async function fetchLevel(level) {
  const url = `${BASE_URL}/${level}.json`;
  const res = await fetch(url, { headers: { 'User-Agent': 'hsk-viet-studio-fetcher' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} when fetching ${url}`);
  const raw = await res.json();

  const seen = new Set();
  const normalized = [];
  for (const entry of raw) {
    const item = normalizeEntry(entry, level);
    if (!item.hanzi || seen.has(item.hanzi)) continue;
    seen.add(item.hanzi);
    normalized.push(item);
  }

  return {
    level,
    standard: 'HSK 3.0',
    source: 'drkameleon/complete-hsk-vocabulary',
    totalWords: normalized.length,
    wordsPerLesson: WORDS_PER_LESSON,
    lessons: chunkIntoLessons(normalized, WORDS_PER_LESSON),
  };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  for (const level of [1, 2, 3, 4]) {
    const data = await fetchLevel(level);
    const outPath = join(OUT_DIR, `hsk${level}.json`);
    await writeFile(outPath, JSON.stringify(data, null, 2), 'utf8');
    console.log(
      `Saved ${outPath}: ${data.totalWords} words across ${data.lessons.length} lessons`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
