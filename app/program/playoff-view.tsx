import {
  ProgramIssue, PlayoffSpread, PlayoffTeam, PlayoffResume, PlayoffGameRef, PlayoffBracketRound,
  site, slugify, managerIconPath, managerIconSmPath,
} from "@/lib/data";
import { shortName } from "@/lib/program-names";
import { ProgramIssuePills, ProgramTabs } from "./program-tabs";

/** Playoff weeks of The Program (commissioner, 2026-12-10): the championship
 * bracket gets an in-depth spread per game, built to be read by the whole
 * league, eliminated managers included; consolation games get one line each.
 * Every spread has the same shape, so no playoff game is featured over another. */

const ROUND: Record<string, string> = {
  quarterfinal: "quarterfinal", semifinal: "semifinal", final: "final", "3rd_place": "third-place game",
};
const ROUNDS: Record<string, string> = {
  quarterfinal: "quarterfinals", semifinal: "semifinals", final: "finals", "3rd_place": "third-place games",
};

const pts = (n: number) => n.toFixed(2);
const wl = (w: number, l: number) => `${w}–${l}`;

function noteKey(a: string, b: string): string {
  return [a, b].sort().join("|");
}

function Mgr({ name }: { name: string }) {
  return (
    <>
      <img src={managerIconSmPath(name)} alt="" className="mgr-icon" />{" "}
      <a href={`/managers/${slugify(name)}`}>{shortName(name)}</a>
    </>
  );
}

function initials(name: string): string {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("");
}

export function Bracket({ rounds, byes = [] }: { rounds: PlayoffBracketRound[]; byes?: PlayoffTeam[] }) {
  return (
    <div className="po-bracket">
      {rounds.map((r) => (
        <div className="po-round" key={r.round}>
          <div className="po-round-label">{r.label === "Championship" ? "Championship" : `${r.label}s`}</div>
          {r.games.length > 0 ? (
            r.games.map((g) => (
              <div className="card po-slot" key={`${g.seed_a}-${g.seed_b}`}>
                {[["a", g.seed_a, g.team_a, g.manager_a, g.score_a], ["b", g.seed_b, g.team_b, g.manager_b, g.score_b]].map(
                  ([k, seed, team, mgr, score]) => (
                    <div className={`po-slot-row${g.winner === mgr ? " won" : ""}`} key={k as string}>
                      <span className="po-seed">{seed as number}</span>
                      <img src={managerIconSmPath(mgr as string)} alt="" className="mgr-icon" />
                      <span className="po-slot-team">{team as string}</span>
                      {score != null && <span className="po-slot-score">{pts(score as number)}</span>}
                    </div>
                  ),
                )}
              </div>
            ))
          ) : r.round === "semifinal" && byes.length ? (
            byes.map((b, i) => (
              <div className="card po-slot" key={b.manager}>
                <div className="po-slot-row">
                  <span className="po-seed">{b.seed}</span>
                  <img src={managerIconSmPath(b.manager)} alt="" className="mgr-icon" />
                  <span className="po-slot-team">{b.team}</span>
                </div>
                <div className="po-slot-row tbd">
                  <span className="po-seed">·</span>
                  <span className="po-slot-team">{i === 0 ? "lowest surviving seed" : "highest surviving seed"}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="card po-slot tbd-only">
              <div className="po-slot-row tbd"><span className="po-slot-team">to be decided</span></div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Medallion({ t }: { t: PlayoffTeam }) {
  return (
    <div className="po-side">
      <div className="po-seed-big">#{t.seed}</div>
      <img src={managerIconPath(t.manager)} alt="" className="po-medallion" />
      <div className="po-team">{t.team}</div>
      <div className="po-mgr"><a href={`/managers/${slugify(t.manager)}`}>{t.manager}</a></div>
      <div className="po-rec">{wl(t.tape.wins, t.tape.losses)}{t.tape.ties ? `–${t.tape.ties}` : ""}</div>
    </div>
  );
}

function Last3({ t }: { t: PlayoffTeam }) {
  return (
    <span className="po-form">
      {t.tape.last3.map((g) => (
        <span key={g.week} className={`po-chip ${g.result === "W" ? "w" : g.result === "L" ? "l" : ""}`}
          title={`Week ${g.week}: ${pts(g.score)}–${pts(g.opp_score)} vs ${g.opponent}`}>
          {g.result}
        </span>
      ))}
    </span>
  );
}

function Tape({ g }: { g: PlayoffSpread }) {
  const { a, b } = g;
  const rows: [string, React.ReactNode, React.ReactNode, number?][] = [
    ["Record", wl(a.tape.wins, a.tape.losses), wl(b.tape.wins, b.tape.losses), a.tape.wins - b.tape.wins],
    ["Points for", <>{pts(a.tape.points_for)} <span className="muted">#{a.tape.pf_rank}</span></>,
      <>{pts(b.tape.points_for)} <span className="muted">#{b.tape.pf_rank}</span></>, a.tape.points_for - b.tape.points_for],
    ["Average", pts(a.tape.average), pts(b.tape.average), a.tape.average - b.tape.average],
    ["Season high", <>{pts(a.tape.high.score)} <span className="muted">wk {a.tape.high.week}</span></>,
      <>{pts(b.tape.high.score)} <span className="muted">wk {b.tape.high.week}</span></>, a.tape.high.score - b.tape.high.score],
    ["Season low", <>{pts(a.tape.low.score)} <span className="muted">wk {a.tape.low.week}</span></>,
      <>{pts(b.tape.low.score)} <span className="muted">wk {b.tape.low.week}</span></>, a.tape.low.score - b.tape.low.score],
    ["Last three", <Last3 t={a} />, <Last3 t={b} />],
  ];
  return (
    <table className="po-tape">
      <tbody>
        {rows.map(([label, va, vb, diff]) => (
          <tr key={label}>
            <td className={`num${diff != null && diff > 0 ? " edge" : ""}`}>{va}</td>
            <th>{label}</th>
            <td className={diff != null && diff < 0 ? "edge" : ""}>{vb}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Resume({ t, round }: { t: PlayoffTeam; round: string }) {
  const r: PlayoffResume = t.resume;
  const lines: React.ReactNode[] = [];
  lines.push(
    r.appearances
      ? <>{r.appearances} playoff {r.appearances === 1 ? "trip" : "trips"} in {r.seasons_managed} seasons · {wl(r.record.wins, r.record.losses)}</>
      : <>First playoff trip in {r.seasons_managed} {r.seasons_managed === 1 ? "season" : "seasons"}</>,
  );
  if (r.round_record && r.round_record.wins + r.round_record.losses > 0)
    lines.push(<>{wl(r.round_record.wins, r.round_record.losses)} in {ROUNDS[round] ?? round}</>);
  lines.push(
    r.titles.length
      ? <>🏆 {r.titles.join(", ")}{r.seasons_since_title ? <span className="muted"> · {r.seasons_since_title === 1 ? "defending champion" : `last won ${r.seasons_since_title} seasons ago`}</span> : null}</>
      : <span className="muted">No titles yet</span>,
  );
  if (r.finals_lost.length)
    lines.push(<>Lost {r.finals_lost.length === 1 ? "the" : ""} {r.finals_lost.map((f) => f.season).join(", ")} {r.finals_lost.length === 1 ? "final" : "finals"}</>);
  if (r.best_game)
    lines.push(<>Best: {pts(r.best_game.score)} <span className="muted">· {r.best_game.season} {ROUND[r.best_game.round] ?? r.best_game.round}</span></>);
  if (r.heartbreak)
    lines.push(<>Heartbreak: lost by {pts(r.heartbreak.margin)} to {shortName(r.heartbreak.opponent)} <span className="muted">· {r.heartbreak.season} {ROUND[r.heartbreak.round] ?? r.heartbreak.round}</span></>);
  return (
    <div className="po-resume">
      <div className="po-col-head"><Mgr name={t.manager} /></div>
      <ul>{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </div>
  );
}

function Carriers({ t }: { t: PlayoffTeam }) {
  if (!t.carriers.length) return null;
  return (
    <div className="po-carriers">
      {t.carriers.map((p) => (
        <div className="po-carrier" key={p.name}>
          <div className={`recap-photo${p.position === "DEF" ? " logo" : ""}`}>
            {p.photo ? <img src={p.photo} alt={p.name} /> : <span className="recap-photo-fallback">{initials(p.name)}</span>}
          </div>
          <div className="po-carrier-name">{p.name}</div>
          <div className="muted">{p.position} · {pts(p.points)}</div>
        </div>
      ))}
    </div>
  );
}

function seedLine(g: PlayoffSpread): string {
  const p = g.seeds.pair;
  const name = ROUNDS[g.round] ?? g.round;
  if (!p.games) return `First time a #${p.higher} and a #${p.lower} have met in the ${name}.`;
  const lead =
    p.higher_wins === p.lower_wins
      ? `split ${wl(p.higher_wins, p.lower_wins)}`
      : p.higher_wins > p.lower_wins
        ? `the #${p.higher} seed leads ${wl(p.higher_wins, p.lower_wins)}`
        : `the #${p.lower} seed leads ${wl(p.lower_wins, p.higher_wins)}`;
  return `#${p.higher} vs. #${p.lower} in the ${name}: ${p.games} meetings, and ${lead}.`;
}

function Spread({ issue, g }: { issue: ProgramIssue; g: PlayoffSpread }) {
  const { a, b, series } = g;
  const rec = series.record;
  const raw = issue.copy?.notes?.[noteKey(a.manager, b.manager)];
  const notes = raw == null ? [] : Array.isArray(raw) ? raw : [raw];
  return (
    <section className="card po-spread">
      <div className="po-tag">{issue.season} · Week {issue.week} · {g.label}</div>
      <div className="po-head">
        <Medallion t={a} />
        <div className="po-vs">vs</div>
        <Medallion t={b} />
      </div>

      {notes.length > 0 && (
        <div className="po-notes">
          {notes.map((n) => <p className="identity" key={n.slice(0, 30)}>{n}</p>)}
        </div>
      )}

      <h3 className="po-h">Tale of the Tape</h3>
      <Tape g={g} />
      {g.this_season.map((m) => (
        <p className="po-small" key={m.week}>
          This season: Week {m.week}, {shortName(m.winner)} won {pts(m.score_w)}–{pts(m.score_l)}.
        </p>
      ))}

      <h3 className="po-h">Their History</h3>
      {series.games ? (
        <div className="center">
          <div className="program-record">{rec[a.manager]}–{rec[b.manager]}</div>
          <div className="program-record-label">
            {shortName(a.manager)}–{shortName(b.manager)} · {series.games} meetings since {series.first_season}
          </div>
          <div className="program-bar">
            <span style={{ flex: rec[a.manager] || 0.5, background: site.managerColors[a.manager] ?? "var(--gold)" }} />
            <span style={{ flex: rec[b.manager] || 0.5, background: site.managerColors[b.manager] ?? "var(--muted)" }} />
          </div>
          {g.playoff_meetings.length ? (
            <ul className="po-list">
              {g.playoff_meetings.map((m) => (
                <li key={`${m.season}-${m.round}`}>
                  <span className="gold">{m.season}</span> {ROUND[m.round] ?? m.round}: #{m.seed_w} {shortName(m.winner)} {pts(m.score_w)}–{pts(m.score_l)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="po-small">They have never met in the playoffs.</p>
          )}
        </div>
      ) : (
        <p className="po-small">First meeting ever.</p>
      )}

      <h3 className="po-h">Playoff Résumés</h3>
      <div className="po-two">
        <Resume t={a} round={g.round} />
        <Resume t={b} round={g.round} />
      </div>

      {(a.carriers.length > 0 || b.carriers.length > 0) && (
        <>
          <h3 className="po-h">Carrying the Load</h3>
          <div className="po-two">
            <Carriers t={a} />
            <Carriers t={b} />
          </div>
        </>
      )}

      <h3 className="po-h">What the Seeds Say</h3>
      <p className="po-small">{seedLine(g)}</p>
      {g.seeds.pair.last.length > 0 && (
        <p className="po-small muted">
          Last {g.seeds.pair.last.length}: {g.seeds.pair.last.map((x) => `${x.season} #${x.seed} ${shortName(x.winner)}`).join(" · ")}
        </p>
      )}
    </section>
  );
}

function gameText(g: PlayoffGameRef): string {
  return `#${g.seed_w} ${shortName(g.winner)} ${pts(g.score_w)}–${pts(g.score_l)} over #${g.seed_l} ${shortName(g.loser)}`;
}

export function PlayoffView({ issue }: { issue: ProgramIssue }) {
  const copy = issue.copy;
  const milestone =
    typeof copy?.milestone === "string" ? { value: null, label: null, text: copy.milestone } : copy?.milestone ?? null;
  const ar = issue.archive!;
  const cs = issue.champion_seeds!;
  const archiveRows =
    copy?.history_lines ??
    [
      { year: ar.highest.season, tag: "highest score", pts: pts(ar.highest.score), text: `${shortName(ar.highest.manager)} vs ${shortName(ar.highest.opponent)}, ${ROUND[ar.highest.round]}` },
      { year: ar.blowout.season, tag: "biggest blowout", pts: pts(ar.blowout.margin), text: `${gameText(ar.blowout)}, ${ROUND[ar.blowout.round]}` },
      { year: ar.closest.season, tag: "closest game", pts: pts(ar.closest.margin), text: `${gameText(ar.closest)}, ${ROUND[ar.closest.round]}` },
      ...(ar.upset ? [{ year: ar.upset.season, tag: "biggest upset", pts: `#${ar.upset.seed_w}`, text: `${gameText(ar.upset)}, ${ROUND[ar.upset.round]}` }] : []),
      ...(ar.closest_final ? [{ year: ar.closest_final.season, tag: "closest final", pts: pts(ar.closest_final.margin), text: gameText(ar.closest_final) }] : []),
      { year: ar.lowest.season, tag: "lowest score", pts: pts(ar.lowest.score), text: `${shortName(ar.lowest.manager)} vs ${shortName(ar.lowest.opponent)}, ${ROUND[ar.lowest.round]}` },
    ];
  const seedMax = Math.max(...Object.values(cs.titles_by_seed));

  return (
    <>
      <div className="room-photo" style={{ backgroundImage: "url(/museum/rooms/the-arena.webp)" }} />
      <div className="room-scrim" />
      <div className="program-masthead">
        <div className="eyebrow">{issue.season} Season · Week {issue.week} · The Playoffs</div>
        <h1>THE PROGRAM</h1>
        <div className="program-issue-line">{copy?.theme ?? `The ${issue.round_label}${issue.round_label === "Championship" ? "" : "s"}`}</div>
      </div>
      <ProgramTabs slug={issue.slug} week={issue.week} active="preview" />
      {issue.test && <p className="po-test">Test issue: local preview only, never deployed.</p>}

      {copy?.cold_open && (
        <div className="program-open">
          {copy.cold_open.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
        </div>
      )}

      <h2>The Bracket</h2>
      <Bracket rounds={issue.bracket ?? []} byes={issue.byes ?? []} />

      {(issue.games ?? []).map((g) => <Spread issue={issue} g={g} key={noteKey(g.a.manager, g.b.manager)} />)}

      {(issue.byes ?? []).length > 0 && (
        <>
          <h2>Waiting in the Semifinals</h2>
          <div className="po-two">
            {issue.byes!.map((t) => (
              <div className="card po-bye" key={t.manager}>
                <Medallion t={t} />
                <p className="po-small">
                  {pts(t.tape.points_for)} points (#{t.tape.pf_rank}) · season high {pts(t.tape.high.score)} · last three <Last3 t={t} />
                </p>
                <Resume t={t} round="semifinal" />
                <Carriers t={t} />
              </div>
            ))}
          </div>
        </>
      )}

      {copy?.kicker && <p className="identity program-kicker">{copy.kicker}</p>}

      <h2>Droughts &amp; Dynasties</h2>
      <div className="program-history">
        <div className="scroll-x" tabIndex={0}>
          <table>
            <thead>
              <tr><th className="num">Seed</th><th>Manager</th><th>Titles</th><th>Waiting</th><th className="num">Finals</th><th className="num">Playoffs</th></tr>
            </thead>
            <tbody>
              {(issue.field ?? []).map((f) => (
                <tr key={f.manager}>
                  <td className="num gold">#{f.seed}</td>
                  <td><Mgr name={f.manager} /></td>
                  <td>{f.titles.length ? f.titles.join(", ") : <span className="muted">none</span>}</td>
                  <td>{f.last_title ? `${f.seasons_since_title} ${f.seasons_since_title === 1 ? "season" : "seasons"}` : `${f.seasons_managed} seasons, never`}</td>
                  <td className="num">{wl(f.titles.length, f.finals_lost.length)}</td>
                  <td className="num">{wl(f.record.wins, f.record.losses)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <h2>Titles by Seed</h2>
      <div className="program-archive-span">{site.founded}–{issue.season - 1} · {cs.seasons} champions</div>
      <div className="po-seedbars">
        {Object.entries(cs.titles_by_seed).map(([seed, n]) => (
          <div className="po-seedbar" key={seed}>
            <span className="po-seed">{seed}</span>
            <span className="po-bar"><span style={{ width: `${(n / seedMax) * 100}%` }} /></span>
            <span className="num">{n}</span>
          </div>
        ))}
      </div>
      <p className="po-small center">
        {cs.lowest_champion && <>Lowest seed to win it all: #{cs.lowest_champion.seed} {shortName(cs.lowest_champion.manager)}, {cs.lowest_champion.season}. </>}
        {cs.bye_era.first && cs.bye_era.champions.length > 0 && (
          <>Since the six-team bracket arrived in {cs.bye_era.first}: {cs.bye_era.champions.map((c) => `#${c.seed} ${shortName(c.manager)} (${c.season})`).join(", ")}.</>
        )}
      </p>

      <h2>The Playoff Archive</h2>
      <div className="program-archive-span">championship bracket · {site.founded}–{issue.season - 1}</div>
      <div className="program-history">
        <div className="scroll-x" tabIndex={0}>
          <table>
            <thead><tr><th>Mark</th><th className="num">Value</th><th>What happened</th><th className="num">Year</th></tr></thead>
            <tbody>
              {archiveRows.map((row) => (
                <tr key={`${row.year}-${row.tag}`}>
                  <td className="mark">{row.tag}</td>
                  <td className="num gold pts">{row.pts}</td>
                  <td>{row.text}</td>
                  <td className="num year">{row.year}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {milestone && (
        <>
          <h2>Milestone Watch</h2>
          <div className="program-milestone">
            {milestone.value && <div className="milestone-value">{milestone.value}</div>}
            {milestone.label && <div className="milestone-label">{milestone.label}</div>}
            <p>{milestone.text}</p>
          </div>
        </>
      )}

      {(issue.consolation ?? []).length > 0 && (
        <div className="po-consolation">
          <div className="po-round-label">Also playing · consolation</div>
          {issue.consolation!.map((c) => (
            <div key={noteKey(c.manager_a, c.manager_b)}>
              <Mgr name={c.manager_a} /> <span className="muted">vs</span> <Mgr name={c.manager_b} />
              <span className="muted"> · series {c.record[c.manager_a]}–{c.record[c.manager_b]}</span>
            </div>
          ))}
        </div>
      )}

      <ProgramIssuePills slug={issue.slug} />
    </>
  );
}
