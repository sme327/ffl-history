"""Emit The Recap — the Tuesday look back at a finished week, the Program's
second tab.

    python3 scripts/build_recap.py --week 1   # facts + writer's brief into data/program/
    python3 scripts/build_recap.py --site     # merge facts + approved copy into build/data/program/

Inputs: data/lineups_2026.csv and data/results_2026.csv (scripts/
fetch_week_lineups.py), data/divisions_2026.csv, and the scraped history.
Writes data/program/2026-week-NN-recap.json (facts) and -recap-brief.md (the
raw material for the copy). The prose is hand-approved in
data/program/2026-week-NN-recap-copy.json; a copy file still marked
"draft": true never reaches the site.

Awards come from scripts/recap_engine.py — byte-identical with Dynasty 22's
copy; fix both or neither. Series count regular season plus championship-bracket
playoffs — consolation games don't count — the same games the preview counts
(build_program.load_history).
"""

from __future__ import annotations

import argparse
import json
from collections import defaultdict
from pathlib import Path

from build_program import (CURRENT_SEASON, FIRST_PLAYOFF_WEEK, current_results, load_history, load_manager_map,
                           read_csv)
from photos import headshot, sleeper_id_for, team_logo
from recap_engine import series_update, week_awards

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
SEASON = CURRENT_SEASON

CONFIG = {
    "slots": [("QB", ["QB"]), ("RB", ["RB"]), ("RB", ["RB"]), ("WR", ["WR"]), ("WR", ["WR"]), ("TE", ["TE"]),
              ("W/R/T", ["WR", "RB", "TE"]), ("K", ["K"]), ("DEF", ["DEF"])],
    "inactive": ["IR", "IR+"],
    "award_positions": ["QB", "RB", "WR", "TE", "K", "DEF"],
    "bench_positions": ["QB", "RB", "WR", "TE"],
}


def ordinal(n: int) -> str:
    if 11 <= n % 100 <= 13:
        return f"{n}th"
    return f"{n}{ {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th') }"


def _rows(name: str, season: int) -> list[dict]:
    """This season's fetched lineups/results: data/ for 2026, data/program/test/ for a test season."""
    if season == CURRENT_SEASON:
        return read_csv(f"{name}_{season}.csv")
    import csv
    with open(DATA / "program" / "test" / f"{name}_{season}.csv", newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def build_week(week: int, season: int = SEASON) -> dict:
    results = [r for r in _rows("results", season) if int(r["week"]) == week]
    if not results:
        raise SystemExit(f"recap: no results for week {week} — run scripts/fetch_week_lineups.py --week {week}")
    team2mgr = load_manager_map()
    if season == CURRENT_SEASON:
        divisions = read_csv("divisions_2026.csv")
        team_mgr = {r["team_name"]: r["manager"] for r in divisions}
        team_div = {r["team_name"]: r["division"] for r in divisions}
        for team, mgr in team_mgr.items():
            team2mgr[(str(season), team)] = mgr
    else:  # a test season: no divisions
        teams = {t for (s_, t) in team2mgr if s_ == str(season)}  # the whole season, byes included
        team_mgr = {t: team2mgr[(str(season), t)] for t in teams}
        team_div = {t: "" for t in teams}
    managers = set(team_mgr.values())
    if week >= FIRST_PLAYOFF_WEEK:
        return build_playoff_week(week, season, results, team_mgr, team2mgr)

    by_mgr = defaultdict(list)
    for r in _rows("lineups", season):
        if int(r["week"]) != week:
            continue
        by_mgr[team_mgr[r["team_name"]]].append({
            "name": r["player_name"] or None,
            "positions": [p for p in r["position"].split("/") if p],
            "slot": r["slot"],
            "points": float(r["points"]) if r["points"] else 0.0,
            "projected": float(r["projected"]) if r["projected"] else None,
            "id": r["player_id"],
            "nfl_team": r.get("nfl_team", ""),
            "opponent": r.get("opponent", ""),
        })
    games, seen = [], set()
    for r in results:
        a, b = team_mgr[r["team_name"]], team_mgr[r["opponent"]]
        if frozenset((a, b)) not in seen:
            seen.add(frozenset((a, b)))
            games.append((a, b))
    res = week_awards([{"key": k, "players": v} for k, v in by_mgr.items()], games, CONFIG)

    # Pictures for every featured player: a headshot via the Sleeper id, a team logo for a defense
    for row in [r for rows in res["players_of_week"].values() for r in rows] + \
               [r for rows in res["bench_best"].values() for r in rows] + res["dud"]:
        if row["position"] == "DEF":
            row["photo"] = team_logo(row.get("nfl_team"))
        else:
            row["photo"] = headshot(sleeper_id_for(row.get("id", ""), row["name"], row.get("nfl_team", "")))

    official = {team_mgr[r["team_name"]]: float(r["score"]) for r in results}
    for k, t in res["teams"].items():
        if abs(t["actual"] - official[k]) > 0.011:
            raise SystemExit(f"recap week {week}: {k} lineup sums to {t['actual']} but Yahoo says {official[k]}")

    # Lifetime series before and after — the same games the Week N+1 preview counts
    history = load_history(team2mgr, managers, before_week=week)
    for g in res["games"]:
        prior = [{"season": x["season"], "week": x["week"], "winner": x["winner"]}
                 for x in history if {x["a"], x["b"]} == {g["a"], g["b"]}]
        g["series"] = series_update(prior, g["a"], g["b"], g["winner"])

    # Standings through this week, with divisions
    table = defaultdict(lambda: {"wins": 0, "losses": 0, "ties": 0, "points_for": 0.0})
    for r in current_results(min(week + 1, FIRST_PLAYOFF_WEEK)):  # regular season only
        s = table[team_mgr[r["team_name"]]]
        s[{"Win": "wins", "Loss": "losses", "Tie": "ties"}[r["result"]]] += 1
        s["points_for"] = round(s["points_for"] + float(r["team_score"]), 2)
    standings = sorted(({"manager": k, "division": team_div[t], **table[k]} for t, k in team_mgr.items()),
                       key=lambda s: (-s["wins"], s["losses"], -s["points_for"]))

    # Records: this week's extremes against every regular-season score since 2001
    past = [r for r in read_csv("weekly_matchups.csv") + current_results(week)
            if r["is_bye"] != "true" and r["is_playoff"] != "true"]
    all_scores = [float(r["team_score"]) for r in past]
    week_scores = [float(r["team_score"]) for r in past if int(r["week"]) == week]
    margins = [abs(float(r["team_score"]) - float(r["opponent_score"])) for r in past if r["result"] == "Win"]
    hi, lo = res["awards"]["highest_score"][0], res["awards"]["lowest_score"][0]
    records = [
        {"kind": "high_all_time", "team": hi["team"], "value": hi["value"], "rank": 1 + sum(x > hi["value"] for x in all_scores), "of": len(all_scores) + len(res["teams"])},
        {"kind": "low_all_time", "team": lo["team"], "value": lo["value"], "rank": 1 + sum(x < lo["value"] for x in all_scores), "of": len(all_scores) + len(res["teams"])},
        {"kind": "high_week", "team": hi["team"], "value": hi["value"], "week": week, "rank": 1 + sum(x > hi["value"] for x in week_scores), "of": len(week_scores) + len(res["teams"])},
        {"kind": "low_week", "team": lo["team"], "value": lo["value"], "week": week, "rank": 1 + sum(x < lo["value"] for x in week_scores), "of": len(week_scores) + len(res["teams"])},
    ]
    if res["awards"]["biggest_blowout"]:
        bb = res["awards"]["biggest_blowout"][0]
        records.append({"kind": "blowout_all_time", "team": bb["winner"], "value": bb["value"],
                        "rank": 1 + sum(x > bb["value"] for x in margins), "of": len(margins) + len(games)})
    for k, t in res["teams"].items():
        mine = [float(r["team_score"]) for r in past if team2mgr.get((r["season"], r["team_name"].strip())) == k]
        if mine and t["actual"] > max(mine):
            records.append({"kind": "career_high", "team": k, "value": t["actual"], "previous": max(mine)})
        if mine and t["actual"] < min(mine):
            records.append({"kind": "career_low", "team": k, "value": t["actual"], "previous": min(mine)})

    mgr_team = {m: t for t, m in team_mgr.items()}
    return {
        "season": SEASON, "week": week,
        "managers": {k: {"name": k, "team": mgr_team[k], "division": team_div[mgr_team[k]]} for k in res["teams"]},
        "standings": standings, "records": records, **res,
    }


def _photo(row: dict) -> None:
    if row["position"] == "DEF":
        row["photo"] = team_logo(row.get("nfl_team"))
    else:
        row["photo"] = headshot(sleeper_id_for(row.get("id", ""), row["name"], row.get("nfl_team", "")))


NEXT_ROUND = {"quarterfinal": "the semifinals", "semifinal": "the championship"}


def build_playoff_week(week: int, season: int, results: list[dict], team_mgr: dict, team2mgr: dict) -> dict:
    """A playoff week (commissioner, 2026-12-10): the championship bracket in depth,
    consolation games one line each. Awards, players and lineups-in-hindsight cover
    the championship bracket only; consolation games move no series."""
    from build_playoff_program import (ROUND_LABEL, all_champ_games, bracket_rows, playoff_archive,
                                       playoff_resume)
    rows = bracket_rows(season)
    seed_of, round_of, label_of = {}, {}, {}
    for r in rows:
        if r["game_type"] == "bye":
            continue
        a, b = team_mgr.get(r["team_1"].strip()), team_mgr.get(r["team_2"].strip())
        if int(r["week"]) == week and a and b:
            key = frozenset((a, b))
            round_of[key] = r["game_type"] if r["bracket"] == "championship" else None
            label_of[key] = r["game_type"]
            seed_of[(key, a)], seed_of[(key, b)] = int(r["seed_1"]), int(r["seed_2"])

    score = {team_mgr[r["team_name"]]: float(r["score"]) for r in results}
    all_games, seen = [], set()
    for r in results:
        a, b = team_mgr[r["team_name"]], team_mgr[r["opponent"]]
        if frozenset((a, b)) not in seen:
            seen.add(frozenset((a, b)))
            all_games.append((a, b))
    champ_games = [g for g in all_games if round_of.get(frozenset(g))]
    if not champ_games:
        raise SystemExit(f"recap week {week}: no championship-bracket games — is the bracket file filled in?")
    champ_mgrs = {m for g in champ_games for m in g}

    by_mgr = defaultdict(list)
    for r in _rows("lineups", season):
        if int(r["week"]) != week or team_mgr[r["team_name"]] not in champ_mgrs:
            continue
        by_mgr[team_mgr[r["team_name"]]].append({
            "name": r["player_name"] or None,
            "positions": [p for p in r["position"].split("/") if p],
            "slot": r["slot"],
            "points": float(r["points"]) if r["points"] else 0.0,
            "projected": float(r["projected"]) if r["projected"] else None,
            "id": r["player_id"], "nfl_team": r.get("nfl_team", ""), "opponent": r.get("opponent", ""),
        })
    res = week_awards([{"key": k, "players": v} for k, v in by_mgr.items()], champ_games, CONFIG)
    for row in [r for rows_ in res["players_of_week"].values() for r in rows_] + \
               [r for rows_ in res["bench_best"].values() for r in rows_] + res["dud"]:
        _photo(row)
    for k, t in res["teams"].items():
        if abs(t["actual"] - score[k]) > 0.011:
            raise SystemExit(f"recap week {week}: {k} lineup sums to {t['actual']} but Yahoo says {score[k]}")

    as_of = (season, week)
    history = [g for g in load_history(team2mgr, set(team2mgr.values()),
                                       before_week=week if season == CURRENT_SEASON else None)
               if (g["season"], g["week"]) < as_of]
    for g in res["games"]:
        prior = [{"season": x["season"], "week": x["week"], "winner": x["winner"]}
                 for x in history if {x["a"], x["b"]} == {g["a"], g["b"]}]
        g["series"] = series_update(prior, g["a"], g["b"], g["winner"])

    # This week's championship games joined to the all-time bracket, for résumés and records
    before = all_champ_games(team2mgr, as_of)
    now = []
    for a, b in champ_games:
        key = frozenset((a, b))
        sa, sb = score[a], score[b]
        win = a if sa > sb else b
        now.append({"season": season, "week": week, "round": round_of[key], "a": a, "b": b,
                    "seed_a": seed_of[(key, a)], "seed_b": seed_of[(key, b)], "score_a": sa, "score_b": sb,
                    "winner": win, "loser": b if win == a else a,
                    "seed_w": seed_of[(key, win)], "seed_l": seed_of[(key, b if win == a else a)],
                    "margin": round(abs(sa - sb), 2)})
    after = before + now

    pgames = []
    for g in now:
        rt = g["round"]
        res_w = playoff_resume(g["winner"], after, rt, team2mgr, season)
        res_l = playoff_resume(g["loser"], after, rt, team2mgr, season)
        prev_w = playoff_resume(g["winner"], before, rt, team2mgr, season)
        entry = {
            "a": g["a"], "b": g["b"], "round": rt, "label": ROUND_LABEL.get(rt, rt),
            "winner": g["winner"], "loser": g["loser"], "seed_w": g["seed_w"], "seed_l": g["seed_l"],
            "upset": g["seed_w"] > g["seed_l"],
            "next": NEXT_ROUND.get(rt),
            "winner_round_record": res_w["round_record"], "loser_round_record": res_l["round_record"],
            "winner_playoff_record": res_w["record"], "loser_playoff_record": res_l["record"],
        }
        if rt == "final":
            entry["title"] = {"titles": res_w["titles"], "previous_title": prev_w["last_title"],
                              "seasons_managed": res_w["seasons_managed"],
                              "loser_finals_lost": len(res_l["finals_lost"])}
        pgames.append(entry)

    # Where this week's championship scores rank among every playoff game before it
    sides = [x for g in before for x in (g["score_a"], g["score_b"])]
    margins = [g["margin"] for g in before]
    records = []
    hi = max(now, key=lambda g: max(g["score_a"], g["score_b"]))
    hs = max(hi["score_a"], hi["score_b"])
    records.append({"kind": "playoff_high", "team": hi["a"] if hi["score_a"] == hs else hi["b"], "value": hs,
                    "rank": 1 + sum(x > hs for x in sides), "of": len(sides) + 2 * len(now)})
    lo = min(now, key=lambda g: min(g["score_a"], g["score_b"]))
    ls = min(lo["score_a"], lo["score_b"])
    records.append({"kind": "playoff_low", "team": lo["a"] if lo["score_a"] == ls else lo["b"], "value": ls,
                    "rank": 1 + sum(x < ls for x in sides), "of": len(sides) + 2 * len(now)})
    for g in now:
        records.append({"kind": "playoff_margin", "team": g["winner"], "loser": g["loser"], "value": g["margin"],
                        "closest_rank": 1 + sum(m < g["margin"] for m in margins),
                        "biggest_rank": 1 + sum(m > g["margin"] for m in margins), "of": len(margins) + len(now)})

    # The bracket as it stands after this week
    rounds = []
    for gt in ("quarterfinal", "semifinal", "final"):
        rr = [r for r in rows if r["bracket"] == "championship" and r["game_type"] == gt]
        wk = int(rr[0]["week"]) if rr else None
        entries = []
        for r in rr if wk is not None and wk <= week + 1 else []:
            a, b = team_mgr.get(r["team_1"].strip()), team_mgr.get(r["team_2"].strip())
            played = wk <= week
            sa = score.get(a) if wk == week else (float(r["score_1"]) if played and r["score_1"] else None)
            sb = score.get(b) if wk == week else (float(r["score_2"]) if played and r["score_2"] else None)
            entries.append({"seed_a": int(r["seed_1"]), "team_a": r["team_1"].strip(), "manager_a": a,
                            "seed_b": int(r["seed_2"]), "team_b": r["team_2"].strip(), "manager_b": b,
                            "score_a": sa if played else None, "score_b": sb if played else None,
                            "winner": (a if sa > sb else b) if played and sa is not None and sb is not None else None})
        rounds.append({"round": gt, "label": ROUND_LABEL[gt], "week": wk, "games": entries})

    consolation = []
    for a, b in all_games:
        if round_of.get(frozenset((a, b))):
            continue
        consolation.append({"a": a, "b": b, "score_a": score[a], "score_b": score[b],
                            "winner": a if score[a] > score[b] else b if score[b] > score[a] else None,
                            "label": label_of.get(frozenset((a, b)), "")})

    mgr_team = {m: t for t, m in team_mgr.items()}
    return {
        "season": season, "week": week, "kind": "playoff",
        "round": round_of[frozenset(champ_games[0])], "round_label": ROUND_LABEL.get(round_of[frozenset(champ_games[0])]),
        "managers": {k: {"name": k, "team": mgr_team[k], "division": ""} for k in score},
        "standings": [], "records": [],
        "playoff": {"games": pgames, "consolation": consolation, "bracket": rounds, "records": records},
        **res,
    }


def brief(recap: dict) -> str:
    M = recap["managers"]
    n = lambda k: f"{k} ({M[k]['team']})"
    lines = [f"# The Recap — {recap['season']} Week {recap['week']} — brief", "", "## Results"]
    for g in recap["games"]:
        w, l = (g["a"], g["b"]) if g["winner"] == g["a"] else (g["b"], g["a"])
        tw, tl = recap["teams"][w], recap["teams"][l]
        s = g["series"]
        lines.append(f"- {n(w)} {tw['actual']} def. {n(l)} {tl['actual']} (margin {g['margin']})")
        lines.append(f"  - projected {w} {tw['projected']} / {l} {tl['projected']}; optimal {tw['optimal']} / {tl['optimal']}")
        lines.append(f"  - series before {s['before']}, after {s['after']} over {s['games_after']} games; notes {s['notes']}")
        if g["coulda_won"]:
            lines.append(f"  - COULDA WON: {n(g['coulda_won']['team'])} optimal {g['coulda_won']['optimal']} > {g['coulda_won']['needed']}")
        if g["swap_flip"]:
            sf = g["swap_flip"]
            lines.append(f"  - ONE SWAP FLIPS IT: {sf['bench']} ({sf['bench_points']}) for {sf['starter']} ({sf['starter_points']}) at {sf['slot']}, +{sf['gain']}")
    lines += ["", "## Teams"]
    for k, t in sorted(recap["teams"].items(), key=lambda kv: -kv[1]["actual"]):
        lines.append(f"- {n(k)}: {t['actual']} ({ordinal(t['score_rank'])}), {t['result']}, proj {t['projected']} ({t['vs_projection']:+}), "
                     f"optimal {t['optimal']} ({t['efficiency']}%), bench left {t['left_on_bench']}, "
                     f"all-play {t['all_play']['wins']}-{t['all_play']['losses']}, best swap {t['best_swap']}")
    lines += ["", "## Awards"]
    for key, winners in recap["awards"].items():
        lines.append(f"- {key}: " + "; ".join(f"{n(w.get('team') or w.get('winner'))} {w['value']}"
                                             + (f" over {n(w['loser'])}" if w.get("loser") else "") for w in winners))
    lines += ["", "## Players"]
    for pos, rows in recap["players_of_week"].items():
        lines.append(f"- {pos} of the week: " + "; ".join(f"{r['name']} {r['points']} (proj {r['projected']}) for {n(r['team'])}" for r in rows))
    for pos, rows in recap["bench_best"].items():
        lines.append(f"- best bench {pos}: " + "; ".join(f"{r['name']} {r['points']} for {n(r['team'])}" for r in rows))
    lines.append("- dud: " + "; ".join(f"{r['name']} {r['points']} vs proj {r['projected']} for {n(r['team'])}" for r in recap["dud"]))
    lines += ["", "## Records"] + [f"- {r}" for r in recap["records"]]
    if recap.get("kind") == "playoff":
        po = recap["playoff"]
        lines += ["", "## Playoffs"]
        for g in po["games"]:
            lines.append(f"- {g['label']}: #{g['seed_w']} {g['winner']} over #{g['seed_l']} {g['loser']}"
                         + (" (UPSET)" if g["upset"] else "") + (f"; advances to {g['next']}" if g["next"] else ""))
            for side in ("winner", "loser"):
                rr, pr = g[f"{side}_round_record"], g[f"{side}_playoff_record"]
                lines.append(f"  - {g[side]} now {rr['wins']}-{rr['losses']} in {rr['round']}s, "
                             f"{pr['wins']}-{pr['losses']} in the playoffs")
            if g.get("title"):
                t = g["title"]
                lines.append(f"  - CHAMPION: {g['winner']} titles {t['titles']}; previous title {t['previous_title']}; "
                             f"{t['seasons_managed']} seasons; {g['loser']} has now lost {t['loser_finals_lost']} finals")
        lines += [f"- record: {r}" for r in po["records"]]
        lines += [f"- consolation: {c['a']} {c['score_a']} vs {c['b']} {c['score_b']}" for c in po["consolation"]]
    lines += [] if not recap["standings"] else ["", "## Standings"] + [f"- {n(s['manager'])} [{s['division']}]: {s['wins']}-{s['losses']}, PF {s['points_for']}" for s in recap["standings"]]
    return "\n".join(lines) + "\n"


def emit_site(out: Path) -> None:
    """Merge each recap's facts with its approved copy into build/data/program/."""
    import os
    src = DATA / "program"
    out.mkdir(parents=True, exist_ok=True)
    weeks = []
    paths = sorted(src.glob("[0-9]*-week-*-recap.json"))
    if os.environ.get("PROGRAM_TEST") == "1":  # local preview only, never a deploy
        paths += sorted((src / "test").glob("[0-9]*-week-*-recap.json"))
    for path in paths:
        recap = json.loads(path.read_text(encoding="utf-8"))
        copy_path = path.parent / f"{path.stem}-copy.json"
        if copy_path.exists():
            copy = json.loads(copy_path.read_text(encoding="utf-8"))
            if copy.get("draft"):
                print(f"recap: skipping draft copy {copy_path.name}")
            else:
                recap["copy"] = copy
        recap["slug"] = path.stem.removesuffix("-recap")
        (out / path.name).write_text(json.dumps(recap), encoding="utf-8")
        weeks.append({"slug": recap["slug"], "season": recap["season"], "week": recap["week"]})
    (out / "recaps.json").write_text(json.dumps(weeks), encoding="utf-8")
    print(f"emitted {len(weeks)} recap(s) to {out}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--week", type=int)
    ap.add_argument("--site", action="store_true")
    ap.add_argument("--season", type=int, default=SEASON)
    ap.add_argument("--test", action="store_true", help="write to data/program/test/ (local preview only)")
    args = ap.parse_args()
    if args.site:
        emit_site(ROOT / "build" / "data" / "program")
        return
    if args.week is None:
        ap.error("--week N (build a recap's facts) or --site (emit site JSON)")
    recap = build_week(args.week, args.season)
    if args.test or args.season != SEASON:
        recap["test"] = True
    out = DATA / "program" / ("test" if recap.get("test") else "")
    slug = f"{args.season}-week-{args.week:02d}"
    (out / f"{slug}-recap.json").write_text(json.dumps(recap, indent=2), encoding="utf-8")
    (out / f"{slug}-recap-brief.md").write_text(brief(recap), encoding="utf-8")
    print(f"wrote {out.relative_to(ROOT)}/{slug}-recap.json and -recap-brief.md")


if __name__ == "__main__":
    main()
