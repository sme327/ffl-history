"""Scrape one finished week's six box scores from Yahoo — both lineups, bench
included, every player's slot, fantasy points and original projection.

    python3 scripts/fetch_week_lineups.py --week 1
    python3 scripts/fetch_week_lineups.py --week 1 --dry-run   # parse and validate, write nothing
    python3 scripts/fetch_week_lineups.py --week 1 --from-raw  # re-parse saved pages, no Yahoo traffic

Feeds The Recap (scripts/build_recap.py) and layers current-season results into
The Program's preview (scripts/build_program.py). Writes, replacing only that
week's rows:

  data/lineups_2026.csv   week, team_id, team_name, player_id, player_name,
                          position, slot, points, projected, nfl_team, opponent
  data/results_2026.csv   week, team_name, score, opponent, opponent_score,
                          projected — one row per team

Source: the matchup page, /f1/55402/matchup?week=N&mid1=T. Its two lineup
tables (starters, then bench/IR) carry, per row: the left team's player, Proj,
Fan Pts, the slot, then the right team's Fan Pts, Proj, player. Proj is
Yahoo's original pregame projection — the starters' Proj column sums to the
page's "Orig Proj" total, which this script checks.

Session: the museum's own .yahoo_cookies.json (fetch_yahoo_data.py's login),
falling back to My FFL's Playwright storage state. Raw pages are kept under
.local/raw/ (git-ignored — Yahoo's header carries the signed-in account's
email). Sequential, 3.5 s between pages, per DATA-SOURCES.md.

Playoff weeks (15+): bye teams have no matchup page, so only the teams that
played are written; every team that appears must appear exactly once.

Test fetches of a past season (--season 2025) read that season's league
(LEAGUE_IDS in fetch_yahoo_data.py) and write to data/program/test/ —
never to the 2026 files.

Refuses to write unless all 12 teams appear exactly once (regular season), every team has 9
filled-or-empty starter rows, and each team's starters add up to the score
Yahoo shows for it.
"""

from __future__ import annotations

import argparse
import asyncio
import csv
import json
import re
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
RAW = ROOT / ".local" / "raw" / "yahoo-matchups"
LEAGUE = "55402"
SEASON = 2026
FIRST_PLAYOFF_WEEK = 15
TEAMS = 12
DELAY = 3.5
COOKIES = ROOT / ".yahoo_cookies.json"
STORAGE_STATE = Path("~/.draft-queue/yahoo-session.json").expanduser()
SLOTS = {"QB", "RB", "WR", "TE", "W/R/T", "K", "DEF", "BN", "IR", "IR+"}
STARTER_SLOTS = {"QB", "RB", "WR", "TE", "W/R/T", "K", "DEF"}

LINEUP_FIELDS = ["week", "team_id", "team_name", "player_id", "player_name", "position", "slot", "points", "projected",
                 "nfl_team", "opponent"]
TEAM_ALIAS = {"WSH": "WAS", "LA": "LAR", "JAC": "JAX"}
RESULT_FIELDS = ["week", "team_name", "score", "opponent", "opponent_score", "projected"]


def num(text: str) -> float | None:
    t = (text or "").strip().replace("–", "").replace("—", "")
    try:
        return float(t)
    except ValueError:
        return None


def team_code(code: str) -> str:
    code = code.upper()
    return TEAM_ALIAS.get(code, code)


def player_cell(td) -> dict:
    a = td.select_one("a.name")
    if not a:
        return {"player_id": "", "player_name": "", "position": "", "nfl_team": "", "opponent": ""}
    pos, team = "", ""
    for span in td.select("span.D-b span.Fz-xxs"):
        m = re.search(r"([A-Za-z]{2,3})\s*-\s*([A-Z/,]+)\s*$", span.get_text(" ", strip=True))
        if m:
            team, pos = team_code(m.group(1)), m.group(2).replace(",", "/")
            break
    # "Final L 31-36 vs Buf" -> "vs BUF"; "@ LAR" for road games
    status = td.select_one(".ysf-game-status")
    g = re.search(r"(@|vs)\s*([A-Za-z]{2,3})\s*$", status.get_text(" ", strip=True)) if status else None
    pid = a.get("data-ys-playerid") or (re.search(r"/players/(\d+)", a.get("href", "")) or [None, ""])[1]
    return {"player_id": pid, "player_name": a.get("title") or a.get_text(strip=True),
            "position": pos, "nfl_team": team, "opponent": f"{g.group(1)} {team_code(g.group(2))}" if g else ""}


def configure(season: int) -> None:
    """Point the module at a past season's league (test fetches only)."""
    global LEAGUE, SEASON
    if season == SEASON:
        return
    import ast
    src = (ROOT / "fetch_yahoo_data.py").read_text(encoding="utf-8")
    node = next(n for n in ast.parse(src).body
                if (isinstance(n, ast.AnnAssign) and getattr(n.target, "id", "") == "LEAGUE_IDS")
                or (isinstance(n, ast.Assign) and getattr(n.targets[0], "id", "") == "LEAGUE_IDS"))
    game, lid = ast.literal_eval(node.value)[season]
    if game != "f1":
        raise SystemExit(f"{season} is a {game} league; this parser reads f1 pages only")
    LEAGUE, SEASON = str(lid), season


def matchup_url(week: int, mid: int) -> str:
    base = "https://football.fantasysports.yahoo.com"
    prefix = f"/{SEASON}" if SEASON != 2026 else ""
    return f"{base}{prefix}/f1/{LEAGUE}/matchup?week={week}&mid1={mid}"


def is_playoff_week(week: int) -> bool:
    return week >= FIRST_PLAYOFF_WEEK


def parse_page(html: str, week: int) -> dict:
    soup = BeautifulSoup(html, "html.parser")
    teams = []
    for a in soup.find_all("a", class_="F-link", href=re.compile(rf"/f1/{LEAGUE}/(\d+)$")):
        tid = re.search(r"/(\d+)$", a["href"]).group(1)
        if tid not in [t["team_id"] for t in teams]:
            teams.append({"team_id": tid, "team_name": a.get_text(strip=True)})
    if len(teams) != 2:
        raise ValueError(f"expected 2 team headers, found {len(teams)} — logged out, or the page changed")

    header = soup.find("table", class_="M-a")
    cells = [td.get_text(strip=True) for td in header.find_all("td")] if header else []
    if len(cells) < 4:
        raise ValueError("score header not found")
    score = [num(cells[0]), num(cells[1])]
    orig_proj = [num(cells[2]), num(cells[3])]

    rows = []
    for table in soup.find_all("table"):
        body = table.find("tbody")
        if not body:
            continue
        for tr in body.find_all("tr", recursive=False):
            tds = tr.find_all("td", recursive=False)
            if len(tds) < 11:
                continue
            slot = tds[5].get_text(strip=True)
            if slot not in SLOTS:
                continue
            for side, (pc, proj_i, pts_i) in enumerate(((1, 2, 3), (9, 8, 7))):
                p = player_cell(tds[pc])
                rows.append({
                    "week": week, "team_id": teams[side]["team_id"], "team_name": teams[side]["team_name"],
                    **p, "slot": slot,
                    "points": num(tds[pts_i].get_text(strip=True)) if p["player_name"] else "",
                    "projected": num(tds[proj_i].get_text(strip=True)) if p["player_name"] else "",
                })
    return {"teams": teams, "score": score, "orig_proj": orig_proj, "rows": rows}


def fill_positions(games: list[dict]) -> None:
    """Past-season pages omit "TEAM - POS". For test fetches only, fill them from
    Sleeper's player list (cached by scripts/photos.py) by Yahoo id; defenses by
    nickname. NFL teams are Sleeper's current ones — good enough for photos."""
    import sys
    sys.path.insert(0, str(ROOT / "scripts"))
    from photos import SLEEPER_CACHE, sleeper_id_for
    sleeper_id_for("", "", "")  # makes sure the cache exists
    dump = json.loads(SLEEPER_CACHE.read_text(encoding="utf-8"))
    by_yahoo = {str(r["yahoo_id"]): r for r in dump.values() if r.get("yahoo_id") is not None}
    defenses = {r.get("last_name"): r.get("team") or sid for sid, r in dump.items() if r.get("position") == "DEF"}
    keep = {"QB", "RB", "WR", "TE", "K"}
    known = {}  # Yahoo id -> (position, team) from this season's own 2026 pages
    if (DATA / "lineups_2026.csv").exists():
        with open(DATA / "lineups_2026.csv", newline="", encoding="utf-8") as fh:
            known = {x["player_id"]: (x["position"], x["nfl_team"]) for x in csv.DictReader(fh) if x["position"]}
    by_name = {}
    for r in dump.values():
        if r.get("full_name") and r.get("position") in keep:
            by_name.setdefault(r["full_name"].lower(), []).append(r)
    for g in games:
        for r in g["rows"]:
            if not r["player_name"] or r["position"]:
                continue
            if r["player_id"] in known:
                r["position"], r["nfl_team"] = known[r["player_id"]]
                continue
            row = by_yahoo.get(r["player_id"])
            if not row and len(by_name.get(r["player_name"].lower(), [])) == 1:
                row = by_name[r["player_name"].lower()][0]
            if row:
                r["position"] = "/".join(p for p in (row.get("fantasy_positions") or [row.get("position")]) if p in keep)
                r["nfl_team"] = r["nfl_team"] or team_code(row.get("team") or "")
            elif r["player_name"] in defenses:
                r["position"], r["nfl_team"] = "DEF", team_code(defenses[r["player_name"]])
            if not r["position"]:
                raise SystemExit(f"no position for {r['player_name']} ({r['player_id']}) — check the Sleeper match")


def validate(week: int, games: list[dict]) -> None:
    seen = [t["team_id"] for g in games for t in g["teams"]]
    if is_playoff_week(week):
        # Byes have no game; whoever played must appear exactly once.
        if not games or len(seen) != len(set(seen)):
            raise SystemExit(f"week {week}: expected distinct teams in at least one game, got {seen}")
    elif len(seen) != TEAMS or len(set(seen)) != TEAMS:
        raise SystemExit(f"week {week}: expected {TEAMS} distinct teams, got {seen}")
    for g in games:
        for side, t in enumerate(g["teams"]):
            starters = [r for r in g["rows"] if r["team_id"] == t["team_id"] and r["slot"] in STARTER_SLOTS]
            if len(starters) != 9:
                raise SystemExit(f"week {week}: {t['team_name']} has {len(starters)} starter rows, expected 9")
            total = round(sum(r["points"] or 0 for r in starters), 2)
            if abs(total - (g["score"][side] or 0)) > 0.011:
                raise SystemExit(f"week {week}: {t['team_name']} starters sum to {total}, Yahoo shows {g['score'][side]}")
            proj = round(sum(r["projected"] or 0 for r in starters), 2)
            if g["orig_proj"][side] is not None and abs(proj - g["orig_proj"][side]) > 0.011:
                raise SystemExit(f"week {week}: {t['team_name']} projections sum to {proj}, Yahoo's Orig Proj is {g['orig_proj'][side]}")


def replace_week(path: Path, fields: list[str], week: int, new_rows: list[dict]) -> None:
    kept = []
    if path.exists():
        with open(path, newline="", encoding="utf-8") as fh:
            kept = [r for r in csv.DictReader(fh) if int(r["week"]) != week]
    rows = sorted(kept + new_rows, key=lambda r: int(r["week"]))
    with open(path, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print(f"  -> {path.relative_to(ROOT)}: {len(new_rows)} rows for week {week} ({len(rows)} total)")


async def scrape(week: int) -> list[dict]:
    from playwright.async_api import async_playwright

    RAW.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        attempts = []
        if COOKIES.exists():
            attempts.append(("museum cookies", {}, json.loads(COOKIES.read_text())))
        if STORAGE_STATE.exists():
            attempts.append(("My FFL session", {"storage_state": str(STORAGE_STATE)}, None))
        for label, ctx_args, cookies in attempts:
            context = await browser.new_context(**ctx_args)
            if cookies:
                await context.add_cookies(cookies)
            page = await context.new_page()
            games, covered = [], set()
            try:
                for mid in range(1, TEAMS + 1):
                    if str(mid) in covered:
                        continue
                    url = matchup_url(week, mid)
                    await page.goto(url, wait_until="domcontentloaded")
                    await page.wait_for_timeout(int(DELAY * 1000))
                    html = await page.content()
                    if "Request denied" in html:
                        print("  Yahoo said 'Request denied' — pausing 5 minutes")
                        await asyncio.sleep(300)
                        await page.goto(url, wait_until="domcontentloaded")
                        await page.wait_for_timeout(int(DELAY * 1000))
                        html = await page.content()
                    (RAW / f"{SEASON}-week-{week:02d}-mid{mid:02d}.html").write_text(html, encoding="utf-8")
                    try:
                        game = parse_page(html, week)
                    except ValueError as err:
                        if is_playoff_week(week):
                            print(f"  team {mid}: no game this week ({err.args[0].split(' —')[0]})")
                            continue
                        raise
                    covered.update(t["team_id"] for t in game["teams"])
                    games.append(game)
                    print(f"  {game['teams'][0]['team_name']} {game['score'][0]} – {game['score'][1]} {game['teams'][1]['team_name']}")
                if not games:
                    raise ValueError("no games found — logged out, or the page changed")
                await browser.close()
                return games
            except ValueError as err:
                print(f"  {label}: {err}")
                await context.close()
        await browser.close()
    raise SystemExit("No working Yahoo session. Log in with `python3 fetch_yahoo_data.py --login` (refreshes .yahoo_cookies.json and scrapes nothing). Never run it without --login just to sign in: an expired session re-scrapes all history logged out and overwrites data/*.csv.")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--week", type=int, required=True)
    ap.add_argument("--season", type=int, default=SEASON,
                    help="a past season for a test fetch; writes to data/program/test/")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--from-raw", action="store_true",
                    help="re-parse the pages already saved under .local/raw/ instead of scraping Yahoo")
    args = ap.parse_args()
    configure(args.season)

    if args.from_raw:
        games, covered = [], set()
        for path in sorted(RAW.glob(f"{SEASON}-week-{args.week:02d}-mid*.html")):
            try:
                game = parse_page(path.read_text(encoding="utf-8"), args.week)
            except ValueError:
                if is_playoff_week(args.week):
                    continue  # a bye
                raise
            if not covered & {t["team_id"] for t in game["teams"]}:
                covered.update(t["team_id"] for t in game["teams"])
                games.append(game)
    else:
        games = asyncio.run(scrape(args.week))
    if SEASON != 2026:
        fill_positions(games)
    validate(args.week, games)
    lineups, results = [], []
    for g in games:
        lineups.extend(g["rows"])
        for side in (0, 1):
            results.append({
                "week": args.week, "team_name": g["teams"][side]["team_name"], "score": g["score"][side],
                "opponent": g["teams"][1 - side]["team_name"], "opponent_score": g["score"][1 - side],
                "projected": g["orig_proj"][side],
            })
    print(f"week {args.week}: {len(games)} games, {len(lineups)} player rows — validated")
    if args.dry_run:
        return
    out = DATA if SEASON == 2026 else DATA / "program" / "test"
    out.mkdir(parents=True, exist_ok=True)
    replace_week(out / f"lineups_{SEASON}.csv", LINEUP_FIELDS, args.week, lineups)
    replace_week(out / f"results_{SEASON}.csv", RESULT_FIELDS, args.week, results)
    if SEASON == 2026 and is_playoff_week(args.week):
        fill_bracket(args.week, results)


def fill_bracket(week: int, results: list[dict]) -> None:
    """Write this week's scores and winners into data/playoffs_2026.csv, so the
    played bracket games count (build_program.playoff_rows) and the next issue
    can read them. The next round's rows are still written by hand from Yahoo."""
    path = DATA / "playoffs_2026.csv"
    if not path.exists():
        print("  (no data/playoffs_2026.csv yet — bracket scores not filled)")
        return
    with open(path, newline="", encoding="utf-8") as fh:
        reader = csv.DictReader(fh)
        fields, rows = reader.fieldnames, list(reader)
    score = {r["team_name"]: r["score"] for r in results}
    filled = 0
    for r in rows:
        if int(r["week"]) != week or r["game_type"] == "bye":
            continue
        t1, t2 = r["team_1"].strip(), r["team_2"].strip()
        if t1 in score and t2 in score:
            r["score_1"], r["score_2"] = f"{float(score[t1]):.2f}", f"{float(score[t2]):.2f}"
            r["winner"] = t1 if float(score[t1]) > float(score[t2]) else t2 if float(score[t2]) > float(score[t1]) else ""
            filled += 1
        else:
            print(f"  bracket row {t1} vs {t2}: no result this week — check the bracket file")
    with open(path, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print(f"  -> data/playoffs_2026.csv: scores filled for {filled} week-{week} games")


if __name__ == "__main__":
    main()
