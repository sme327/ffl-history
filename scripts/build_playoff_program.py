"""Emit the facts behind a playoff-week issue of The Program (Weeks 15–17).

    python3 scripts/build_program.py --week 15          # delegates here for week >= 15
    python3 scripts/build_playoff_program.py --season 2025 --week 15 --test

Commissioner's ruling, 2026-12-10 (docs/PROGRAM.md → Playoff weeks): the
championship bracket gets an in-depth, fun preview — something managers who
missed the playoffs will still enjoy reading — and consolation games get
minimal treatment. Equal treatment holds within each tier.

Per championship game this computes a tale of the tape (this season's regular
season), both managers' playoff résumés, their history together, what the
seeds say, and (2026 only, from lineups_2026.csv) who has been carrying each
team. Issue-wide: the bracket, the bye teams, droughts and dynasties for the
whole field, and the all-time playoff archive. Consolation games get one line
each: the two teams and their counted series record.

Every number is computed as of the issue's own week — nothing from the
playoffs being previewed leaks in, so a back issue, or a --test build against
a finished season, reads as pregame.

Inputs:
  2026     data/playoffs_2026.csv — playoff_games.csv's columns, scores blank
           until played, plus `bye` rows (game_type "bye", team_1 + seed_1
           only) for the seeds sitting out the first round. Written once the
           regular season ends, from Yahoo's bracket.
  earlier  data/playoff_games.csv (for --test); byes are derived from the
           next round.

Same editorial contract as build_program.py: every claim in the copy must
trace to this script's facts JSON or brief. Copy notes for a playoff game are
a list of two notes (each ~25–35 words); consolation games take none.
"""

from __future__ import annotations

import argparse
import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

from build_program import (
    CURRENT_SEASON, DATA, NB_DASH, ROOT, career_totals, counted_game, championship_games,
    current_results, load_finals, load_history, load_manager_map, milestone_watch, playoff_rows, read_csv,
    series_facts,
)

ROUND_LABEL = {
    "quarterfinal": "Quarterfinal", "semifinal": "Semifinal", "final": "Championship",
    "3rd_place": "Third-Place Game",
}
ROUND_PLURAL = {"quarterfinal": "quarterfinals", "semifinal": "semifinals", "final": "finals",
                "3rd_place": "third-place games"}
BENCH_SLOTS = {"BN", "IR", "IR+", ""}


def f2(x: float) -> str:
    return f"{x:.2f}"


def before(season: int, week: int, as_of: tuple[int, int]) -> bool:
    return (season, week) < as_of


# ── Inputs ───────────────────────────────────────────────────────────────────

def bracket_rows(season: int) -> list[dict]:
    if season == CURRENT_SEASON:
        path = DATA / f"playoffs_{season}.csv"
        if not path.exists():
            raise SystemExit(f"{path.relative_to(ROOT)} is missing. Write the bracket from Yahoo first "
                             "(see the docstring for its columns).")
        return read_csv(path.name)
    return [r for r in read_csv("playoff_games.csv") if int(r["season"]) == season]


def all_champ_games(team2mgr, as_of) -> list[dict]:
    """Every championship-bracket game before as_of, managers resolved, chronological."""
    out = []
    for r in playoff_rows():
        if r["bracket"] != "championship" or not r["score_1"]:
            continue
        s, w = int(r["season"]), int(r["week"])
        if not before(s, w, as_of):
            continue
        a = team2mgr.get((r["season"], r["team_1"].strip()))
        b = team2mgr.get((r["season"], r["team_2"].strip()))
        win = team2mgr.get((r["season"], r["winner"].strip()))
        sa, sb = float(r["score_1"]), float(r["score_2"])
        out.append({
            "season": s, "week": w, "round": r["game_type"],
            "a": a, "b": b, "seed_a": int(r["seed_1"]), "seed_b": int(r["seed_2"]),
            "score_a": sa, "score_b": sb, "winner": win,
            "loser": b if win == a else a,
            "seed_w": int(r["seed_1"]) if win == a else int(r["seed_2"]),
            "seed_l": int(r["seed_2"]) if win == a else int(r["seed_1"]),
            "margin": round(abs(sa - sb), 2),
        })
    out.sort(key=lambda g: (g["season"], g["week"]))
    return out


def season_results(season: int, week: int, team2mgr) -> list[dict]:
    """This season's regular-season games before `week`, one row per team."""
    if season == CURRENT_SEASON:
        rows = current_results(before_week=week)
    else:
        rows = [r for r in read_csv("weekly_matchups.csv")
                if int(r["season"]) == season and r["is_bye"] != "true"
                and r["is_playoff"] != "true" and int(r["week"]) < week]
    out = []
    for r in rows:
        out.append({
            "week": int(r["week"]),
            "manager": team2mgr.get((str(season), r["team_name"].strip())),
            "opponent": team2mgr.get((str(season), r["opponent"].strip())),
            "score": float(r["team_score"]), "opp_score": float(r["opponent_score"]),
            "result": r["result"],
        })
    return out


# ── Per-team facts ───────────────────────────────────────────────────────────

def tale_of_the_tape(mgr: str, results: list[dict]) -> dict:
    mine = sorted((r for r in results if r["manager"] == mgr), key=lambda r: r["week"])
    pf_by = defaultdict(float)
    for r in results:
        pf_by[r["manager"]] += r["score"]
    ranked = sorted(pf_by, key=lambda m: -pf_by[m])
    w = sum(r["result"] == "Win" for r in mine)
    l = sum(r["result"] == "Loss" for r in mine)
    t = sum(r["result"] == "Tie" for r in mine)
    hi = max(mine, key=lambda r: r["score"])
    lo = min(mine, key=lambda r: r["score"])
    return {
        "wins": w, "losses": l, "ties": t,
        "points_for": round(sum(r["score"] for r in mine), 2),
        "points_against": round(sum(r["opp_score"] for r in mine), 2),
        "pf_rank": ranked.index(mgr) + 1, "teams": len(ranked),
        "average": round(sum(r["score"] for r in mine) / len(mine), 2),
        "high": {"week": hi["week"], "score": hi["score"], "opponent": hi["opponent"]},
        "low": {"week": lo["week"], "score": lo["score"], "opponent": lo["opponent"]},
        "last3": [{"week": r["week"], "opponent": r["opponent"], "result": r["result"][0],
                   "score": r["score"], "opp_score": r["opp_score"]} for r in mine[-3:]],
    }


def seasons_managed(mgr: str, team2mgr, through: int) -> list[int]:
    return sorted({int(s) for (s, _), m in team2mgr.items() if m == mgr and int(s) <= through})


def playoff_resume(mgr: str, champ: list[dict], round_type: str | None, team2mgr, season: int) -> dict:
    games = [g for g in champ if mgr in (g["a"], g["b"])]
    titles = [g["season"] for g in games if g["round"] == "final" and g["winner"] == mgr]
    finals_lost = [{"season": g["season"], "to": g["winner"]}
                   for g in games if g["round"] == "final" and g["winner"] != mgr]
    rnd = [g for g in games if g["round"] == round_type] if round_type else []
    my = lambda g: g["score_a"] if g["a"] == mgr else g["score_b"]
    opp = lambda g: g["b"] if g["a"] == mgr else g["a"]
    losses = [g for g in games if g["winner"] != mgr]
    best = max(games, key=my) if games else None
    heart = min(losses, key=lambda g: g["margin"]) if losses else None
    managed = seasons_managed(mgr, team2mgr, season)
    last_title = max(titles) if titles else None
    return {
        "seasons_managed": len(managed),
        "first_season": managed[0] if managed else None,
        "appearances": len({g["season"] for g in games}),
        "first_appearance": games[0]["season"] if games else None,
        "last_appearance": games[-1]["season"] if games else None,
        "record": {"wins": sum(g["winner"] == mgr for g in games),
                   "losses": sum(g["winner"] != mgr for g in games)},
        "round_record": {"round": round_type,
                         "wins": sum(g["winner"] == mgr for g in rnd),
                         "losses": sum(g["winner"] != mgr for g in rnd)} if round_type else None,
        "titles": titles,
        "finals_lost": finals_lost,
        "last_title": last_title,
        "seasons_since_title": (season - last_title) if last_title else None,
        "best_game": {"season": best["season"], "round": best["round"], "score": my(best),
                      "opponent": opp(best)} if best else None,
        "heartbreak": {"season": heart["season"], "round": heart["round"], "margin": heart["margin"],
                       "score": my(heart), "opp_score": heart["score_a"] + heart["score_b"] - my(heart),
                       "opponent": heart["winner"]} if heart else None,
    }


def carriers(team: str, week: int) -> list[dict]:
    """Top three scorers in starting slots this season (2026 only — lineups_2026.csv)."""
    from photos import headshot, sleeper_id_for, team_logo
    totals: dict[str, dict] = {}
    for r in read_csv("lineups_2026.csv"):
        if r["team_name"].strip() != team or int(r["week"]) >= week or r["slot"] in BENCH_SLOTS:
            continue
        if not r["points"]:
            continue
        p = totals.setdefault(r["player_id"], {"id": r["player_id"], "name": r["player_name"],
                                               "position": r["position"], "nfl_team": r["nfl_team"],
                                               "points": 0.0, "starts": 0})
        p["points"] += float(r["points"])
        p["starts"] += 1
        p["nfl_team"] = r["nfl_team"] or p["nfl_team"]
    top = sorted(totals.values(), key=lambda p: -p["points"])[:3]
    for p in top:
        p["points"] = round(p["points"], 2)
        p["photo"] = (team_logo(p["nfl_team"]) if p["position"] == "DEF"
                      else headshot(sleeper_id_for(p["id"], p["name"], p["nfl_team"])))
    return top


# ── League-wide lore ─────────────────────────────────────────────────────────

def seed_lore(sa: int, sb: int, round_type: str, champ: list[dict]) -> dict:
    hi, lo = min(sa, sb), max(sa, sb)
    same = [g for g in champ if g["round"] == round_type and {g["seed_a"], g["seed_b"]} == {hi, lo}]
    rnd = [g for g in champ if g["round"] == round_type and g["seed_a"] != g["seed_b"]]
    return {
        "pair": {"higher": hi, "lower": lo, "games": len(same),
                 "higher_wins": sum(g["seed_w"] == hi for g in same),
                 "lower_wins": sum(g["seed_w"] == lo for g in same),
                 "last": [{"season": g["season"], "winner": g["winner"], "seed": g["seed_w"]}
                          for g in same[-3:]]},
        "round": {"games": len(rnd), "higher_wins": sum(g["seed_w"] < g["seed_l"] for g in rnd)},
    }


def champion_seeds(champ: list[dict]) -> dict:
    finals = [g for g in champ if g["round"] == "final"]
    by_seed = Counter(g["seed_w"] for g in finals)
    lowest = max(finals, key=lambda g: (g["seed_w"], g["season"])) if finals else None
    # Six-team era: two first-round games, the top two seeds on byes.
    bye_seasons = sorted({g["season"] for g in champ if g["round"] == "quarterfinal"}
                         - {s for s, n in Counter(g["season"] for g in champ
                                                  if g["round"] == "quarterfinal").items() if n != 2})
    bye_era = [g for g in finals if g["season"] in bye_seasons]
    return {
        "titles_by_seed": {str(k): by_seed[k] for k in sorted(by_seed)},
        "seasons": len(finals),
        "lowest_champion": {"season": lowest["season"], "seed": lowest["seed_w"],
                            "manager": lowest["winner"]} if lowest else None,
        "bye_era": {"first": bye_seasons[0] if bye_seasons else None, "seasons": len(bye_era),
                    "champions": [{"season": g["season"], "seed": g["seed_w"], "manager": g["winner"]}
                                  for g in bye_era]},
    }


def playoff_archive(champ: list[dict]) -> dict:
    def side(g, which):
        return {"season": g["season"], "round": g["round"], "manager": g[which],
                "score": g["score_a"] if g[which] == g["a"] else g["score_b"],
                "opponent": g["b"] if g[which] == g["a"] else g["a"],
                "opp_score": g["score_b"] if g[which] == g["a"] else g["score_a"]}
    sides = [side(g, k) for g in champ for k in ("a", "b")]
    decided = [g for g in champ if g["winner"]]
    upsets = [g for g in decided if g["seed_w"] > g["seed_l"]]
    finals = [g for g in decided if g["round"] == "final"]
    game = lambda g: {"season": g["season"], "round": g["round"], "winner": g["winner"],
                      "loser": g["loser"], "margin": g["margin"], "seed_w": g["seed_w"],
                      "seed_l": g["seed_l"],
                      "score_w": max(g["score_a"], g["score_b"]), "score_l": min(g["score_a"], g["score_b"])}
    return {
        "highest": max(sides, key=lambda s: s["score"]),
        "lowest": min(sides, key=lambda s: s["score"]),
        "closest": game(min(decided, key=lambda g: g["margin"])),
        "blowout": game(max(decided, key=lambda g: g["margin"])),
        "upset": game(max(upsets, key=lambda g: (g["seed_w"] - g["seed_l"], g["season"]))) if upsets else None,
        "closest_final": game(min(finals, key=lambda g: g["margin"])) if finals else None,
        "highest_final": game(max(finals, key=lambda g: g["score_a"] + g["score_b"])) if finals else None,
    }


# ── Assembly ─────────────────────────────────────────────────────────────────

def build(season: int, week: int) -> dict:
    team2mgr = load_manager_map()
    if season == CURRENT_SEASON:
        for r in read_csv("divisions_2026.csv"):
            team2mgr[(str(season), r["team_name"])] = r["manager"]
    as_of = (season, week)
    rows = bracket_rows(season)
    mgr = lambda team: team2mgr.get((str(season), team.strip()))

    champ_all = all_champ_games(team2mgr, as_of)
    every_mgr = set(team2mgr.values())
    games = [g for g in load_history(team2mgr, every_mgr,
                                     before_week=week if season == CURRENT_SEASON else None)
             if before(g["season"], g["week"], as_of)]
    finals = {k: [f for f in v if f["season"] < season] for k, v in load_finals(team2mgr).items()}
    results = season_results(season, week, team2mgr)

    this_week = [r for r in rows if r["bracket"] == "championship" and int(r["week"]) == week
                 and r["game_type"] != "bye"]
    if not this_week:
        raise SystemExit(f"no championship-bracket games for {season} week {week}")
    round_type = this_week[0]["game_type"]

    # Byes: explicit rows (2026), else the next round's teams not playing this week.
    playing = {r[k].strip() for r in this_week for k in ("team_1", "team_2")}
    byes = [(int(r["seed_1"]), r["team_1"].strip()) for r in rows
            if r["game_type"] == "bye" and int(r["week"]) == week]
    if not byes and round_type == "quarterfinal":
        nxt = [r for r in rows if r["bracket"] == "championship" and int(r["week"]) == week + 1]
        for r in nxt:
            for t, s in ((r["team_1"].strip(), r["seed_1"]), (r["team_2"].strip(), r["seed_2"])):
                if t not in playing:
                    byes.append((int(s), t))
    byes.sort()

    def team_block(team: str, seed: int) -> dict:
        m = mgr(team)
        return {"team": team, "manager": m, "seed": seed,
                "tape": tale_of_the_tape(m, results),
                "resume": playoff_resume(m, champ_all, round_type, team2mgr, season),
                "carriers": carriers(team, week) if season == CURRENT_SEASON else []}

    spreads = []
    for r in sorted(this_week, key=lambda r: min(int(r["seed_1"]), int(r["seed_2"]))):
        s1, s2 = int(r["seed_1"]), int(r["seed_2"])
        (sa, ta), (sb, tb) = sorted([(s1, r["team_1"].strip()), (s2, r["team_2"].strip())])
        a, b = team_block(ta, sa), team_block(tb, sb)
        series = series_facts(a["manager"], b["manager"], games, finals)
        po_meetings = [{"season": g["season"], "round": g["round"], "winner": g["winner"],
                        "score_w": max(g["score_a"], g["score_b"]),
                        "score_l": min(g["score_a"], g["score_b"]),
                        "seed_w": g["seed_w"], "seed_l": g["seed_l"]}
                       for g in champ_all if {g["a"], g["b"]} == {a["manager"], b["manager"]}]
        this_season = [{"week": x["week"], "winner": x["manager"] if x["result"] == "Win" else x["opponent"],
                        "score_w": max(x["score"], x["opp_score"]), "score_l": min(x["score"], x["opp_score"])}
                       for x in results if x["manager"] == a["manager"] and x["opponent"] == b["manager"]]
        spreads.append({
            "round": r["game_type"], "label": ROUND_LABEL.get(r["game_type"], r["game_type"]),
            "a": a, "b": b, "series": series, "playoff_meetings": po_meetings,
            "this_season": this_season,
            "seeds": seed_lore(sa, sb, r["game_type"], champ_all),
        })

    # Consolation tier: one line each. Bracket rows when the input lists them,
    # else the week's other playoff-week games (Yahoo's unbracketed placement games).
    cons_pairs = [(r["team_1"].strip(), r["team_2"].strip(), r["game_type"]) for r in rows
                  if r["bracket"] == "consolation" and int(r["week"]) == week]
    if not cons_pairs and season != CURRENT_SEASON:
        champ_set = championship_games()
        seen = set()
        for r in read_csv("weekly_matchups.csv"):
            if int(r["season"]) != season or int(r["week"]) != week or r["is_bye"] == "true":
                continue
            if counted_game(r, champ_set) or r["team_name"].strip() in playing:
                continue
            key = tuple(sorted([r["team_name"].strip(), r["opponent"].strip()]))
            if key not in seen:
                seen.add(key)
                cons_pairs.append((key[0], key[1], ""))
    consolation = []
    for ta, tb, gt in cons_pairs:
        ma, mb = mgr(ta), mgr(tb)
        f = series_facts(ma, mb, games, finals)
        consolation.append({"team_a": ta, "manager_a": ma, "team_b": tb, "manager_b": mb,
                            "label": gt, "record": f["record"], "games": f["games"]})

    # The bracket graphic: every championship round, results only for rounds already played.
    rounds = []
    for gt in ("quarterfinal", "semifinal", "final"):
        rr = [r for r in rows if r["bracket"] == "championship" and r["game_type"] == gt]
        if not rr and gt != "quarterfinal":
            rounds.append({"round": gt, "label": ROUND_LABEL[gt], "games": []})
            continue
        wk = int(rr[0]["week"]) if rr else None
        entries = []
        for r in rr:
            played = wk is not None and wk < week and r["score_1"]
            entries.append({
                "seed_a": int(r["seed_1"]), "team_a": r["team_1"].strip(), "manager_a": mgr(r["team_1"]),
                "seed_b": int(r["seed_2"]), "team_b": r["team_2"].strip(), "manager_b": mgr(r["team_2"]),
                "score_a": float(r["score_1"]) if played else None,
                "score_b": float(r["score_2"]) if played else None,
                "winner": mgr(r["winner"]) if played and r["winner"] else None,
            })
        if wk is not None and wk > week:
            entries = []  # not yet set — never reveal a later round to a pregame issue
        rounds.append({"round": gt, "label": ROUND_LABEL[gt], "week": wk, "games": entries})

    field = [(x["a"]["seed"], x["a"]["team"]) for x in spreads] + \
            [(x["b"]["seed"], x["b"]["team"]) for x in spreads] + byes
    field_blocks = {}
    for seed, team in sorted(field):
        m = mgr(team)
        res = playoff_resume(m, champ_all, None, team2mgr, season)
        field_blocks[m] = {"seed": seed, "team": team, "manager": m,
                           "titles": res["titles"], "finals_lost": res["finals_lost"],
                           "last_title": res["last_title"], "seasons_since_title": res["seasons_since_title"],
                           "seasons_managed": res["seasons_managed"], "appearances": res["appearances"],
                           "record": res["record"]}

    issue = {
        "season": season, "week": week, "kind": "playoff", "round": round_type,
        "round_label": ROUND_LABEL.get(round_type, round_type),
        "games": spreads,
        "byes": [team_block(t, s) | {"resume": playoff_resume(mgr(t), champ_all, "semifinal", team2mgr, season)}
                 for s, t in byes],
        "consolation": consolation,
        "bracket": rounds,
        "field": list(field_blocks.values()),
        "champion_seeds": champion_seeds(champ_all),
        "archive": playoff_archive(champ_all),
        "cards": [], "week_in_history": {"best": [], "worst": None, "best_losing": None},
    }
    if season == CURRENT_SEASON:
        managers = {r["manager"] for r in read_csv("divisions_2026.csv")}
        career = career_totals(team2mgr, managers, before_week=week)
        issue["career"], issue["milestone_watch"] = career, milestone_watch(career)
    else:
        issue["career"], issue["milestone_watch"] = {}, []
    return issue


# ── Writer's brief ───────────────────────────────────────────────────────────

def rec(r: dict) -> str:
    return f"{r['wins']}{NB_DASH}{r['losses']}"


def resume_lines(m: str, res: dict) -> list[str]:
    out = [f"{m}: {res['seasons_managed']} seasons, {res['appearances']} playoff appearances, "
           f"playoff record {rec(res['record'])}"]
    if res["round_record"]:
        rr = res["round_record"]
        out.append(f"{m} in {ROUND_PLURAL.get(rr['round'], rr['round'])}: {rr['wins']}{NB_DASH}{rr['losses']}")
    out.append(f"{m} titles: {', '.join(map(str, res['titles'])) or 'none'}"
               + (f" | finals lost: {', '.join(str(x['season']) + ' to ' + x['to'] for x in res['finals_lost'])}"
                  if res["finals_lost"] else ""))
    if res["seasons_since_title"] is not None:
        out.append(f"{m} last title {res['last_title']} ({res['seasons_since_title']} seasons ago)")
    if res["best_game"]:
        b = res["best_game"]
        out.append(f"{m} best playoff score: {f2(b['score'])} vs {b['opponent']}, {b['season']} {b['round']}")
    if res["heartbreak"]:
        h = res["heartbreak"]
        out.append(f"{m} narrowest playoff loss: {f2(h['score'])}{NB_DASH}{f2(h['opp_score'])} to {h['opponent']}, "
                   f"{h['season']} {h['round']} (by {f2(h['margin'])})")
    return out


def tape_line(m: str, seed: int, t: dict) -> str:
    l3 = " ".join(f"W{x['week']} {x['result']} {f2(x['score'])}{NB_DASH}{f2(x['opp_score'])} v {x['opponent']}"
                  for x in t["last3"])
    return (f"#{seed} {m}: {t['wins']}{NB_DASH}{t['losses']}" + (f"{NB_DASH}{t['ties']}" if t["ties"] else "")
            + f", PF {f2(t['points_for'])} (rank {t['pf_rank']} of {t['teams']}), avg {f2(t['average'])}, "
            f"high {f2(t['high']['score'])} (W{t['high']['week']}), low {f2(t['low']['score'])} (W{t['low']['week']}) "
            f"| last 3: {l3}")


def brief(issue: dict) -> str:
    out = [f"# The Program — {issue['season']} Week {issue['week']} — {issue['round_label']} brief (playoffs)\n"]
    for g in issue["games"]:
        a, b, s = g["a"], g["b"], g["series"]
        out.append(f"## {g['label']}: #{a['seed']} {a['team']} ({a['manager']}) vs #{b['seed']} {b['team']} ({b['manager']})")
        out.append("Tale of the tape:")
        out += [f"- {tape_line(x['manager'], x['seed'], x['tape'])}" for x in (a, b)]
        if g["this_season"]:
            out += [f"- this season: Week {x['week']}, {x['winner']} {f2(x['score_w'])}{NB_DASH}{f2(x['score_l'])}"
                    for x in g["this_season"]]
        rr = s["record"]
        out.append(f"Series: {a['manager']} {rr[a['manager']]}{NB_DASH}{rr[b['manager']]} over {s['games']} counted games"
                   + (f"; playoffs {s['record_po'][a['manager']]}{NB_DASH}{s['record_po'][b['manager']]}" if g["playoff_meetings"] else "; never met in the playoffs"))
        out += [f"- playoff meeting: {x['season']} {x['round']}, #{x['seed_w']} {x['winner']} {f2(x['score_w'])}{NB_DASH}{f2(x['score_l'])} over #{x['seed_l']}"
                for x in g["playoff_meetings"]]
        if s["form_line"]:
            out.append(f"- form: {s['form_line']}")
        out.append("Résumés:")
        out += [f"- {line}" for x in (a, b) for line in resume_lines(x["manager"], x["resume"])]
        p, r_ = g["seeds"]["pair"], g["seeds"]["round"]
        out.append(f"Seeds: #{p['higher']} vs #{p['lower']} in the {ROUND_PLURAL.get(g['round'], g['round'])}: "
                   f"{p['games']} times, higher seed {p['higher_wins']}{NB_DASH}{p['lower_wins']}"
                   + ("; last: " + ", ".join(f"{x['season']} #{x['seed']} {x['winner']}" for x in p["last"]) if p["last"] else ""))
        out.append(f"- all {ROUND_PLURAL.get(g['round'], g['round'])}: higher seed {r_['higher_wins']} of {r_['games']}")
        for x in (a, b):
            if x["carriers"]:
                out.append(f"- carrying {x['manager']}: " + ", ".join(
                    f"{p_['name']} {p_['position']} {f2(p_['points'])} in {p_['starts']} starts" for p_ in x["carriers"]))
        out.append("")
    if issue["byes"]:
        out.append("## On a bye")
        for x in issue["byes"]:
            out.append(f"- {tape_line(x['manager'], x['seed'], x['tape'])}")
            out += [f"  - {line}" for line in resume_lines(x["manager"], x["resume"])]
            if x["carriers"]:
                out.append(f"  - carrying: " + ", ".join(f"{p_['name']} {f2(p_['points'])}" for p_ in x["carriers"]))
        out.append("")
    out.append("## Droughts and dynasties (the field)")
    for x in issue["field"]:
        since = (f"last title {x['last_title']}, {x['seasons_since_title']} seasons ago" if x["last_title"]
                 else f"no title in {x['seasons_managed']} seasons")
        out.append(f"- #{x['seed']} {x['manager']}: titles {', '.join(map(str, x['titles'])) or 'none'}; {since}; "
                   f"finals {len(x['titles'])}{NB_DASH}{len(x['finals_lost'])}; playoff record {rec(x['record'])}")
    cs = issue["champion_seeds"]
    out.append("\n## What the seeds say")
    out.append(f"- titles by seed since 2001 ({cs['seasons']} seasons): "
               + ", ".join(f"#{k}: {v}" for k, v in cs["titles_by_seed"].items()))
    if cs["lowest_champion"]:
        lc = cs["lowest_champion"]
        out.append(f"- lowest seed to win it all: #{lc['seed']} {lc['manager']} ({lc['season']})")
    be = cs["bye_era"]
    if be["first"]:
        out.append(f"- six-team era (since {be['first']}): champions " + ", ".join(
            f"{x['season']} #{x['seed']} {x['manager']}" for x in be["champions"]))
    a = issue["archive"]
    out.append("\n## Playoff archive (championship bracket, all time)")
    out.append(f"- highest playoff score: {f2(a['highest']['score'])} {a['highest']['manager']} vs {a['highest']['opponent']}, {a['highest']['season']} {a['highest']['round']}")
    out.append(f"- lowest playoff score: {f2(a['lowest']['score'])} {a['lowest']['manager']} vs {a['lowest']['opponent']}, {a['lowest']['season']} {a['lowest']['round']}")
    for k in ("closest", "blowout", "upset", "closest_final", "highest_final"):
        g = a[k]
        if g:
            out.append(f"- {k}: {g['season']} {g['round']}, #{g['seed_w']} {g['winner']} {f2(g['score_w'])}{NB_DASH}{f2(g['score_l'])} over #{g['seed_l']} {g['loser']} (by {f2(g['margin'])})")
    if issue["consolation"]:
        out.append("\n## Consolation (minimal treatment — no notes)")
        for c in issue["consolation"]:
            r = c["record"]
            out.append(f"- {c['manager_a']} vs {c['manager_b']}: series {r[c['manager_a']]}{NB_DASH}{r[c['manager_b']]}")
    out.append("\n## Milestone watch")
    out += [f"- {n}" for n in issue["milestone_watch"]] or ["- none"]
    return "\n".join(out) + "\n"


def write(issue: dict, out_dir: Path) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = f"{issue['season']}-week-{issue['week']:02d}"
    (out_dir / f"{stem}.json").write_text(json.dumps(issue, indent=2), encoding="utf-8")
    (out_dir / f"{stem}-brief.md").write_text(brief(issue), encoding="utf-8")
    print(f"wrote {out_dir / stem}.json and -brief.md")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--season", type=int, default=CURRENT_SEASON)
    ap.add_argument("--week", type=int, required=True)
    ap.add_argument("--test", action="store_true",
                    help="write to data/program/test/ — emitted only with PROGRAM_TEST=1, never deployed")
    args = ap.parse_args()
    out = DATA / "program" / ("test" if args.test else "")
    issue = build(args.season, args.week)
    if args.test:
        issue["test"] = True
    write(issue, out)


if __name__ == "__main__":
    main()
