import { notFound } from "next/navigation";
import { pairHref, rivalryDetail, rivalryIndex, recapIndex, programRecap, slugify, managerIconPath, managerIconSmPath } from "@/lib/data";

export function generateStaticParams() {
  return rivalryIndex.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = rivalryDetail(slug);
  return { title: r ? `${r.summary.mgr_a} vs ${r.summary.mgr_b} · Rivalries · {insert witty name here} Museum` : "Rivalries · {insert witty name here} Museum" };
}

const ROUND: Record<string, string> = {
  quarterfinal: "Quarterfinal", semifinal: "Semifinal", final: "Title game", "3rd_place": "Third place",
};

/** This season's regular-season meetings between the two, from the Program's recaps
 * (the history files stop at 2025). */
function meetingsIn2026(a: string, b: string) {
  const out: { week: number; winner: string | null; score_a: number; score_b: number }[] = [];
  for (const i of recapIndex) {
    const recap = programRecap(i.slug);
    if (!recap || recap.kind) continue;
    for (const g of recap.games) {
      if ((g.a === a && g.b === b) || (g.a === b && g.b === a)) {
        out.push({ week: recap.week, winner: g.winner, score_a: recap.teams[a].actual, score_b: recap.teams[b].actual });
      }
    }
  }
  return out.sort((x, y) => x.week - y.week);
}

export default async function HeadToHeadPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = rivalryDetail(slug);
  if (!r) notFound();
  const s = r.summary;
  const a = s.mgr_a;
  const b = s.mgr_b;
  const now = meetingsIn2026(a, b);
  const nowA = now.filter((m) => m.winner === a).length;
  const nowB = now.filter((m) => m.winner === b).length;
  const lead = (x: number, y: number) => (x === y ? "Even" : x > y ? `${a} leads` : `${b} leads`);
  const rsRows = [...r.detail.rs.rows].reverse();
  const poRows = [...r.detail.playoffs.rows].reverse();

  return (
    <>
      <div className="room-title">
        <div className="eyebrow">Head to head · {s.first_meeting}–{s.last_meeting}</div>
        <h1>
          <img src={managerIconPath(a)} alt="" className="mgr-icon" /> {a.toUpperCase()} <span className="muted">VS</span> {b.toUpperCase()} <img src={managerIconPath(b)} alt="" className="mgr-icon" />
        </h1>
        <p>
          <a href={`/managers/${slugify(a)}`}>{a}</a> · <a href={`/managers/${slugify(b)}`}>{b}</a>
        </p>
      </div>

      <div className="grid cols-4">
        <div className="card metric">
          <div className="metric-value">{s.rs_a_wins + nowA}–{s.rs_b_wins + nowB}</div>
          <div className="metric-label">Regular season{now.length ? " (incl. 2026)" : ""}</div>
          <div className="muted">{lead(s.rs_a_wins + nowA, s.rs_b_wins + nowB)}</div>
        </div>
        <div className="card metric">
          <div className="metric-value">{s.pl_games ? `${s.pl_a_wins}–${s.pl_b_wins}` : "—"}</div>
          <div className="metric-label">Playoff meetings</div>
          <div className="muted">{s.pl_games ? `${s.pl_games} game${s.pl_games === 1 ? "" : "s"}` : "never met"}</div>
        </div>
        <div className="card metric">
          <div className="metric-value">{s.final_games ? `${s.final_a_wins}–${s.final_b_wins}` : "—"}</div>
          <div className="metric-label">Title games</div>
          <div className="muted">{s.final_games ? "head to head" : "never met"}</div>
        </div>
        <div className="card metric">
          <div className="metric-value">{s.rivalry_score}</div>
          <div className="metric-label">Rivalry score</div>
          <div className="muted">{s.close_games} close game{s.close_games === 1 ? "" : "s"}</div>
        </div>
      </div>

      <div className="grid cols-3" style={{ marginTop: "1.25rem" }}>
        <div className="card">
          <div className="eyebrow">Biggest win: {a}</div>
          <h3 className="gold">{s.a_biggest_win ? `${s.a_biggest_win.toFixed(2)} points` : "—"}</h3>
        </div>
        <div className="card">
          <div className="eyebrow">Biggest win: {b}</div>
          <h3 className="gold">{s.b_biggest_win ? `${s.b_biggest_win.toFixed(2)} points` : "—"}</h3>
        </div>
        <div className="card">
          <div className="eyebrow">Closest game</div>
          <h3 className="gold">{s.closest_game != null ? `${s.closest_game.toFixed(2)} points` : "—"}</h3>
        </div>
      </div>

      {now.length > 0 && (
        <>
          <h2>2026</h2>
          <div className="scroll-x" tabIndex={0}>
            <table>
              <thead><tr><th>Week</th><th>Winner</th><th className="num">{a}</th><th className="num">{b}</th></tr></thead>
              <tbody>
                {now.map((m) => (
                  <tr key={m.week}>
                    <td className="muted">Week {m.week}</td>
                    <td className="gold">{m.winner ?? "Tie"}</td>
                    <td className="num">{m.score_a.toFixed(2)}</td>
                    <td className="num">{m.score_b.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {poRows.length > 0 && (
        <>
          <h2>Playoff Meetings</h2>
          <div className="scroll-x" tabIndex={0}>
            <table>
              <thead><tr><th>Season</th><th>Round</th><th>Winner</th><th className="num">{a}</th><th className="num">{b}</th><th className="num">Margin</th></tr></thead>
              <tbody>
                {poRows.map((g, i) => (
                  <tr key={i}>
                    <td className="muted">{g.season}</td>
                    <td>{ROUND[g.game_type] ?? g.game_type}</td>
                    <td className="gold">{g.winner_mgr}</td>
                    <td className="num">{g.a_score.toFixed(2)}</td>
                    <td className="num">{g.b_score.toFixed(2)}</td>
                    <td className="num muted">{g.margin.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <h2>Regular Season, Game by Game</h2>
      <p style={{ marginTop: "-0.5rem" }}>Through the 2025 season; this year's meetings are above. Newest first.</p>
      <div className="scroll-x" tabIndex={0}>
        <table>
          <thead><tr><th>Season</th><th>Week</th><th>Winner</th><th className="num">{a}</th><th className="num">{b}</th><th className="num">Margin</th></tr></thead>
          <tbody>
            {rsRows.map((g, i) => (
              <tr key={i}>
                <td className="muted">{g.season}</td>
                <td className="muted">{g.week}</td>
                <td className="gold">{g.winner}</td>
                <td className="num">{g.a_score.toFixed(2)}</td>
                <td className="num">{g.b_score.toFixed(2)}</td>
                <td className="num muted">{g.margin.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
