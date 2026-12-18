# 2026 regular-season review — sources and checks

Notes for the commissioner; not part of the published piece. The piece itself is `content/season-review-2026-regular-season.md`, rendered at `/seasons/2026/regular-season`.


Notes for the commissioner. Delete before publishing.

- **Where the data comes from.** Season results: `data/results_2026.csv`, `data/lineups_2026.csv`, the 14 `data/program/2026-week-NN-recap.json` files. Career totals: `build_program.career_totals()`, run before Week 1 and before Week 15. Titles and finals: `data/playoff_games.csv`. Bracket: `data/playoffs_2026.csv` and the Week 15 brief.
- **"All-time" ranks are regular season only.** Consolation games don't count. One 149.47 (Fadi, 2015) and one 0.00 (Eric, 2025) exist in consolation or playoff-week games. That is why I wrote "regular-season" in front of Evan's 5.6 and the margin ranks, and why Shawn's 154.16 is the highest in any game.
- **Things I inferred rather than read:**
  - "Teams were off" (Evan, Week 7): Josh Allen, James Cook III, Cam Little and DJ Moore have blank points and no opponent that week.
  - "Expected wins" is all-play wins divided by 11. It is a standard measure, not a Yahoo figure.
  - Douglas's "one spot out" relies on Yahoo's seeding, which the file lists as Steve 6th; I don't state the tiebreak rule.
- **Not verified:** the whole-season "28 / 23 / 16 scores of 100 or more" comparison uses 2023–2025 regular seasons only.
- **Tone check.** Several managers are the butt of a joke (Dominic, Thomas, Douglas, Evan). Read those with a manager's eyes.
- **Playoffs are not played.** The piece is a regular-season review. A champion's chapter can be added after Week 17.
