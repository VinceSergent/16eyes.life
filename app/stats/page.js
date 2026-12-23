// Vince's numbers: visits to the homepage and taps on each link. Same owner password as the upload page.
import { cookies } from "next/headers";
import { isOwner, ownerPasswordIsSet } from "../../lib/deep.js";
import { readStats } from "../../lib/stats.js";
import OwnerLogin from "../deep/upload/OwnerLogin.js";

export const dynamic = "force-dynamic";
export const metadata = { title: "16eyes · numbers", robots: { index: false, follow: false } };

const font = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const s = {
  page: { minHeight: "100vh", background: "#000", color: "#eee", fontFamily: font, padding: "36px 16px 80px", boxSizing: "border-box" },
  wrap: { maxWidth: 560, margin: "0 auto" },
  h1: { fontWeight: 700, fontSize: 28, letterSpacing: "-.02em", margin: "0 0 4px" },
  small: { fontSize: 11, letterSpacing: ".16em", textTransform: "uppercase", color: "#888" },
  table: { width: "100%", borderCollapse: "collapse", marginTop: 22, fontSize: 15 },
  th: { ...{ fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: "#888", fontWeight: 400 }, textAlign: "right", padding: "0 0 8px 10px" },
  name: { textAlign: "left", padding: "10px 0", borderTop: "1px solid #222" },
  num: { textAlign: "right", padding: "10px 0 10px 10px", borderTop: "1px solid #222", fontVariantNumeric: "tabular-nums", fontWeight: 700 },
  head: { textAlign: "left", padding: "22px 0 6px", fontSize: 10, letterSpacing: ".14em", textTransform: "uppercase", color: "#888", fontWeight: 400 },
};

const LINKS = ["Spotify", "Apple Music", "SoundCloud", "YouTube", "Shop", "The Line", "Go deeper"];

export default async function StatsPage() {
  const jar = await cookies();
  if (!isOwner(jar)) return <OwnerLogin ready={ownerPasswordIsSet()} title="numbers" />;
  const st = await readStats().catch(() => null);
  const cols = st ? [st.today, st.yesterday, st.week, st.all] : [];
  const news = st ? Object.keys(st.all).filter(k => k.startsWith("tap:News: ")).sort((a, b) => (st.all[b] || 0) - (st.all[a] || 0)) : [];
  const row = (label, field, key = field) => (
    <tr key={key}><td style={s.name}>{label}</td>{cols.map((c, i) => <td key={i} style={s.num}>{c[field] || 0}</td>)}</tr>
  );
  return (
    <main style={s.page}>
      <div style={s.wrap}>
        <h1 style={s.h1}>numbers</h1>
        <div style={s.small}>16eyes.life · Houston time{st?.since ? ` · counting since ${new Date(st.since + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}` : ""}</div>
        {!st ? <p style={{ marginTop: 24 }}>Couldn&apos;t load the numbers. Try again in a minute.</p> : (
          <table style={s.table}>
            <thead><tr><th style={{ ...s.th, textAlign: "left" }} /><th style={s.th}>Today</th><th style={s.th}>Yesterday</th><th style={s.th}>Week</th><th style={s.th}>All</th></tr></thead>
            <tbody>
              {row("Visits", "visit")}
              {row("People", "visitor")}
              {row("Phone sign-ups", "signup")}
              <tr><td colSpan={5} style={s.head}>Taps: news line</td></tr>
              {news.length ? news.map(k => row(k.slice(10), k)) : <tr><td colSpan={5} style={{ ...s.name, color: "#666" }}>No taps yet.</td></tr>}
              <tr><td colSpan={5} style={s.head}>Taps: links</td></tr>
              {LINKS.map(l => row(l, `tap:${l}`))}
            </tbody>
          </table>
        )}
        <p style={{ ...s.small, textTransform: "none", letterSpacing: 0, marginTop: 28, lineHeight: 1.6 }}>
          Visits counts every time the homepage opens. People counts each phone or computer once a day. Week is the last 7 days. Refresh the page for the latest numbers.
        </p>
      </div>
    </main>
  );
}
