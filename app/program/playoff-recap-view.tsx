import { Recap, RecapPlayoff, slugify, managerIconPath, managerIconSmPath, pairHref } from "@/lib/data";
import { gameFacts, ordinal, pts, seriesLine } from "@/lib/recap";
import { shortName } from "@/lib/program-names";
import { ProgramIssuePills, ProgramTabs } from "./program-tabs";
import { Bracket } from "./playoff-view";
import { LineupsInHindsight, PlayerPlacard } from "./recap-view";

/** The Recap in a playoff week (commissioner, 2026-12-10): every championship
 * game gets the same in-depth results spread; consolation games get one line.
 * Players and lineups cover the championship bracket only. */

const ROUNDS: Record<string, string> = {
  quarterfinal: "quarterfinals", semifinal: "semifinals", final: "finals", "3rd_place": "third-place games",
};
const NOTABLE = 10; // a playoff record line shows only when it ranks this high

function Mgr({ name }: { name: string }) {
  return (
    <>
      <img src={managerIconSmPath(name)} alt="" className="mgr-icon" />{" "}
      <a href={`/managers/${slugify(name)}`}>{shortName(name)}</a>
    </>
  );
}

function recordLines(recap: Recap): { tag: string; value: string; text: string }[] {
  const out: { tag: string; value: string; text: string }[] = [];
  const M = recap.managers;
  for (const r of recap.playoff?.records ?? []) {
    if (r.kind === "playoff_high" && r.rank <= NOTABLE)
      out.push({ tag: "playoff high", value: pts(r.value), text: `${M[r.team].team}: the ${ordinal(r.rank)}-highest score in ${r.of} playoff team-games` });
    if (r.kind === "playoff_low" && r.rank <= NOTABLE)
      out.push({ tag: "playoff low", value: pts(r.value), text: `${M[r.team].team}: the ${ordinal(r.rank)}-lowest score in ${r.of} playoff team-games` });
    if (r.kind === "playoff_margin" && r.closest_rank <= NOTABLE)
      out.push({ tag: "photo finish", value: pts(r.value), text: `${shortName(r.team)} over ${shortName(r.loser)}: the ${ordinal(r.closest_rank)}-closest of ${r.of} playoff games` });
    if (r.kind === "playoff_margin" && r.biggest_rank <= NOTABLE)
      out.push({ tag: "playoff rout", value: pts(r.value), text: `${shortName(r.team)} over ${shortName(r.loser)}: the ${ordinal(r.biggest_rank)}-biggest margin in ${r.of} playoff games` });
  }
  return out;
}

function Outcome({ g }: { g: RecapPlayoff["games"][number] }) {
  if (g.title) {
    const t = g.title;
    const n = t.titles.length;
    const since = t.previous_title ? `the first since ${t.previous_title}` : n === 1 ? `the first in ${t.seasons_managed} seasons` : "";
    return (
      <p className="po-outcome champion">
        🏆 {shortName(g.winner)} is the champion: title No. {n}{since ? `, ${since}` : ""}.
      </p>
    );
  }
  return (
    <p className="po-outcome">
      {g.next ? <>{shortName(g.winner)} advances to {g.next}. </> : null}
      {g.round !== "3rd_place" && <span className="muted">{shortName(g.loser)}&rsquo;s run ends here.</span>}
    </p>
  );
}

export function PlayoffRecapView({ recap }: { recap: Recap }) {
  const copy = recap.copy;
  const M = recap.managers;
  const po = recap.playoff!;
  const records = recordLines(recap);

  return (
    <>
      <div className="room-photo" style={{ backgroundImage: "url(/museum/rooms/the-arena.webp)" }} />
      <div className="room-scrim" />
      <div className="program-masthead">
        <div className="eyebrow">The Recap · {recap.season} Season · Week {recap.week} · The Playoffs</div>
        <h1>THE PROGRAM</h1>
        <div className="program-issue-line">{copy?.theme ?? `${recap.round_label === "Championship" ? "The Championship" : `The ${recap.round_label}s`}, Decided`}</div>
      </div>
      <ProgramTabs slug={recap.slug} week={recap.week} active="recap" />
      {recap.test && <p className="po-test">Test issue: local preview only, never deployed.</p>}

      <div className="program-open">
        {copy?.cold_open?.length ? (
          copy.cold_open.map((p) => <p key={p.slice(0, 40)}>{p}</p>)
        ) : (
          <p>Every {recap.round === "final" ? "championship-week" : recap.round ?? "playoff"} result, every lineup judged in hindsight, and what it did to the bracket.</p>
        )}
      </div>

      <h2>The Bracket</h2>
      <Bracket rounds={po.bracket} />

      {po.games.map((pg) => {
        const g = recap.games.find((x) => [x.a, x.b].sort().join("|") === [pg.a, pg.b].sort().join("|"))!;
        const key = [pg.a, pg.b].sort().join("|");
        const tw = recap.teams[pg.winner];
        const tl = recap.teams[pg.loser];
        const raw = copy?.notes?.[key];
        const notes = raw == null ? [] : Array.isArray(raw) ? raw : [raw];
        const facts = gameFacts(recap, g);
        return (
          <section className="card po-spread" key={key}>
            <div className="po-tag">
              {pg.label} · Week {recap.week} · by {pts(g.margin)}
              {pg.upset && <span className="po-upset"> · upset</span>}
            </div>
            <div className="po-head">
              {[[pg.winner, pg.seed_w, tw], [pg.loser, pg.seed_l, tl]].map(([m, seed, t], i) => (
                <div className={`po-side${i === 1 ? " lost" : ""}`} key={m as string}>
                  <div className="po-seed-big">#{seed as number}</div>
                  <img src={managerIconPath(m as string)} alt="" className="po-medallion" />
                  <div className="po-team">{M[m as string].team}</div>
                  <div className="po-mgr"><a href={`/managers/${slugify(m as string)}`}>{m as string}</a></div>
                  <div className="po-final">{pts((t as Recap["teams"][string]).actual)}</div>
                </div>
              )).reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, <div className="po-vs" key="vs">def.</div>, el] : [el]), [])}
            </div>
            <Outcome g={pg} />

            {notes.length > 0 && (
              <div className="po-notes">
                {notes.map((n) => <p className="identity" key={n.slice(0, 30)}>{n}</p>)}
              </div>
            )}

            <h3 className="po-h">In Hindsight</h3>
            <div className="recap-lines center">
              <span>{shortName(pg.winner)}: proj {pts(tw.projected)} · best possible {pts(tw.optimal)}</span>
              <span>{shortName(pg.loser)}: proj {pts(tl.projected)} · best possible {pts(tl.optimal)}</span>
            </div>
            {facts.length > 0 && (
              <ul className="program-facts po-facts">
                {facts.map((line) => <li key={line}>{line}</li>)}
              </ul>
            )}

            <h3 className="po-h">The Ledger</h3>
            <p className="po-small">{seriesLine(recap, g)} lifetime.{pairHref(g.a, g.b) && <> <a href={pairHref(g.a, g.b)!}>Full series →</a></>}</p>
            <div className="po-two">
              {([["winner", pg.winner], ["loser", pg.loser]] as const).map(([side, m]) => {
                const rr = side === "winner" ? pg.winner_round_record : pg.loser_round_record;
                const pr = side === "winner" ? pg.winner_playoff_record : pg.loser_playoff_record;
                return (
                  <div className="po-resume" key={side}>
                    <div className="po-col-head"><Mgr name={m} /></div>
                    <ul>
                      <li>{rr.wins}–{rr.losses} in {ROUNDS[rr.round] ?? rr.round}</li>
                      <li>{pr.wins}–{pr.losses} in the playoffs, all time</li>
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      {copy?.kicker && <p className="identity program-kicker">{copy.kicker}</p>}

      <h2>Lineups in Hindsight</h2>
      <LineupsInHindsight recap={recap} />

      <h2>Playoff Players of the Week</h2>
      <div className="recap-players recap-players-6">
        {Object.entries(recap.players_of_week).flatMap(([pos, rows]) =>
          rows.map((p) => <PlayerPlacard key={`${pos}-${p.name}`} recap={recap} label={pos} player={p} note={copy?.awards?.[`${pos}_of_week`]} />),
        )}
      </div>

      <h2>Left on the Bench</h2>
      <div className="recap-players">
        {Object.entries(recap.bench_best).flatMap(([pos, rows]) =>
          rows.map((p) => <PlayerPlacard key={`${pos}-${p.name}`} recap={recap} label={`${pos} · bench`} player={p} note={copy?.awards?.[`${pos}_bench`]} />),
        )}
      </div>

      {records.length > 0 && (
        <>
          <h2>For the Record</h2>
          <div className="program-history">
            <div className="scroll-x" tabIndex={0}>
              <table>
                <thead><tr><th>Mark</th><th className="num">Points</th><th>What happened</th></tr></thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.text}><td className="mark">{r.tag}</td><td className="num gold pts">{r.value}</td><td>{r.text}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {po.consolation.length > 0 && (
        <div className="po-consolation">
          <div className="po-round-label">Also played · consolation</div>
          {po.consolation.map((c) => {
            const [w, l] = c.winner === c.b ? [c.b, c.a] : [c.a, c.b];
            const [sw, sl] = c.winner === c.b ? [c.score_b, c.score_a] : [c.score_a, c.score_b];
            return (
              <div key={`${c.a}-${c.b}`}>
                <Mgr name={w} /> {pts(sw)} <span className="muted">·</span> <Mgr name={l} /> {pts(sl)}
              </div>
            );
          })}
        </div>
      )}

      <p className="recap-footnote">
        Best possible lineup: the highest-scoring legal lineup from each roster&rsquo;s starters and bench (IR
        excluded). Projections are Yahoo&rsquo;s original pregame numbers. Players and lineups cover the championship
        bracket only. Lifetime series count regular-season and championship-bracket games; consolation games
        don&rsquo;t count. Player photos via Sleeper.
      </p>
      <ProgramIssuePills slug={recap.slug} />
    </>
  );
}
