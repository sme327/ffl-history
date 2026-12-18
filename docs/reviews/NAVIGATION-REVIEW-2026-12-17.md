# Navigation review and plan — 2026-12-17

**Status: approved by the commissioner 2026-12-17 and built (all four phases).** The result is documented in `docs/NAVIGATION.md`. Choices made when building: The Show lives in This Season; the CLAUDE.md names are used; the second-level label for League History is "League History" (not "Eras"); This Season has an Overview room (`/seasons/2026`) as its front door.

## What a visitor faces today

The site has 10 top-level rooms plus the Program, all in one flat row. A first-time visitor sees this:

`Home · Program · Champions · Timeline · History · Seasons · Managers · Franchises · Draft · Rivalries · Keepers`

Under that are 24 manager pages, 12 franchise pages, 25 season pages, a player page for every player who has been owned in the league, and, in the Program, 14 weeks × 2 tabs of issues. The Show is a separate, nearly invisible product.

### Findings

1. **Too many peers, with no grouping.** Eleven equal-weight choices on one line (a flat menu on a phone). Nothing says which are for browsing history and which are for this season.
2. **Overlapping rooms.** The same question can be answered in several places:
   - Who won titles? Champions, History ("Championships by Manager"), Managers, Seasons.
   - What happened in a year? Timeline, Seasons, History.
   - Who are these people? Managers, Franchises (the same 12 seats seen from the other side), Rivalries (head-to-heads are also on every manager page).
   - Players? Draft and Keepers both lead to player pages.
3. **Every room has up to four names.** Take the Trophy Room:
   - Nav: Champions.
   - Home card: Trophy Room.
   - Page title: CHAMPIONS.
   - Eyebrow: "Who won?"
   - Same for Keepers / Keeper Hall, Draft / Draft Legends / Draft Center, History / The Evolution of the League, Managers / Manager Files, Franchises / Franchise Files, and Seasons / Season Archive. Names that differ make people wonder whether they have found the same place.
4. **Home shows 6 of the 11 destinations.** It leaves out the Program, History, Seasons and Rivalries. It says "Every section is a destination. Start anywhere," which hands the choice back to the visitor.
5. **The thing people return to weekly is buried.** The Program, the live part of the site, has no card or banner on Home. Its only inbound links are the nav and one teaser on Rivalries.
6. **Orphans.**
   - The Show (`/show`) has no link from the nav, the home page or any museum page.
   - The 2026 regular-season review lives at `/seasons/2026/regular-season`, but `/seasons/2026` doesn't exist and the Season Archive stops at 2025.
7. **The Program's Back Issues are a wall.** 28 pills ("2026 wk 14") in one row, one per issue, and the list grows by two a week. A week's preview and recap are separate pills.
8. **Dead ends.**
   - The Rivalries page lists 195 pairings, but each "A vs B" row links only to the two manager pages. The 195 head-to-head datasets are built and never shown.
   - Footer has no links.
   - There is no search, so finding one player or one season means knowing which room it is in.
9. **Long pages with no map.** Keepers has 10 sections, Champions and Draft 6 each, Rivalries 6, with no "on this page" list. Detail pages (Manager, Franchise) have no breadcrumb saying where you came from.

## Principles for the fix

- **Fewer choices at each step.** Four wings at the top, two to four rooms in each.
- **One name per place**, used everywhere: nav, home card, page title.
- **Always show where you are, and what's next to it.** A second-level bar that doesn't move.
- **No URL changes.** League members already hold links like `/program/2026-week-14/recap`. Navigation changes only how pages are grouped and reached.
- **Stay server-rendered.** Keep the nav as the only client-side script (as the layout comment already says).

## Proposed structure

Four wings, named for what the visitor is trying to do. The logo is Home.

| Wing | Question | Rooms (second-level bar) | Lands on |
|---|---|---|---|
| **This Season** | What's happening now? | This Week · Season Review · All Issues · The Show | `/program` |
| **The Story** | What happened? | Timeline · Seasons · Eras · Champions | `/timeline` |
| **The People** | Who are these people? | Managers · Franchises · Rivalries | `/managers` |
| **The Draft Room** | How were teams built? | Draft Center · Keeper Hall | `/draft` |

Mapping of today's pages: Program → This Season; Timeline, Seasons, History ("Eras"), Champions → The Story; Managers, Franchises, Rivalries → The People; Draft, Keepers → The Draft Room.

Eleven choices become four, then at most four more. On a phone the four wing names fit on one row, so the hamburger menu can go.

### Names (proposal, one per room)

Use the CLAUDE.md names everywhere: Champions, Timeline, League History ("Eras" in the tab), Season Archive ("Seasons" in the tab), Managers, Franchises, Draft Center, Keeper Hall, Rivalries, The Program. Keep the museum voice as the subtitle under the page title, e.g. "Champions — the Trophy Room".

### Home

Replace the six-card "Explore the Exhibits" grid with:
1. **A "This week" card** at the top. It links to the newest Program issue (and the season review while the season is live).
2. **The four wings as large cards**, each with its rooms listed underneath.
3. The existing hero, reigning champion and stats stay.

## Plan, in order

**Phase 1: quick fixes (no redesign, about a day)**
- Link the Show and the season review from the Program page, and add a "This week" card to Home.
- Create `/seasons/2026` as a season hub (live issues, review, standings) so the review has a parent.
- Back Issues: replace the pills with a week table (Week · Preview · Recap), newest first.
- Make every page's title, home card and nav label agree.
- Footer: a short sitemap row.

**Phase 2: the two-level navigation (about two days)**
- Rebuild `app/components/nav-links.tsx` around the four wings, with a second-level bar under the nav on every page in a wing. Highlight both levels.
- Add breadcrumbs to detail pages ("The People › Managers › Brian Clark", "The Story › Seasons › 2019").
- Rework Home as described above.
- Remove the burger breakpoint, or keep a simple one for narrow phones.

**Phase 3: finding things (about two days)**
- **Search.** Build a small index at build time (managers, franchises, seasons, players) and add a search box in the nav. It is the biggest load reducer for anyone who knows the name but not the room.
- **"On this page" jump list** on long pages (Keepers, Champions, Draft, Rivalries, History).
- **"Next in this wing" links** at the bottom of each room.

**Phase 4: close the dead ends (separate project)**
- Build the head-to-head pages the Rivalries table implies (the data for all 195 pairs already exists), and link them from the Rivalries table, both manager pages and the Program's series lines.

## How we'll know it worked

Give three league members five tasks, before and after: (1) find who won in 2012; (2) find this week's matchups; (3) find a manager's record against another; (4) find a specific player's history; (5) find last week's recap. Measure time and wrong turns. The target is every page within two clicks of Home, and no task longer than 15 seconds.

## Decisions needed

1. **Four wings and their names** ("This Season / The Story / The People / The Draft Room"), or different groupings?
2. **Where The Show sits.** I recommend inside This Season. Do you want it in the nav at all?
3. **Which names win.** My suggestion is the CLAUDE.md names, with the museum voice as subtitles.
4. **Scope.** All four phases, or Phases 1–2 now and the rest later?
