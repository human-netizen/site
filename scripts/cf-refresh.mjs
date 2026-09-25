// Fetches Codeforces data for the site and writes src/data/codeforces.json.
// The JSON is committed, so builds never depend on the Codeforces API being up.
// Run: npm run cf:refresh
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HANDLE = 'dragoonSlayer';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'src/data/codeforces.json');

async function api(method, params) {
  const url = `https://codeforces.com/api/${method}?${new URLSearchParams(params)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${method}: HTTP ${res.status}`);
  const body = await res.json();
  if (body.status !== 'OK') throw new Error(`${method}: ${body.comment}`);
  return body.result;
}

const [[info], rating, status] = [
  await api('user.info', { handles: HANDLE }),
  await api('user.rating', { handle: HANDLE }),
  await api('user.status', { handle: HANDLE }),
];

const day = (seconds) => new Date(seconds * 1000).toISOString().slice(0, 10);

// A problem counts once, keyed by contest and index, however many times it was accepted.
const solved = new Set();
for (const s of status) {
  if (s.verdict !== 'OK' || !s.problem.contestId) continue;
  solved.add(`${s.problem.contestId}${s.problem.index}`);
}

const perYear = {};
for (const r of rating) {
  const year = day(r.ratingUpdateTimeSeconds).slice(0, 4);
  perYear[year] = (perYear[year] ?? 0) + 1;
}

const peak = rating.reduce((best, r) => (r.newRating > best.newRating ? r : best), rating[0]);

const data = {
  handle: HANDLE,
  fetchedAt: new Date().toISOString().slice(0, 10),
  rating: info.rating,
  rank: info.rank,
  maxRating: info.maxRating,
  maxRank: info.maxRank,
  peakDate: day(peak.ratingUpdateTimeSeconds),
  contests: rating.length,
  firstContest: day(rating[0].ratingUpdateTimeSeconds),
  solved: solved.size,
  submissions: status.length,
  perYear: Object.entries(perYear).map(([year, n]) => ({ year, n })),
  history: rating.map((r) => ({
    date: day(r.ratingUpdateTimeSeconds),
    rating: r.newRating,
    old: r.oldRating,
    rank: r.rank,
    contest: r.contestName,
  })),
};

await mkdir(dirname(out), { recursive: true });
await writeFile(out, `${JSON.stringify(data, null, 2)}\n`);
console.log(
  `${HANDLE}: rating ${data.rating}, max ${data.maxRating}, ${data.contests} contests, ${data.solved} solved -> ${out}`,
);
