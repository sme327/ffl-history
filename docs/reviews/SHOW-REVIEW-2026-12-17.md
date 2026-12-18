# The Show: layout review and plan — 2026-12-17

**Status: approved and built 2026-12-17.** Decisions: two shelves with the same card layout (large cards for episodes, small for weekly previews); "Coming soon" placeholders kept for Episodes 3 and 4; museum navigation kept on Show pages; "Weekly Slate" renamed "Weekly Preview". Afterwards each video also got its own poster. See `docs/SHOW_HUB.md`.

## What a visitor sees today (`/show`)

Top to bottom:
1. A masthead.
2. **Two big cards:** "This week" and "Latest episode".
3. **"The season":** a track of Episodes 1–4.
4. **"Past weekly previews":** a collapsed list (`<details>`).
5. **"Every number, checked":** an about blurb with a download link.

### Findings

1. **The top-left card is empty.** "This week" shows a "Next preview coming soon" placeholder. Every published preview (Weeks 5, 6, 7, 10) is for a week that has already been played, so none qualifies as "this week." The first thing on the page is an empty slot.
2. **All the previews are hidden.** Four weekly previews sit inside a collapsed "Past weekly previews" disclosure, below the fold. A visitor who wants a particular week has to find the word, open it, and read a list of one-line summaries.
3. **Episodes aren't a shelf either.** Episodes appear as one card ("Latest") and as a four-step track in which Episodes 3 and 4 are dimmed, unclickable placeholders reading "Coming / Weeks TBA." The track promises "Four full episodes," but only two exist.
4. **Two kinds of video, one name each of several.** Full episodes and weekly previews are different things, and their relationship is never explained: Episode 2 covers Weeks 4–7, which are also the weeks of three weekly previews. The previews are called "Weekly Slate" in their titles, "weekly previews" on the hub and "Weekly preview" in the player.
5. **Titles are upside-down on the video pages.** The big heading is the tagline ("The findings have changed. The paperwork remains.") and the real title ("Halftime Adjustments") is the small label above it.
6. **"Every number, checked"** is a marketing blurb with a "Best viewed with sound on" line. It tells a visitor nothing they need, and it sits where the navigation should be.
7. **The Show is cut off from the museum.** It hides the museum's navigation and footer and brings its own "← Back to the league museum" bar. Once inside, there's no way to know where you are in the museum, or to jump to the Program.
8. **Video pages have no "next".** The bottom of a video page is a grab-bag ("This week", "Latest episode", "All episodes and previews") rather than the previous and next video in the same series. Pages also carry boilerplate ("Captions are built into the video", "Best viewed with sound on").
9. **There's no way to scan everything.** Nothing shows all the videos in one place, with their types and the weeks they cover.

## Proposed layout

### The hub

1. **Masthead** (keep) with one plain line under it: *Two hosts, one league. Graham Keeper and Kate Hedges cover the 2026 season.*
2. **Newest:** one large card for the newest video of any kind. No empty slot, ever.
3. **Episodes:** a shelf of every published episode (poster, "Episode 2 · Halftime Adjustments", "Weeks 4–7 · 8:38"). The dimmed placeholders go. If more episodes are planned, a single line says so.
4. **Weekly previews:** a shelf of every published preview, newest first, always visible: "Week 10 · Preview · 5:06," with a "played" tag when the week has a recap.
5. Delete "Every number, checked" and the season track.

If the shelves outgrow the page, "See all" links lead to `/show/episodes` and `/show/previews`.

*Alternative:* one chronological list of everything with Episode / Weekly chips. I recommend the two shelves, because "find all the episodes" is the stated need and the two kinds of video differ.

### Video pages

- The **title is the heading** ("Episode 2: Halftime Adjustments"), with the tagline as its subtitle.
- Bottom of the page: **← previous · all episodes (or all previews) · next →** within the same shelf, and one button to the paired Program issue or recap.
- Cut the boilerplate. Keep a small "Download" link under the player.

### Names

"Weekly Slate" becomes **Weekly Preview** everywhere (titles "Week 10 Preview"). One term for each kind of video: *Episode* and *Weekly Preview*.

### Wayfinding

Keep the museum navigation visible on Show pages (it already has "The Show" in the This Season bar) and replace the custom top bar with a three-tab strip: **All · Episodes · Weekly Previews**. The Program's issue pages gain a "Watch the show" link when a video exists for that week.

## Constraints and risks

- **URLs and video files don't change.** `/show/pilot`, `/show/episodes/N` and `/show/previews/week-N` keep working.
- **The release tooling asserts today's hub.**
  - `scripts/verify-corrected-show-release.mjs` and `scripts/verify-weekly-show-release.mjs` look for the `atl-now-card` cards, the text "Next preview coming soon", and links inside `<details>`.
  - `scripts/verify-show-browser.py` does the same.
  - `docs/releases/show-media-current.json` carries an `expectedHub` block.
  - `scripts/build-show-pages.mjs` limits routes to a fixed pattern.
  - All of these must be updated in the same change. The hash-bound video checks are untouched.
- **Show release docs** (`docs/SHOW_HUB.md`) describe the hub slots and need a rewrite of the layout section.
- **Effort:** about a day, including the tooling and docs.

## Decisions needed

1. Two shelves (recommended), or one chronological list?
2. Show the museum navigation on Show pages (recommended), or keep The Show as a standalone microsite with its own tabs?
3. Drop the dimmed "Episode 3 / 4" placeholders?
4. Rename "Weekly Slate" to "Weekly Preview"?
