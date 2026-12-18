#!/usr/bin/env python3
"""Top fantasy scorers per position for 2026, against where each was drafted.

Reads data/lineups_2026.csv (every rostered player, every week, starters and bench)
and data/draft_picks_2026.csv (scripts/fetch_draft_2026.py). Prints markdown tables
for content/season-review-2026-regular-season.md, or splices them between the
<!-- scorers:start --> and <!-- scorers:end --> markers with --write.

"Points" is everything a player scored while on any league roster (starting or on
the bench). "In lineup" is what was actually started. A player nobody rostered is
invisible to this data. "Drafted as" is his rank among players drafted at his
position, by overall pick; a keeper is marked † and sits in the round it cost.
Defenses have no Yahoo id in the draft, so they match by name. A few weekly rows
lose the position text, so a player's position is the one he appears under most often.
"""
from __future__ import annotations

import argparse
import csv
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
CONTENT = ROOT / "content" / "season-review-2026-regular-season.md"
STARTER = {"QB", "RB", "WR", "TE", "W/R/T", "K", "DEF"}
COUNTS = {"QB": 5, "RB": 5, "WR": 5, "TE": 5, "K": 3, "DEF": 3}
LABEL = {"QB": "Quarterbacks", "RB": "Running backs", "WR": "Receivers", "TE": "Tight ends",
         "K": "Kickers", "DEF": "Defenses"}


def ordinal(n: int) -> str:
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def build() -> dict[str, list[dict]]:
    lineups = list(csv.DictReader(open(DATA / "lineups_2026.csv", encoding="utf-8")))
    picks = list(csv.DictReader(open(DATA / "draft_picks_2026.csv", encoding="utf-8")))
    div = {r["team_name"]: r["manager"] for r in csv.DictReader(open(DATA / "divisions_2026.csv", encoding="utf-8"))}

    # Key everything on the Yahoo player id. A few weekly rows lose the position
    # text, so a player's position is the one he is listed under most often.
    from collections import Counter
    seen = defaultdict(Counter)
    for r in lineups:
        if r["player_id"] and r["position"]:
            seen[r["player_id"]][r["position"]] += 1
    pos = {k: c.most_common(1)[0][0] for k, c in seen.items()}
    total, started, name, owners = defaultdict(float), defaultdict(float), {}, defaultdict(list)
    id_of_name = {}
    for r in lineups:
        k = r["player_id"]
        if not k:
            continue
        name[k] = r["player_name"]
        id_of_name[r["player_name"]] = k
        if r["points"] != "":
            total[k] += float(r["points"])
            if r["slot"] in STARTER:
                started[k] += float(r["points"])
        mgr = div[r["team_name"]]
        if not owners[k] or owners[k][-1] != mgr:
            owners[k].append(mgr)

    drafted = {}
    for p in picks:
        k = p["player_id"] or id_of_name.get(p["player_name"], "")  # defenses carry no Yahoo id in the draft
        if k:
            drafted[k] = p
    by_pos = defaultdict(list)
    for k, p in drafted.items():
        by_pos[pos.get(k, "")].append(int(p["overall_pick"]))
    # Players drafted but never in a weekly lineup have no position here; they can't be top scorers.

    out = {}
    for p, n in COUNTS.items():
        ranked = sorted((k for k in total if pos[k] == p), key=lambda k: -total[k])[:n]
        rows = []
        for i, k in enumerate(ranked, 1):
            d = drafted.get(k)
            row = {"rank": i, "player": name[k], "points": total[k], "started": started[k],
                   "managers": owners[k]}
            if d:
                row.update(round=int(d["round"]), overall=int(d["overall_pick"]),
                           keeper=d["is_keeper"] == "True", drafted_by=div[d["team_name"]],
                           drafted_as=sorted(by_pos[p]).index(int(d["overall_pick"])) + 1)
            rows.append(row)
        out[p] = rows
    return out


def render(data: dict[str, list[dict]]) -> str:
    lines = []
    for p, rows in data.items():
        lines.append(f"### {LABEL[p]}")
        lines.append("")
        lines.append("| Finish | Player | Points | In lineup | Drafted | Drafted as | Rostered by |")
        lines.append("|---|---|---|---|---|---|---|")
        for r in rows:
            if "overall" in r:
                how = f"Round {r['round']}, pick {r['overall']}" + (" †" if r["keeper"] else "")
                das = f"{p}{r['drafted_as']}"
            else:
                how, das = "Not drafted", "—"
            mgr = " → ".join(r["managers"])
            lines.append(f"| {r['rank']} | {r['player']} | {r['points']:.2f} | {r['started']:.2f} | {how} | {das} | {mgr} |")
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--write", action="store_true", help="splice into the review between the scorers markers")
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    data = build()
    if args.json:
        import json
        print(json.dumps(data, indent=1))
        return
    md = render(data)
    if not args.write:
        print(md)
        return
    text = CONTENT.read_text(encoding="utf-8")
    a, b = "<!-- scorers:start -->", "<!-- scorers:end -->"
    head, rest = text.split(a)
    _, tail = rest.split(b)
    CONTENT.write_text(f"{head}{a}\n{md}{b}{tail}", encoding="utf-8")
    print("  -> content/season-review-2026-regular-season.md: scorer tables updated")


if __name__ == "__main__":
    main()
