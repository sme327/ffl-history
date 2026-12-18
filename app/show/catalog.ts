import { recapIndex } from "@/lib/data";

/**
 * Across the Line: everything the show has released or planned.
 *
 * This file is the only thing to edit when a new episode or weekly preview
 * ships (see docs/SHOW_HUB.md). The hub (/show), each item's own page, and
 * the "This Week" / "Latest Episode" slots all derive from it.
 *
 * Status:
 *   published  live on the site
 *   draft      prepared but hidden; flip to published on release day
 *   planned    an upcoming episode, shown dimmed on the season track (no link)
 */

export const SHOW_SEASON = 2026;

export type ShowSegment = { title: string; detail: string; type: string };

type ItemBase = {
  title: string;
  /** One line under the title. */
  dek?: string;
  status: "published" | "draft" | "planned";
  /** ISO date (YYYY-MM-DD) the item went live. */
  released?: string;
  /** Display runtime, e.g. "7:45". */
  runtime?: string;
  /** Files under public/. `version` busts browser caches when a file is replaced. */
  video?: string;
  /** A separate WebVTT track. Leave unset when captions are burned into the video, or they show twice. */
  captions?: string;
  /** The card and link-preview image: a real frame from the video (scripts/extract_show_poster.py). */
  poster?: string;
  version?: string;
  summary?: string;
  segments?: ShowSegment[];
  /** The Program issue this item pairs with, e.g. "2026-week-05". */
  programSlug?: string;
  /** Visible correction line, e.g. "Corrected Oct 6: …". Never silently edit a release. */
  correction?: string;
};

export type ShowEpisode = ItemBase & {
  kind: "episode";
  number: number;
  /** Weeks covered, inclusive. Omit until decided for planned episodes. */
  weeks?: [number, number];
};

export type ShowPreview = ItemBase & {
  kind: "preview";
  /** The week being previewed. */
  week: number;
};

export type ShowItem = ShowEpisode | ShowPreview;

export const EPISODES: ShowEpisode[] = [
  {
    kind: "episode",
    number: 1,
    weeks: [1, 3],
    title: "Rivalry Round One",
    dek: "The Standings Are Lying",
    status: "published",
    released: "2026-10-04",
    runtime: "7:45",
    video: "/show/pilot-review.mp4",
    // Correction candidate V034 has burned-in captions; do not duplicate them.
    poster: "/show/posters/episode-1.webp",
    version: "20261014-v034-consolation-720p",
    correction: "Corrected Oct 14: head-to-head history excludes consolation games.",
    summary:
      "Three weeks of division games, and every division finished with the exact same standings. Graham Keeper and Kate Hedges explain what that hides.",
    segments: [
      { title: "Coach’s Challenge", detail: "One lineup swap, one overturned ruling.", type: "Cold open" },
      { title: "The Standings, Corrected", detail: "Same record. Very different roads.", type: "League recap" },
      { title: "Kittle Watch", detail: "A tight end. An ongoing situation.", type: "Developing story" },
      { title: "The Evidence Locker", detail: "The bench has entered the conversation.", type: "Official findings" },
      { title: "One Last Item", detail: "Graham files the week’s benches.", type: "Closing" },
    ],
  },
  {
    kind: "episode",
    number: 2,
    weeks: [4, 7],
    title: "Halftime Adjustments",
    dek: "The findings have changed. The paperwork remains.",
    status: "published",
    released: "2026-10-28",
    runtime: "8:38",
    video: "/show/episodes/ep02.mp4",
    poster: "/show/posters/episode-2.webp",
    version: "20261029-episode02-v004",
    correction: "Updated Oct 29: the historical roll call now builds on one board. Audio and runtime are unchanged.",
    summary:
      "Graham Keeper and Kate Hedges reopen their original findings after seven weeks: six finals, an Out of Office Award, the standings corrected, credit where due, a quick Week 8 preview, and The Ring Doesn’t Check the Record.",
    segments: [
      { title: "The Original Finding", detail: "The archive has a follow-up.", type: "Opening" },
      { title: "Six Finals", detail: "Week 7 results and the decisions that settled them.", type: "League review" },
      { title: "The Out of Office Award", detail: "One final requires a separate hearing.", type: "Official finding" },
      { title: "The Standings, Corrected", detail: "Four weeks later, the same records tell different stories.", type: "Cross-division check-in" },
      { title: "Credit Where Due", detail: "The hosts revisit their own paperwork.", type: "Game film" },
      { title: "Week 8", detail: "Six matchups. Attendance will be taken.", type: "Quick preview" },
      { title: "The Ring Doesn’t Check the Record", detail: "Graham opens the permanent collection.", type: "One last item" },
    ],
  },
  { kind: "episode", number: 3, title: "Episode 3", status: "planned" },
  { kind: "episode", number: 4, title: "Episode 4", status: "planned" },
];

export const PREVIEWS: ShowPreview[] = [
  {
    kind: "preview",
    week: 6,
    title: "Week 6 Preview",
    dek: "Week 5 review · Week 6 preview",
    // Published in this staged local build only; explicit deploy go is still required.
    status: "published",
    released: "2026-10-16",
    video: "/show/previews/2026-week-06.mp4",
    poster: "/show/posters/week-06.webp",
    version: "20261016-slate-v004",
    runtime: "4:48",
    summary:
      "Six Week 5 results, Kittle Watch, the Box Score, Ramirez’s Rules Board, six Week 6 previews, and a trip From the Vault.",
    programSlug: "2026-week-06",
  },
  {
    kind: "preview",
    week: 7,
    title: "Week 7 Preview",
    dek: "Week 6 review · Week 7 preview",
    status: "published",
    released: "2026-10-25",
    video: "/show/previews/2026-week-07.mp4",
    poster: "/show/posters/week-07.webp",
    version: "20261025-slate-v003",
    runtime: "5:38",
    summary:
      "Six Week 6 results, the Box Score, Ramirez’s Rules Board and lineup audit, six Week 7 previews, and From the Vault: The Name File.",
    programSlug: "2026-week-07",
  },
  { kind: "preview", week: 8, title: "Week 8 Preview", dek: "Week 7 review · Week 8 preview", status: "draft" },
  {
    kind: "preview",
    week: 10,
    title: "Week 10 Preview",
    dek: "Week 9 review · Week 10 preview",
    // Owner-approved V002 published as clean V003 on 2026-12-17, after Week 10 was played,
    // so it goes straight to the archive with its link to the Week 10 recap.
    status: "published",
    released: "2026-12-17",
    video: "/show/previews/2026-week-10.mp4",
    poster: "/show/posters/week-10.webp",
    version: "20261217-slate-v003",
    runtime: "5:06",
    summary:
      "Six Week 9 results, the Box Score, the cross-division board and Ramirez, six Week 10 previews with Kittle Watch, and From the Vault: Eleven Straight.",
    programSlug: "2026-week-10",
  },
  {
    kind: "preview",
    week: 5,
    title: "Week 5 Preview",
    dek: "Week 4 review · Week 5 preview",
    status: "published",
    released: "2026-10-08",
    video: "/show/previews/2026-week-05.mp4",
    // Captions are burned into the approved release; do not show them twice.
    poster: "/show/posters/week-05.webp",
    version: "20261014-slate2-v008-consolation",
    runtime: "4:39",
    correction: "Corrected Oct 14: series, streaks and last meetings exclude consolation games; Game 3 historical scores corrected.",
    summary:
      "Six Week 4 results, the Box Score, cross-division progress, Ramirez’s Second Opinion, and all six Week 5 previews.",
    programSlug: "2026-week-05",
  },
];

// ---------------------------------------------------------------- helpers
// Hub shelves: every episode the show has or has announced (planned ones show as
// "Coming soon" cards), and every published preview, newest first.

const isLive = (i: ShowItem) => i.status === "published";

export const publishedEpisodes = () => EPISODES.filter(isLive).sort((a, b) => a.number - b.number);
export const publishedPreviews = () => PREVIEWS.filter(isLive).sort((a, b) => a.week - b.week);

export function latestEpisode(): ShowEpisode | null {
  const eps = publishedEpisodes();
  return eps[eps.length - 1] ?? null;
}

/** A recap or published retrospective confirms a preview's week is complete. */
export function previewPlayed(p: ShowPreview): boolean {
  return recapIndex.some((r) => r.season === SHOW_SEASON && r.week === p.week)
    // A full retrospective can close a preview before its Program recap ships.
    || publishedEpisodes().some((e) => e.weeks && e.weeks[0] <= p.week && e.weeks[1] >= p.week);
}

/** The newest published preview whose week is still to be played, else null. */
export function currentPreview(): ShowPreview | null {
  const live = publishedPreviews().filter((p) => !previewPlayed(p));
  return live[live.length - 1] ?? null;
}

/** Every other published preview, newest first. */
export function pastPreviews(): ShowPreview[] {
  const cur = currentPreview();
  return publishedPreviews()
    .filter((p) => p !== cur)
    .reverse();
}

export const episodeHref = (e: ShowEpisode) => `/show/episodes/${e.number}`;
export const previewHref = (p: ShowPreview) => `/show/previews/week-${p.week}`;
export const itemHref = (i: ShowItem) => (i.kind === "episode" ? episodeHref(i) : previewHref(i));

export const weeksLabel = (e: ShowEpisode) =>
  e.weeks ? (e.weeks[0] === e.weeks[1] ? `Week ${e.weeks[0]}` : `Weeks ${e.weeks[0]}–${e.weeks[1]}`) : "Weeks TBA";

export const withVersion = (path: string | undefined, version?: string) =>
  path && version ? `${path}?v=${version}` : path;

export function releasedLabel(iso?: string) {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export const findEpisode = (n: number) => EPISODES.find((e) => e.number === n && isLive(e)) ?? null;
export const findPreview = (w: number) => PREVIEWS.find((p) => p.week === w && isLive(p)) ?? null;

/** The Episodes shelf: published episodes, then planned ones, in episode order. */
export const episodeShelf = () => EPISODES.filter((e) => e.status !== "draft").sort((a, b) => a.number - b.number);

/** The Weekly Previews shelf: every published preview, newest week first. */
export const previewShelf = () => publishedPreviews().reverse();

/** The video to feature at the top: this week's preview if one is waiting, else the latest episode. */
export function featured(): { slot: "This week" | "Latest episode"; item: ShowItem } | null {
  const p = currentPreview();
  if (p) return { slot: "This week", item: p };
  const e = latestEpisode();
  return e ? { slot: "Latest episode", item: e } : null;
}

/** Previous and next published video of the same kind (episodes by number, previews by week). */
export function neighbors(item: ShowItem): { prev: ShowItem | null; next: ShowItem | null } {
  const list: ShowItem[] = item.kind === "episode" ? publishedEpisodes() : publishedPreviews();
  const i = list.findIndex((x) => itemHref(x) === itemHref(item));
  return { prev: i > 0 ? list[i - 1] : null, next: i >= 0 && i < list.length - 1 ? list[i + 1] : null };
}
