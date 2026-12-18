#!/usr/bin/env python3
"""Fetch the 2026 draft results from Yahoo into data/draft_picks_2026.csv.

Read-only and narrow on purpose: one page (the league's draftresults), the saved
Yahoo session, and a single new file. It never touches data/draft_picks.csv or any
other history file (see docs/PROGRAM.md: a bare fetch_yahoo_data.py once overwrote
the history). Refuses to write unless the page has all 12 teams and 180 picks.

    python3 scripts/fetch_draft_2026.py              # fetch and write
    python3 scripts/fetch_draft_2026.py --from-raw   # re-parse the saved page

Columns: season, round, pick_in_round, overall_pick, team_name, player_name,
player_id (Yahoo), is_keeper. The raw page is kept in .local/raw/yahoo-draft/.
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
RAW = ROOT / ".local" / "raw" / "yahoo-draft"
LEAGUE = "55402"
URL = f"https://football.fantasysports.yahoo.com/f1/{LEAGUE}/draftresults"
COOKIES = ROOT / ".yahoo_cookies.json"
STORAGE_STATE = Path("~/.draft-queue/yahoo-session.json").expanduser()
FIELDS = ["season", "round", "pick_in_round", "overall_pick", "team_name", "player_name", "player_id", "is_keeper"]


def strip_name(raw: str) -> str:
    return re.sub(r"\s*\(.*?\)\s*$", "", raw).strip()


def parse(html: str) -> list[dict]:
    soup = BeautifulSoup(html, "html.parser")
    rows, overall = [], 0
    for table in soup.find_all("table"):
        header = table.find("th", class_="Fw-b") or table.find("th")
        m = re.search(r"Round\s+(\d+)", header.get_text(), re.I) if header else None
        if not m:
            continue
        rnd = int(m.group(1))
        for tr in table.find_all("tr"):
            cells = tr.find_all("td")
            if len(cells) < 3:
                continue
            pick = cells[0].get_text(strip=True).rstrip(".")
            if not pick.isdigit():
                continue
            overall += 1
            a = cells[1].find("a", class_="name")
            name = a.get_text(strip=True) if a else cells[1].get_text(" ", strip=True)
            pid = ""
            if a:
                pid = a.get("data-ys-playerid") or (re.search(r"/players/(\d+)", a.get("href", "")) or [None, ""])[1]
            team = cells[2].get("title") or cells[2].get_text(strip=True)
            rows.append({
                "season": 2026, "round": rnd, "pick_in_round": int(pick), "overall_pick": overall,
                "team_name": team, "player_name": strip_name(name), "player_id": pid,
                "is_keeper": bool(cells[1].find("span", title=re.compile(r"keeper", re.I))),
            })
    return rows


def validate(rows: list[dict]) -> None:
    teams = {r["team_name"] for r in rows}
    if len(rows) != 180 or len(teams) != 12:
        raise SystemExit(f"expected 180 picks across 12 teams, found {len(rows)} picks / {len(teams)} teams "
                         "— logged out, the draft isn't entered in Yahoo, or the page changed")
    if any(not r["player_name"] or r["player_name"] == "--empty--" for r in rows):
        raise SystemExit("some picks have no player — Yahoo's draft results are incomplete")


async def fetch() -> str:
    from playwright.async_api import async_playwright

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
            await page.goto(URL, wait_until="domcontentloaded")
            await page.wait_for_timeout(4000)
            html = await page.content()
            if len(parse(html)) >= 180:
                await browser.close()
                return html
            print(f"  {label}: no complete draft table on the page")
            await context.close()
        await browser.close()
    raise SystemExit("No working Yahoo session. Refresh it with `python3 fetch_yahoo_data.py --login` "
                     "(never a bare run).")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--from-raw", action="store_true")
    args = ap.parse_args()
    RAW.mkdir(parents=True, exist_ok=True)
    raw = RAW / "2026-draftresults.html"
    if args.from_raw:
        html = raw.read_text(encoding="utf-8")
    else:
        html = asyncio.run(fetch())
        raw.write_text(html, encoding="utf-8")
    rows = parse(html)
    validate(rows)
    out = DATA / "draft_picks_2026.csv"
    with open(out, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=FIELDS)
        w.writeheader()
        w.writerows(rows)
    keepers = sum(r["is_keeper"] for r in rows)
    print(f"  -> {out.relative_to(ROOT)}: {len(rows)} picks, {keepers} keepers")


if __name__ == "__main__":
    main()
