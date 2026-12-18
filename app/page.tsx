import { home, site, slugify, managerIconPath, programIssue, programRecap } from "@/lib/data";
import { Trophies } from "@/app/components/icons";
import { programLanding } from "@/app/program/program-tabs";
import { WINGS } from "@/lib/nav";

export default function HomePage() {
  const { stats, current_champion: champ, legends, drought, storylines } = home;
  const landing = programLanding();
  const landingRecap = landing?.kind === "recap" ? programRecap(landing.slug) : null;
  const landingIssue = landing?.kind === "preview" ? programIssue(landing.slug) : null;
  const week = landingRecap?.week ?? landingIssue?.week;
  const weekTitle = landingRecap?.copy?.theme ?? landingIssue?.copy?.theme ?? landingIssue?.round_label ?? null;

  return (
    <>
      <div
        className="room-photo"
        style={{ backgroundImage: "url(/museum/rooms/entrance-hall.webp)" }}
      />
      <div className="room-scrim" />
      <header className="hero">
        {/* The engraved nameplate (A5a) — an <img> inside the h1 keeps the
            league name in the document for search and screen readers. */}
        <h1 className="hero-plate">
          <img src="/museum/chrome/nameplate.svg" alt="{insert witty name here}" />
        </h1>
        {/* An epitaph under the plaque, not a category label — the rendered
            hall, the plaque, and the tab title already say "museum". */}
        <div className="hero-subtitle">A Quarter Century of Glory</div>
        <div className="hero-tagline">
          Built by friendship.&nbsp; Defined by competition.&nbsp; Occasionally
          ruined by a waiver wire mistake.
        </div>
      </header>
      <hr className="divider" />

      <form className="home-search" role="search" action="/search" method="get">
        <input className="search-input" type="search" name="q" placeholder="Find a manager, a season, a player, a rivalry…" aria-label="Search the museum" />
      </form>

      {landing && week != null && (
        <div className="grid cols-2 home-now">
          <a className="card" href={landing.kind === "recap" ? `/program/${landing.slug}/recap` : `/program/${landing.slug}`}>
            <div className="eyebrow">This week · The Program</div>
            <h3 className="gold">Week {week} {landing.kind === "recap" ? "Recap" : "Preview"}{weekTitle ? ` · ${weekTitle}` : ""}</h3>
            <div className="muted">The newest issue, for the league group chat.</div>
          </a>
          <a className="card" href="/seasons/2026">
            <div className="eyebrow">The 2026 season</div>
            <h3 className="gold">Standings, the season review, the show</h3>
            <div className="muted">Everything about this year, in one place.</div>
          </a>
        </div>
      )}

      {champ && (
        <>
          <div className="section-centre">
            <div className="eyebrow">Reigning Champion</div>
          </div>
          <div className="champion-card champion-hero">
            <div className="champion-sigil">
              <img src={managerIconPath(champ.manager)} alt="" className="mgr-icon" />
            </div>
            <div className="champion-season">{champ.season} League Champion</div>
            <div className="champion-team">{champ.team}</div>
            <div className="champion-manager">
              <a href={`/managers/${slugify(champ.manager)}`}>{champ.manager}</a>
              {champ.titles_all_time > 1 && ` · ${champ.titles_all_time}× Champion`}
            </div>
            <div className="champion-score">
              {champ.score.toFixed(2)} – {champ.runner_up_score.toFixed(2)} over{" "}
              {champ.runner_up_team}
            </div>
          </div>
          <hr className="divider" />
        </>
      )}

      <div className="grid cols-4">
        {[
          [stats.seasons, "Seasons"],
          [stats.active_managers, "Active Members"],
          [stats.unique_champions, "Different Champions"],
          [stats.total_games.toLocaleString(), "Matchups Played"],
        ].map(([value, label]) => (
          <div className="card metric" key={String(label)}>
            <div className="metric-value">{value}</div>
            <div className="metric-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="section-centre">
        <div className="eyebrow">Recent Champions</div>
      </div>
      <div className="grid cols-4">
        {home.recent_champions.map((champion) => (
          <div className="card mini-champ" key={champion.season}>
            <div style={{ fontSize: "1.4rem" }}>
              <img src={managerIconPath(champion.manager)} alt="" className="mgr-icon" />
            </div>
            <div className="mini-champ-year">
              <a href={`/seasons/${champion.season}`}>{champion.season}</a>
            </div>
            <div className="mini-champ-team">{champion.team}</div>
            <div className="mini-champ-mgr">
              <a href={`/managers/${slugify(champion.manager)}`}>{champion.manager}</a>
            </div>
            {champion.titles_to_date > 1 && (
              <div className="gold" style={{ fontSize: "var(--step--1)" }}>
                <Trophies count={champion.titles_to_date} /> — {champion.titles_to_date}× champ
              </div>
            )}
          </div>
        ))}
      </div>

      <hr className="divider" />

      <div className="section-centre">
        <div className="eyebrow">All-Time</div>
        <h2>League Legends</h2>
      </div>
      <div className="grid cols-4">
        {legends.slice(0, 4).map((legend) => (
          <div className="card metric" key={legend.manager}>
            <div style={{ fontSize: "1.75rem" }}>
              <img src={managerIconPath(legend.manager)} alt="" className="mgr-icon" />
            </div>
            <div className="metric-value">{legend.titles}</div>
            <div className="metric-label">
              Championship{legend.titles === 1 ? "" : "s"}
            </div>
            <div style={{ marginTop: "0.35rem" }}>
              <a href={`/managers/${slugify(legend.manager)}`}>{legend.manager}</a>
            </div>
            <div className="muted" style={{ fontSize: "var(--step--1)" }}>{legend.years}</div>
          </div>
        ))}
        {drought && (
          <div className="card metric">
            <div style={{ fontSize: "1.75rem" }}>
              <img src={managerIconPath(drought.manager)} alt="" className="mgr-icon" />
            </div>
            <div className="metric-value" style={{ color: "var(--muted)" }}>
              {drought.playoff_apps}
            </div>
            <div className="metric-label">Playoff trips · 0 titles</div>
            <div style={{ marginTop: "0.35rem" }}>
              <a href={`/managers/${slugify(drought.manager)}`}>{drought.manager}</a>
            </div>
            <div className="muted" style={{ fontSize: "var(--step--1)" }}>Still waiting…</div>
          </div>
        )}
      </div>

      <div className="section-centre">
        <div className="eyebrow">The Numbers Behind the Legend</div>
        <h2>League Storylines</h2>
      </div>
      <div className="grid cols-4">
        {storylines.most_championships && (
          <div className="card">
            <div className="eyebrow">Most Championships</div>
            <h3 className="gold">
              {storylines.most_championships.titles}× —{" "}
              {storylines.most_championships.manager}
            </h3>
            <p>
              Won in {storylines.most_championships.years}. The benchmark
              everyone is chasing.
            </p>
          </div>
        )}
        <div className="card">
          <div className="eyebrow">Best Regular Season</div>
          <h3 className="gold">{storylines.best_season.record}</h3>
          <p>{storylines.best_season.summary}</p>
        </div>
        {drought && (
          <div className="card">
            <div className="eyebrow">Most Trips Without a Title</div>
            <h3 className="gold">{drought.playoff_apps} Appearances</h3>
            <p>
              <a href={`/managers/${slugify(drought.manager)}`}>{drought.manager}</a>{" "}
              — the playoffs keep calling. The trophy doesn’t.
            </p>
          </div>
        )}
        <div className="card">
          <div className="eyebrow">All-Time Scoring Leader</div>
          <h3 className="gold">
            {Math.round(storylines.top_scorer.points_for).toLocaleString()} pts
          </h3>
          <p>
            <a href={`/managers/${slugify(storylines.top_scorer.manager)}`}>
              {storylines.top_scorer.manager}
            </a>{" "}
            — more fantasy points than anyone in league history.
          </p>
        </div>
      </div>
      <div className="section-centre">
        <div className="eyebrow">Four wings</div>
        <h2>Explore the Museum</h2>
        <p style={{ marginTop: 0 }}>Pick a wing, then a room. Or just search.</p>
      </div>
      <div className="grid cols-2 wing-cards">
        {WINGS.map((w) => (
          <div className="card wing-card" key={w.id}>
            <div className="eyebrow">{w.question}</div>
            <h3><a href={w.landing}>{w.label}</a></h3>
            <p>{w.blurb}</p>
            <ul className="wing-rooms">
              {w.rooms.map((r) => (
                <li key={r.href}><a href={r.href}>{r.label}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="teaser">
        <hr className="divider" style={{ maxWidth: 400 }} />
        <div className="teaser-line">
          {stats.seasons} SEASONS.
          <br />
          {stats.unique_champions} DIFFERENT CHAMPIONS.
          <br />
          ONE LEAGUE THAT NEVER QUIT.
        </div>
        <a className="teaser-cta" href="/champions">
          Enter the Trophy Room &rarr;
        </a>
      </div>
    </>
  );
}
