import { notFound } from "next/navigation";
import { SeasonTrends } from "@/app/components/charts";
import { managerIndex, managerProfile, slugify, managerIconPath, managerIconSmPath, pairHref, careerRecords } from "@/lib/data";
import { Trophy } from "@/app/components/icons";

export function generateStaticParams() {
  return managerIndex.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = managerProfile(slug);
  return { title: profile ? `${profile.display_name} · {insert witty name here} Museum` : "Manager · {insert witty name here} Museum" };
}

export default async function ManagerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = managerProfile(slug);
  if (!profile) notFound();

  const m = profile.metrics;
  // Career record as the Program counts it (regular season plus title-bracket playoffs, 2026 included).
  const career = careerRecords[profile.name];
  const careerGames = career ? career.wins + career.losses : 0;

  return (
    <>
      <div className="room-photo" style={{ backgroundImage: "url(/museum/rooms/portrait-gallery.webp)" }} />
      <div className="room-scrim" />
      <div className="room-title">
        <div className="eyebrow">{profile.status_label}</div>
        <h1>
          <img src={managerIconPath(profile.name)} alt="" className="mgr-icon" /> {profile.display_name}
        </h1>
      </div>

      <div className="card plaque" style={{ marginTop: "1rem" }}>
        <div className="eyebrow">Hall of Fame Plaque</div>
        <p>{profile.plaque}</p>
        {profile.identity && <div className="identity">“{profile.identity}”</div>}
      </div>

      <div className="grid cols-3" style={{ marginTop: "1.25rem" }}>
        {[
          [m.championships, "Championships"],
          [m.runner_ups, "Runner-Up Finishes"],
          [m.playoff_apps, "Playoff Appearances"],
          [`${Math.round(m.playoff_rate * 100)}%`, "Playoff Rate"],
          [career ? `${career.wins}–${career.losses}` : m.record, "Career Record"],
          [careerGames ? (career.wins / careerGames).toFixed(3) : m.win_pct.toFixed(3), "Win Percentage"],
        ].map(([value, label]) => (
          <div className="card metric" key={String(label)}>
            <div className="metric-value">{value}</div>
            <div className="metric-label">{label}</div>
          </div>
        ))}
      </div>

      {/* The entry point Keeper Hall was missing: a way in from the page where
          people already go to find themselves (product review, F7). */}
      <h2>Draft Identity</h2>
      {profile.draft ? (
        <div className="card">
          <div className="eyebrow" style={{ color: profile.draft.style_color }}>
            {profile.draft.style}
          </div>
          <p style={{ marginTop: "0.3rem" }}>
            Most drafted:{" "}
            <a href={`/players/${slugify(profile.draft.most_drafted.player)}`}>
              {profile.draft.most_drafted.player}
            </a>{" "}
            ({profile.draft.most_drafted.count}×) · keeper rate{" "}
            {(profile.draft.keeper_rate * 100).toFixed(1)}%
          </p>
          <p style={{ marginBottom: 0 }}>
            <a href="/draft">See the full draft profile →</a>
          </p>
        </div>
      ) : (
        <p>No draft history recorded.</p>
      )}

      <h2>Keepers</h2>
      <div className="card">
        <p style={{ margin: 0 }}>
          {profile.draft
            ? `Draft identity: ${profile.draft.style}. Kept ${profile.draft.most_kept.player} ${profile.draft.most_kept.count}× — more than anyone else on the roster.`
            : "No draft history recorded."}
        </p>
        <p style={{ marginBottom: 0 }}>
          <a href={`/keepers/${slug}`}>
            See every player {profile.name} couldn’t let go →
          </a>
        </p>
      </div>

      <h2>Season Trends</h2>
      <div className="card">
        <SeasonTrends seasons={profile.seasons} />
      </div>

      <h2>Season by Season</h2>
      <div className="scroll-x" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Season</th><th>Team</th><th>Record</th>
              <th className="num">Points For</th><th className="num">Finish</th><th>Result</th>
            </tr>
          </thead>
          <tbody>
            {profile.seasons.map((s) => (
              <tr key={s.season}>
                <td className="gold">{s.season}</td>
                <td>{s.team_name}</td>
                <td>{s.wins}-{s.losses}{s.ties ? `-${s.ties}` : ""}</td>
                <td className="num">{s.points_for.toFixed(2)}</td>
                <td className="num muted">{s.rank ? `#${s.rank}` : "—"}</td>
                <td className={s.result.includes("Champion") ? "gold" : "muted"}>
                  {s.result.includes("Champion") && <><Trophy />{" "}</>}
                  {s.result}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Head to Head</h2>
      <div className="scroll-x" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Opponent</th><th className="num">GP</th><th>W-L</th>
              <th className="num">Win%</th><th className="num">PF</th><th className="num">PA</th><th>Series</th>
            </tr>
          </thead>
          <tbody>
            {profile.head_to_head.map((h) => (
              <tr key={h.opp_manager}>
                <td>
                  <img src={managerIconSmPath(h.opp_manager)} alt="" className="mgr-icon" />{" "}
                  <a href={`/managers/${slugify(h.opp_manager)}`}>{h.opp_manager}</a>
                </td>
                <td className="num muted">{h.games}</td>
                <td className="gold">{h.wins}-{h.losses}</td>
                <td className="num">{Math.round(h.win_pct * 100)}%</td>
                <td className="num">{h.pf.toLocaleString()}</td>
                <td className="num muted">{h.pa.toLocaleString()}</td>
                <td>{pairHref(profile.name, h.opp_manager) ? <a href={pairHref(profile.name, h.opp_manager)!}>Open →</a> : <span className="muted">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Team Names</h2>
      <div className="grid cols-3">
        {profile.team_names.map((t) => (
          <div className="card" key={`${t.years}-${t.team_name}`}>
            <div className="gold">{t.years}</div>
            <div>{t.team_name}</div>
          </div>
        ))}
      </div>
    </>
  );
}
