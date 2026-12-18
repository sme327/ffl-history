# Navigation

How a visitor finds things in the museum. Decided 2026-12-17 by the commissioner (plan: `docs/reviews/NAVIGATION-REVIEW-2026-12-17.md`).

## The model

Four wings, each with a few rooms. **The model lives in one file, `lib/nav.ts`.** The top bar, the second bar, the footer, Home and Search all read from it, so a room has one name everywhere.

| Wing | Rooms |
|---|---|
| **This Season** (`/seasons/2026`) | Overview · This Week (`/program`) · Season Review · All Issues · The Show |
| **The Story** (`/timeline`) | Timeline · Season Archive · League History · Champions |
| **The People** (`/managers`) | Managers · Franchises · Rivalries |
| **The Draft Room** (`/draft`) | Draft Center · Keeper Hall |

The logo is Home. Player pages belong to The Draft Room; the 2026 season pages (`/seasons/2026…`) belong to This Season, every other season to The Story.

## The pieces

- **Top bar:** four wings and a search icon (`NavLinks`). Short labels on phones, so there is no menu to open.
- **Second bar:** the current wing's rooms (`SubNav`), right-aligned under the wings, the same place on every page. No label in front of it. Both bars are sticky.
- **Breadcrumb:** on a detail page (a manager, a season, a head-to-head), a "Wing › Room" trail back (`Crumbs`).
- **Footer:** "Next in this wing", the other wings, and a full site map (`WingNext`, the sitemap in `app/layout.tsx`).
- **"On this page":** a jump list on the long rooms (Keepers, Champions, Draft, History, Rivalries), `app/components/jump-nav.tsx`. Each section heading carries an `id`.
- **Search:** `/search`. The index (managers, franchises, seasons, players, head-to-heads, weekly issues, rooms) is built from the site data in `lib/search-index.ts`; filtering runs in the browser. Home has a search box that opens it.
- **The Show** (`/show…`) is a room in This Season and keeps the museum's bars and footer; its own small strip (All · Episodes · Weekly Previews) sits under them. Its layout is documented in `docs/SHOW_HUB.md`.

All of these components are in `app/components/nav-links.tsx` and are the only client-side JavaScript in the chrome.

## Rules

1. **URLs never change because of navigation.** League members hold links like `/program/2026-week-14/recap`.
2. **One name per room**, the same in the nav, the Home card, the page title and the search index. Names: Timeline, Season Archive, League History, Champions, Managers, Franchises, Rivalries, Draft Center, Keeper Hall, The Program ("This Week").
3. **Adding a room:** add it to `lib/nav.ts` and nothing else. The bars, footer, Home, site map and search pick it up. Longest-prefix matching decides which room a page is in, so a new page under an existing room's path needs no change.
4. **Adding a page that isn't a room** (a detail page): put it under a room's path and the breadcrumb and highlighting follow.
5. **Head-to-head pages** (`/rivalries/[slug]`, one per pair that has ever met) are linked from the Rivalries room, every manager's Head to Head table, and the Program's series lines. Use `pairHref(a, b)` from `lib/data.ts`; it returns null for pairs that have never met.

## The Program's issue list

Each issue ends with "← previous week · All issues · next week →". The full list, one row per week, is `/program/issues`. (It used to be a row of every issue as a pill, which grew by two a week.)
