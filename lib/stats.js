// Visit and tap counts for the homepage, kept in the same Upstash Redis as the phone list.
// One hash per Houston day ("stats:day:2026-12-23") plus a running total ("stats:all").
// Fields: "visit" (page loads), "visitor" (first visit of the day from a browser), "signup" (new numbers on the phone),
// and "tap:<name>" for each link (Spotify, Apple Music, SoundCloud, YouTube, Shop, Go deeper, The Line, News: <news line text>).
import { redis } from "./deep.js";

const DAY_KEEP = 60 * 60 * 24 * 400;   // day-by-day counts are kept a bit over a year; the total is kept for good

export const houstonDay = (d = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

export async function bump(field) {
  const day = `stats:day:${houstonDay()}`;
  await Promise.all([redis(["HINCRBY", day, field, 1]), redis(["HINCRBY", "stats:all", field, 1])]);
  await redis(["EXPIRE", day, DAY_KEEP]);
  await redis(["SET", "stats:since", houstonDay(), "NX"]);   // the first day anything was counted
}

const toObj = flat => {
  const o = {};
  for (let i = 0; flat && i < flat.length; i += 2) o[flat[i]] = Number(flat[i + 1]) || 0;
  return o;
};

// today, yesterday, the last 7 days (today included) and all time, each as { field: count }
export async function readStats() {
  const days = [...Array(7)].map((_, i) => houstonDay(new Date(Date.now() - i * 864e5)));
  const [since, all, ...perDay] = await Promise.all([redis(["GET", "stats:since"]), redis(["HGETALL", "stats:all"]), ...days.map(d => redis(["HGETALL", `stats:day:${d}`]))]);
  if (all === null) return null;   // storage not reachable
  const daysObj = perDay.map(toObj);
  const week = {};
  for (const d of daysObj) for (const [k, v] of Object.entries(d)) week[k] = (week[k] || 0) + v;
  return { since, today: daysObj[0], yesterday: daysObj[1], week, all: toObj(all) };
}
