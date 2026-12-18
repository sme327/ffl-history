# The Program — preview and recap

One issue per NFL week, two tabs. Each tab is its own URL, so each is a link the
commissioner can send to the league.

| Tab | URL | When | Built by |
|---|---|---|---|
| **Preview** | `/program/2026-week-NN` | Wednesday or Thursday | `scripts/build_program.py --week N` + hand copy |
| **Recap** | `/program/2026-week-NN/recap` | Tuesday morning, after Monday night | `scripts/fetch_week_lineups.py` → `scripts/build_recap.py --week N` + approved copy |

`/program` opens on the newest published tab: the finished week's Recap from Tuesday until the next
week's preview exists *with its copy*, then that preview. The logic is `programLanding()` in
`app/program/program-tabs.tsx`. Each issue ends with previous / next week links and a link to
`/program/issues`, the one-row-per-week list (see `docs/NAVIGATION.md`).

Decided 2026-09-15 by the commissioner:
- a Recap for both museum leagues (this one and Dynasty 22)
- it lives inside The Program
- it comes out Tuesday mornings
- Claude drafts the copy and the commissioner approves it
- the league gets a link

## Playoff weeks (15–17)

Decided 2026-12-10 by the commissioner:
- **Championship-bracket games get a more in-depth, fun preview.** This is where The Program should
  shine: something managers who missed the playoffs will still enjoy reading.
- **Consolation games get minimal treatment.** They don't count anywhere on the site (2026-10-14
  ruling), and their preview shouldn't pretend they matter.
- Equal treatment still holds *within* each tier. No playoff game is featured over another.

The bracket (2021–2025 format, still to be confirmed against Yahoo for 2026): six teams. Seeds 1–2
get a bye in Week 15 while 3 plays 6 and 4 plays 5. The semifinals are Week 16, and the final and
third-place game are Week 17. The 5th-place game never counts.
Yahoo reseeds: in every season 2021–2025 the 1 seed met the lowest surviving seed in the semifinals.

**Design approved 2026-12-10** after a 2025 Week 15 test issue. Built by
`scripts/build_playoff_program.py`, rendered by `app/program/playoff-view.tsx`:

- **Bracket.** Results only for rounds already played; a later round is never revealed.
- **One spread per championship game, all the same shape:**
  - seeds, medallions and records
  - two written notes
  - tale of the tape (this season's regular season, the edge in gold)
  - this season's meeting
  - their history and every playoff meeting
  - both managers' playoff résumés: trips, record in this round, titles, finals lost, best score, narrowest loss
  - "Carrying the load": top three starters by points, with photos (2026 only, from `lineups_2026.csv`)
  - what the seeds say: this seed pairing in this round, all time
- **Issue-wide sections:**
  - waiting in the semifinals (the bye teams)
  - Droughts & Dynasties (the whole field)
  - titles by seed
  - the Playoff Archive (championship bracket, all time)
  - milestone watch
- **Consolation:** one muted line per game, with the counted series record only.

Everything is computed as of the issue's own week, so a back issue reads as pregame.

### Playoff-week runbook

1. Tuesday, after Week 14's Monday night: write `data/playoffs_2026.csv` from Yahoo's bracket. It
   has `playoff_games.csv`'s columns (`season,bracket,week,round,game_type,seed_1,team_1,score_1,
   seed_2,team_2,score_2,winner`), with the scores and winner blank until played. Add one `bye` row
   per first-round bye (`game_type` `bye`, `team_1` and `seed_1` only), plus the consolation rows.
2. `python3 scripts/build_program.py --week 15` hands off to the playoff builder and writes
   `2026-week-15.json` and `-brief.md`.
3. Claude drafts `2026-week-15-copy.json` with `"draft": true`:
   - `notes` maps each championship game (`"MgrA|MgrB"`) to a list of **two** notes
   - consolation games take no notes
   - `history_lines` optionally replaces the archive table's rows
   - otherwise the contract is the same as a regular week
4. Each Tuesday of the playoffs: `fetch_week_lineups.py --week N` fills in that week's bracket
   scores, then `build_recap.py --week N` builds the playoff recap. Write the next round's rows from
   Yahoo, remembering that Yahoo reseeds (the 1 seed meets the lowest survivor). Then build the next
   week's preview.
5. **Test issues.** `python3 scripts/build_playoff_program.py --season 2025 --week 15 --test` writes
   to `data/program/test/`. These appear only in a local build run with `PROGRAM_TEST=1 npm run
   data`, never in a deploy.

### Playoff recaps

Built 2026-12-10 the same way (`build_recap.py` playoff mode → `app/program/playoff-recap-view.tsx`).
**Design approved by the commissioner on 2026-12-10**, after a test recap of 2025 Week 15.

- **Championship games:** the bracket after the week, then one results spread per game:
  - the score, the seeds, and an upset flag
  - who advances and whose run ends (the champion banner in Week 17)
  - two written notes
  - lineup hindsight: projection, best possible lineup, "coulda won", the one swap that flips it
  - the series line, and both managers' round and all-time playoff records after the game
- **Below the spreads:** lineups in hindsight, playoff players of the week and left on the bench,
  all for **championship teams only**, then For the Record (a playoff score or margin in the
  all-time top 10).
- **Consolation games:** one muted line each with the final score. They move no series.
- **What's left out, and why.** No standings: the regular season is over. No paired League Awards:
  two or three games are too few to pair them.
- **Not changed:** `recap_engine.py`, which must stay byte-identical with Dynasty 22's copy.
  Playoff handling lives in `build_recap.py`.

`fetch_week_lineups.py` in a playoff week skips teams with no matchup (byes) and still checks every
game. For 2026 it also writes the week's scores and winners into `data/playoffs_2026.csv`; the next
round's rows are still written by hand from Yahoo.

**Testing against a past season.** `fetch_week_lineups.py --season 2025 --week 15` reads that
season's league (`LEAGUE_IDS` in `fetch_yahoo_data.py`) and writes to `data/program/test/`, never the
2026 files. Past-season pages leave out each player's position and NFL team, so the fetcher fills
them in, in this order:
1. this season's own 2026 lineups, matched by Yahoo id
2. Sleeper's player list, matched by Yahoo id
3. a unique name match in Sleeper's list

Then `build_recap.py --season 2025 --week 15 --test`, and preview with `PROGRAM_TEST=1 npm run data`.

**Counting.** 2026 results from Week 15 on are playoff-week games (`FIRST_PLAYOFF_WEEK` in
`build_program.py`). They count only when `playoffs_2026.csv` lists them in the championship bracket,
read through `playoff_rows()`. Before that fix, fetched playoff results would have counted as
regular-season wins.

## The Recap's contents

Computed in `scripts/build_recap.py`, with the awards in `scripts/recap_engine.py`. The engine is
**byte-identical** with Dynasty 22's copy; fix both or neither.

The page is laid out top to bottom. The layout was redesigned 2026-09-15 after Sleeper's app report,
using the same structure as Dynasty 22 in this museum's own materials.

1. **Best Team / Worst Team.** Two placards with manager medallions.
2. **The Finals.** One placard per game:
   - both scores
   - each side's projection and best possible lineup
   - the lifetime series after the game
   - fact lines: "coulda won", a single bench swap that would have flipped it, and streaks snapped,
     extended, taken or evened
3. **Lineups in Hindsight.** Every team ranked by score as a brass bar on one shared scale, the league's
   highest possible score. The fill is what they scored, the track their best possible lineup, and the
   tick their starters' projection.
4. **Players of the Week.** QB, RB, WR, TE, K, DEF. Photo placards: headshot (a team logo for a defense),
   the manager's medallion pinned on, points, and the NFL game ("@ CAR").
5. **Benchwarmers of the Week.** QB, RB, WR, TE.
6. **League Awards.** Matched pairs of two-number cases:
   - Best / Worst Managed: score vs. max points
   - Unluckiest Loss / Luckiest Win: score vs. the opponent
   - Biggest Blowout / Narrowest Victory: winner vs. loser
   - Overachiever / Below Expectation: score vs. the starters' projection
   - Worst Lineup in Hindsight: score vs. max points
   - Dud of the Week: points vs. projection
7. **For the Record.** Archive ranks, shown only when notable.
8. **Standings.** With division marks.

**Photos.** `scripts/photos.py` downloads each featured player's picture once, into `public/players/`
(headshots) or `public/nfl/` (defense logos).
- Yahoo player IDs are matched to Sleeper IDs through the `yahoo_id` in Sleeper's public player list,
  which is cached in `.local/`. A name-plus-team match is the fallback. The logic is the Espinosa
  Clubhouse's.
- Headshots come from `sleepercdn.com`. A player with no match shows initials.
- Per-position colors are deliberately not used.

Ties share an award.

### Definitions

- **Best possible lineup.** The highest-scoring legal lineup (QB, 2 RB, 2 WR, TE, W/R/T, K, DEF)
  from the week's starters and bench.
  - IR slots are excluded.
  - It is solved exactly, including players eligible at more than one position.
  - A slot may be left empty rather than start a negative score.
  - Kicker and defense points are Yahoo's own, never re-scored.
- **Projection.** Yahoo's original pregame projection, the "Proj" column on the matchup page.
- **Integrity checks.** `fetch_week_lineups.py` refuses to write unless:
  - all 12 teams appear once
  - each has 9 starter rows
  - starters sum to Yahoo's score and projections sum to "Orig Proj"

  `build_recap.py` checks the sums again against `results_2026.csv`.

## What counts toward a lifetime series

**Regular-season games plus championship-bracket playoff games. Consolation games don't count.**
The commissioner ruled on 2026-10-14 that this holds everywhere on the site ("consolation games
don't count", first ruled 2026-09-07 for career totals). It replaced the 2026-09-15 decision to
count every meeting in Program series. The Program now uses the same games as the Rivalries room,
the career win totals and every other museum page.

- **Which games count.** `build_program.counted_game()`. A playoff-week game counts only when
  `playoff_games.csv` lists it in the championship bracket. That excludes the consolation bracket
  and also the unbracketed placement games that Yahoo schedules for eliminated teams in 2021–2025,
  including the 5th-place game, which never counts, even though Yahoo files it in the
  championship bracket from 2021 on (commissioner, 2026-10-14; see `docs/DATA_GUIDE.md` → Known
  Gaps).
- **Where it applies.** Series records and the "regular season · playoffs" split on each card,
  streaks, longest runs, biggest leads, last / closest / biggest / highest / lowest meetings, the
  recap's series lines, and "Week N in the Archive". So "playoffs" on a card now means championship
  playoffs only.
- **Back issues.** Weeks 1–6 previews and Weeks 1–5 recaps were rebuilt on 2026-10-14, and 41
  published notes and 3 cold opens were corrected to match. Each change is listed in
  `docs/reviews/CONSOLATION-RULING-2026-10-14.md`.
- **Writing copy.** A game in a playoff week isn't automatically a playoff game. Before writing
  "playoffs", check its bracket in `playoff_games.csv`; the facts JSON's `playoff` flag now means
  championship bracket.

The Managers page cards show each manager's career record from the same count: `build_program.py --site` writes `program/career.json` (every manager, regular season plus championship-bracket playoffs, this season's played weeks included), read through `careerRecords` in `lib/data.ts`. The manager detail pages use it for Career Record and Win Percentage too, so a card and its page agree.

`build_program.load_history(team2mgr, managers, before_week)` serves both tabs. It only ever counts
weeks before the issue's own.

## Copy

- **File.** `data/program/2026-week-NN-recap-copy.json`
- **Fields.** `theme`, `cold_open`, `notes` (keyed `"MgrA|MgrB"`, names sorted), `awards` (keyed `QB_of_week`, `RB_bench`, …, for player cards only; League Award cards take no written notes, decided 2026-09-15, so every card in a pair keeps the same shape and a note can't pass for the full explanation), and `kicker`.
- **Contract.** The same as the preview's (`build_program.py` docstring):
  - Every claim must trace to the week's `-recap-brief.md`.
  - Notes run about 25–35 words.
  - Dramatic is good; unverifiable is not.
- **Drafts.** `"draft": true` means not yet approved. `build_recap.py --site` skips it, so a deploy
  can't ship it. The same flag works for preview copy files.
- **Drafts don't expire.** An unapproved draft just sits there, committed, and the week passes
  without it. That happened to the Week 5 preview (drafted 2026-10-06, approved 2026-10-13 after
  the week was played). Before each deploy, check `grep -l '"draft"' data/program/*-copy.json`
  and ask the commissioner about anything still waiting.
- **Late approval.** Approved preview copy still ships after its week, as a back issue. Every line is a
  pregame line, so it reads correctly as an archive. `/program` still opens on the newest tab.
- **"Playoff" in the facts JSON includes consolation games.** `is_playoff` covers both brackets, so a
  card's `record_po`, `playoff_meetings` and `last.playoff` count consolation games. Before a note
  says "playoffs", check `data/playoff_games.csv` for `bracket`. Doug–Shawn's 2025 Week 17
  meeting has `playoff: true`, but it was the 7th-place consolation game.

## Tuesday runbook

1. `python3 scripts/fetch_week_lineups.py --week N`. This runs on the Mac and needs a live Yahoo session.
2. `python3 scripts/build_recap.py --week N`
3. Claude drafts `2026-week-NN-recap-copy.json` with `"draft": true`. The commissioner approves or edits it.
4. Remove `"draft"`, run `npm run deploy`, commit, and send the league `/program/2026-week-NN/recap`.
5. Wednesday or Thursday: `python3 scripts/build_program.py --week N+1`. Claude drafts
   `2026-week-NN-copy.json` with `"draft": true`, and the commissioner approves it. Then remove
   `"draft"`, deploy, and commit. `/program` flips to the preview once its copy ships.
6. After any deploy, load the live page and confirm the copy is there. A deploy skips a draft without
   any error.

## Status

- **Week 5 (2026).** The preview copy ("Tiebreakers") was approved and deployed 2026-10-13, after the
  week, as a back issue (`8ab8f13`). The recap is committed (`2128b6e`).
- **Week 6 (2026).** The preview copy ("High-Water Marks") was approved and deployed (`54ed3e1`). The
  recap copy ("Perfect at Both Ends") was approved and deployed 2026-10-20.
- **Week 7 (2026).** The preview copy ("Title Rematches") was approved and deployed 2026-10-21.
- **Week 8 (2026).** The preview copy ("Old Finals, Even Ledgers") was approved and deployed 2026-10-29
  (Worker `bef380fe`). It ships with no milestone: Week 7 results weren't fetched yet, so the brief's
  wins race (Clark 195, Kevin Swanson 194) was stale. No Week 7 recap existed yet at the time.
- **Week 9 (2026).** The preview copy ("Split Decisions") was approved and deployed 2026-11-05
  (Worker `62b8b59e`). The same deploy published the Week 7 and Week 8 recaps with no recap copy,
  as the commissioner chose: no theme, cold open or notes. (Copy for Weeks 7–13 was added 2026-12-17; see below.)
- **Week 10 (2026).** The preview copy ("Lopsided Ledgers") was approved and deployed 2026-11-10
  (Worker `0124b52c`). It ships with no milestone: Week 9 results weren't fetched yet, so the brief's
  wins race (Clark 197, Kevin Swanson 195) was stale. No Week 9 recap existed yet at the time.
- **Weeks 10–13 recaps and Weeks 11–13 previews (2026).** All published 2026-12-09 as back issues
  (Worker `0d4dbf5a`), after the Week 14 preview. The preview copy was approved: "Last Crossing"
  (Week 11), "Unfinished Business" (Week 12) and "Long Memories" (Week 13). The recaps first shipped with no
  recap copy, as for Weeks 7–9; copy was added 2026-12-17 (see below).
- **Week 14 (2026).** The preview copy ("Closing Arguments") was approved and deployed 2026-12-09
  (Worker `0f9922b2`). Its milestone is Brian Clark's 200th career win (Week 12, over Shawn), the first
  in league history. Before it could be written:
  - **Corrupted history.** On 2026-11-11 at about 02:20, `fetch_yahoo_data.py` was run bare with an
    expired `.yahoo_cookies.json`. It doesn't check a saved session, so it re-scraped all 25 seasons
    logged out: manager names and emails came back blank, matchup, playoff and trade rows were lost,
    and the result overwrote `data/*.csv` (uncommitted). The first Week 14 build used that data, with
    career wins wrong by up to 95 and a false "Shawn at 225 wins" milestone. The files were restored
    from Git; the bad scrape is in `git stash` ("fetch_yahoo_data.py full re-scrape").
  - **The fix.** `fetch_yahoo_data.py --login` signs in and saves the session without scraping, and
    `fetch_week_lineups.py`'s "no working session" message now points to it. **When the Yahoo session
    expires, refresh it with `--login`, never with a bare run.**
  - **Weeks 10–13 results** were fetched after the sign-in.
- **Week 14 recap and Weeks 7–13 recaps (2026).** Recap copy approved and deployed 2026-12-16 ("Nothing Left on the Bench",
  Worker `7215bcff`) and 2026-12-17 for Weeks 7–13 (Worker `599751df`): "The Lowest Score Ever", "Two-Tenths of a Point",
  "One Hundredth Short", "The Highest Score Ever", "Perfect, and Still Beaten", "Left on the Bench", "No Hundreds".
  Every week 1–14 now has a preview and a recap with copy. The Weeks 7–13 kicker lines are plain best-kicker facts
  (no milestones in those briefs).
- **Regular season complete (Weeks 1–14, 2026).** All 14 regular-season weeks have a preview and a recap, each
  with approved copy (28 copy files, none draft), live as of 2026-12-17. Weeks 15–17 follow the playoff
  runbook above.
- **2026 regular-season review (2026-12-17).** A long-read recap of Weeks 1–14, "Fourteen Weeks", for the league to
  receive as a single link: `/seasons/2026/regular-season`. Text in `content/season-review-2026-regular-season.md`
  (rendered by `app/seasons/2026/regular-season/page.tsx`); sources, inferences and checks in
  `docs/season-review-2026-notes.md`. Regular season only, by the commissioner's decision. A separate post-season
  wrap-up follows when the league is finished for the year. Deployed 2026-12-17 (Worker `61039db4`) after the
  commissioner approved the text.
  The review closes with "The best of the year, and what they cost": top scorers per position set against draft slot,
  built by `scripts/build_season_scorers.py --write` from `data/lineups_2026.csv` and `data/draft_picks_2026.csv`
  (`scripts/fetch_draft_2026.py`, a read-only fetch of the league's Yahoo draft page, 180 picks, 12 keepers).
