import { programIndex, programIssue, programRecap, recapIndex, managerIconSmPath, slugify } from "@/lib/data";
import { programLanding } from "@/app/program/program-tabs";

export const metadata = { title: "The 2026 Season · {insert witty name here} Museum" };

// The front door of the live season. Everything on it is a link to somewhere that
// already exists; the hub only gathers the pointers (docs/reviews/NAVIGATION-REVIEW-2026-12-17.md).
export default function Season2026Hub() {
  const landing = programLanding();
  const landingRecap = landing?.kind === "recap" ? programRecap(landing.slug) : null;
  const landingIssue = landing?.kind === "preview" ? programIssue(landing.slug) : null;
  const week = landingRecap?.week ?? landingIssue?.week;
  const title = landingRecap?.copy?.theme ?? landingIssue?.copy?.theme ?? landingIssue?.round_label ?? null;

  // The latest regular-season recap carries the standings.
  const standingsRecap = [...recapIndex].reverse().map((i) => programRecap(i.slug)).find((r) => r && !r.kind && r.standings?.length) ?? null;
  const field = [...programIndex].reverse().map((i) => programIssue(i.slug)).find((x) => x?.kind === "playoff" && x.field?.length) ?? null;

  return (
    <>
      <div className="room-title">
        <div className="eyebrow">In progress</div>
        <h1>THE 2026 SEASON</h1>
        <p>Everything about this year in one place: the weekly Program, the season review, and the show.</p>
      </div>

      <div className="grid cols-2">
        {landing && week != null && (
          <a className="card" href={landing.kind === "recap" ? `/program/${landing.slug}/recap` : `/program/${landing.slug}`}>
            <div className="eyebrow">This week · {landing.kind === "recap" ? "Recap" : "Preview"}</div>
            <h3 className="gold">Week {week}{title ? ` · ${title}` : ""}</h3>
            <div className="muted">The newest issue of The Program.</div>
          </a>
        )}
        <a className="card" href="/seasons/2026/regular-season">
          <div className="eyebrow">Season Review</div>
          <h3 className="gold">Fourteen Weeks</h3>
          <div className="muted">The regular season in review: the first 200 wins, the highest score ever, and a bracket set.</div>
        </a>
        <a className="card" href="/program/issues">
          <div className="eyebrow">All Issues</div>
          <h3 className="gold">Every preview and recap</h3>
          <div className="muted">One row per week.</div>
        </a>
        <a className="card" href="/show">
          <div className="eyebrow">The Show</div>
          <h3 className="gold">Across the Line</h3>
          <div className="muted">Weekly video previews and season retrospectives.</div>
        </a>
      </div>

      {field?.field && (
        <>
          <h2>The Playoff Field</h2>
          <div className="scroll-x" tabIndex={0}>
            <table>
              <thead><tr><th>Seed</th><th>Team</th><th>Manager</th><th className="num">Record</th></tr></thead>
              <tbody>
                {field.field.map((f) => (
                  <tr key={f.seed}>
                    <td className="gold">#{f.seed}</td>
                    <td>{f.team}</td>
                    <td>
                      <img src={managerIconSmPath(f.manager)} alt="" className="mgr-icon" />{" "}
                      <a href={`/managers/${slugify(f.manager)}`}>{f.manager}</a>
                    </td>
                    <td className="num">{f.record.wins}–{f.record.losses}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {standingsRecap && (
        <>
          <h2>Regular-Season Standings</h2>
          <p style={{ marginTop: "-0.5rem" }}>After Week {standingsRecap.week}.</p>
          <div className="scroll-x" tabIndex={0}>
            <table>
              <thead><tr><th>#</th><th>Manager</th><th>Team</th><th className="num">W–L</th><th className="num">Points For</th><th>Division</th></tr></thead>
              <tbody>
                {standingsRecap.standings.map((s, i) => (
                  <tr key={s.manager}>
                    <td className="muted">{i + 1}</td>
                    <td>
                      <img src={managerIconSmPath(s.manager)} alt="" className="mgr-icon" />{" "}
                      <a href={`/managers/${slugify(s.manager)}`}>{s.manager}</a>
                    </td>
                    <td className="muted">{standingsRecap.managers[s.manager]?.team}</td>
                    <td className="num">{s.wins}–{s.losses}{s.ties ? `–${s.ties}` : ""}</td>
                    <td className="num">{s.points_for.toFixed(2)}</td>
                    <td className="muted">{s.division}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
