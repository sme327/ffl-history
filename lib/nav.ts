/**
 * The museum's wayfinding model: four wings, each with a few rooms.
 *
 * One place to name things. The top bar shows the wings, a second bar shows the
 * current wing's rooms, the footer offers "next room", and Home and Search read
 * from here, so a room has exactly one name everywhere. URLs are never changed by
 * this model (docs/reviews/NAVIGATION-REVIEW-2026-12-17.md).
 */

export type Room = { href: string; label: string; blurb: string };

export type Wing = {
  id: "season" | "story" | "people" | "draft";
  label: string; // top bar, wide screens
  short: string; // top bar, phones
  question: string; // what the visitor is trying to do
  blurb: string;
  landing: string;
  rooms: Room[];
};

export const WINGS: Wing[] = [
  {
    id: "season",
    label: "This Season",
    short: "Season",
    question: "What's happening now?",
    blurb: "The weekly Program, the season review, and the show. The live part of the museum.",
    landing: "/seasons/2026",
    rooms: [
      { href: "/seasons/2026", label: "Overview", blurb: "The 2026 season at a glance." },
      { href: "/program", label: "This Week", blurb: "The newest preview or recap." },
      { href: "/seasons/2026/regular-season", label: "Season Review", blurb: "Fourteen Weeks: the regular season, in review." },
      { href: "/program/issues", label: "All Issues", blurb: "Every weekly preview and recap." },
      { href: "/show", label: "The Show", blurb: "Weekly video previews and season retrospectives." },
    ],
  },
  {
    id: "story",
    label: "The Story",
    short: "Story",
    question: "What happened?",
    blurb: "Twenty-five years: every title, every season, every turning point.",
    landing: "/timeline",
    rooms: [
      { href: "/timeline", label: "Timeline", blurb: "The historical spine of the league." },
      { href: "/seasons", label: "Season Archive", blurb: "Every season, its own chapter." },
      { href: "/history", label: "League History", blurb: "Eras, scoring, and competitive balance." },
      { href: "/champions", label: "Champions", blurb: "The Trophy Room: every champion and dynasty." },
    ],
  },
  {
    id: "people",
    label: "The People",
    short: "People",
    question: "Who are these people?",
    blurb: "The managers, the seats they held, and who still hates whom.",
    landing: "/managers",
    rooms: [
      { href: "/managers", label: "Managers", blurb: "Career records for every competitor." },
      { href: "/franchises", label: "Franchises", blurb: "The twelve seats and who held them." },
      { href: "/rivalries", label: "Rivalries", blurb: "Head-to-heads, playoff grudges, and the Hall of Pain." },
    ],
  },
  {
    id: "draft",
    label: "The Draft Room",
    short: "Draft",
    question: "How were teams built?",
    blurb: "Draft habits, keeper loyalty, and the players nobody could let go.",
    landing: "/draft",
    rooms: [
      { href: "/draft", label: "Draft Center", blurb: "Picks, patterns, and obsessions." },
      { href: "/keepers", label: "Keeper Hall", blurb: "Who couldn't let go." },
    ],
  },
];

/** Which wing a path belongs to. The 2026 season pages belong to This Season;
 * every other season belongs to the archive. */
export function wingFor(pathname: string | null | undefined): Wing | null {
  const p = (pathname ?? "/").replace(/\/+$/, "") || "/";
  const has = (base: string) => p === base || p.startsWith(base + "/");
  if (has("/program") || has("/show") || has("/seasons/2026")) return WINGS[0];
  if (has("/timeline") || has("/seasons") || has("/history") || has("/champions")) return WINGS[1];
  if (has("/managers") || has("/franchises") || has("/rivalries")) return WINGS[2];
  if (has("/draft") || has("/keepers") || has("/players")) return WINGS[3];
  return null;
}

/** The room a path is in: the longest room href that prefixes it. */
export function roomFor(pathname: string | null | undefined, wing: Wing | null = wingFor(pathname)): Room | null {
  if (!wing) return null;
  const p = (pathname ?? "/").replace(/\/+$/, "") || "/";
  let best: Room | null = null;
  for (const r of wing.rooms) {
    if ((p === r.href || p.startsWith(r.href + "/")) && (!best || r.href.length > best.href.length)) best = r;
  }
  return best;
}
