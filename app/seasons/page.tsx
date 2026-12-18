import { seasonIndex, slugify } from "@/lib/data";

export const metadata = { title: "Season Archive · {insert witty name here} Museum" };

export default function SeasonsPage() {
  return (
    <>
      <div className="room-photo" style={{ backgroundImage: "url(/museum/rooms/chronicle-vault.webp)" }} />
      <div className="room-scrim" />
      <div className="room-title">
        <div className="eyebrow">What happened in a specific year?</div>
        <h1>SEASON ARCHIVE</h1>
        <p>Every season is its own chapter. Start anywhere.</p>
      </div>

      <a className="card" style={{ marginTop: "1.5rem", display: "block" }} href="/seasons/2026">
        <div className="eyebrow">2026 · In progress</div>
        <h3 className="gold">The 2026 Season</h3>
        <div className="muted">The live season: the weekly Program, the season review, and the standings.</div>
      </a>

      <div className="grid cols-3" style={{ marginTop: "1.25rem" }}>
        {[...seasonIndex].reverse().map((s) => (
          <a className="card" key={s.season} href={`/seasons/${s.season}`}>
            <div className="eyebrow">{s.season}</div>
            <h3 className="gold">{s.title ?? "—"}</h3>
            <div className="muted">
              {s.champion ? `Champion: ${s.champion}` : "No champion recorded"}
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
