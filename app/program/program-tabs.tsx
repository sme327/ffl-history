import { programIndex, recapIndex, programIssue } from "@/lib/data";

/** One week, two tabs: the midweek preview and the Tuesday recap. Real
 * sub-pages (/program/[slug] and /program/[slug]/recap), so each is its own
 * link for the group chat and the museum stays free of client JS. */
export function ProgramTabs({ slug, week, active }: { slug: string; week: number; active: "preview" | "recap" }) {
  const hasPreview = programIndex.some((i) => i.slug === slug);
  const hasRecap = recapIndex.some((i) => i.slug === slug);
  return (
    <nav className="program-tabs" aria-label={`Week ${week}`}>
      {hasPreview ? (
        <a href={`/program/${slug}`} aria-current={active === "preview" ? "page" : undefined}>
          Week {week} Preview
        </a>
      ) : (
        <span className="pending">Preview</span>
      )}
      {hasRecap ? (
        <a href={`/program/${slug}/recap`} aria-current={active === "recap" ? "page" : undefined}>
          Week {week} Recap
        </a>
      ) : (
        <span className="pending">Recap · after Monday night</span>
      )}
    </nav>
  );
}

/** Which issue /program opens on: the finished week's Recap from Tuesday
 * until the next week's preview is published with its copy (Wednesday or
 * Thursday); before any recap exists, the latest preview. */
export function programLanding(): { kind: "preview" | "recap"; slug: string } | null {
  const preview = programIndex[programIndex.length - 1];
  const recap = recapIndex[recapIndex.length - 1];
  if (!recap) return preview ? { kind: "preview", slug: preview.slug } : null;
  if (preview && preview.week > recap.week && programIssue(preview.slug)?.copy) {
    return { kind: "preview", slug: preview.slug };
  }
  return { kind: "recap", slug: recap.slug };
}

/** Every issue so far, one row per week. Each week links to its newest tab. */
export function allIssues(): { slug: string; season: number; week: number; preview: boolean; recap: boolean }[] {
  const bySlug = new Map<string, { slug: string; season: number; week: number; preview: boolean; recap: boolean }>();
  for (const i of programIndex) bySlug.set(i.slug, { slug: i.slug, season: i.season, week: i.week, preview: true, recap: false });
  for (const i of recapIndex) {
    const cur = bySlug.get(i.slug);
    bySlug.set(i.slug, { slug: i.slug, season: i.season, week: i.week, preview: cur?.preview ?? false, recap: true });
  }
  return [...bySlug.values()].sort((a, b) => b.season - a.season || b.week - a.week);
}

/** The end of an issue: the week before, the week after, and the full list.
 * (This used to be a row of every issue as a pill; the list is its own page now.) */
export function ProgramIssuePills({ slug }: { slug: string }) {
  const issues = allIssues();
  const i = issues.findIndex((x) => x.slug === slug);
  if (issues.length < 2 || i < 0) return null;
  const newer = issues[i - 1];
  const older = issues[i + 1];
  const href = (x: { slug: string; recap: boolean }) => (x.recap ? `/program/${x.slug}/recap` : `/program/${x.slug}`);
  return (
    <nav className="issue-nav" aria-label="Other issues">
      {older ? <a href={href(older)}>← Week {older.week}</a> : <span />}
      <a className="issue-nav-all" href="/program/issues">All issues</a>
      {newer ? <a href={href(newer)}>Week {newer.week} →</a> : <span />}
    </nav>
  );
}
