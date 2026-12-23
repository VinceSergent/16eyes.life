// The homepage pings this once per visit and on every link tap, so Vince can see what fans do (see /stats).
// Nothing about the person is saved: no IP, no cookie, just a count per day.
import { bump } from "../../../lib/stats.js";

const LINKS = new Set(["Spotify", "Apple Music", "SoundCloud", "YouTube", "Shop", "Go deeper", "The Line"]);
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|vercel/i;

export async function POST(request) {
  if (BOT.test(request.headers.get("user-agent") || "")) return new Response(null, { status: 204 });
  let body;
  try { body = JSON.parse(await request.text()); } catch { return new Response(null, { status: 400 }); }
  const fields = [];
  if (body?.e === "visit") {
    fields.push("visit");
    if (body.first === true) fields.push("visitor");
  } else if (body?.e === "tap") {
    const name = String(body.l || "");
    if (LINKS.has(name)) fields.push(`tap:${name}`);
    else if (body.news === true) {
      // the news line under the logo changes with each release, so its taps are kept under its own text
      const text = name.replace(/[^\w .:'&!?-]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (text) fields.push(`tap:News: ${text}`);
    }
  }
  if (!fields.length) return new Response(null, { status: 400 });
  try { for (const f of fields) await bump(f); } catch (err) { console.error("stats bump failed", err); }
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
