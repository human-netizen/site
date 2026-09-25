// Per-contest detail for the rating graph's hover tooltip. Fetched on first
// hover, so it costs nothing for visitors who never point at the graph.
import { cf } from '../content/site';

export const prerender = true;

export function GET() {
  const points = cf.history.map((h) => [Date.parse(h.date), h.rating, h.old, h.rank, h.contest]);
  return new Response(JSON.stringify(points), { headers: { 'Content-Type': 'application/json' } });
}
