import {
  ShowItem,
  itemHref,
  neighbors,
  previewPlayed,
  publishedEpisodes,
  releasedLabel,
  weeksLabel,
  withVersion,
} from "./catalog";
import { programIndex, recapIndex } from "@/lib/data";

/** The show's strip, on every show page: where you are, and the two shelves. The
 * museum's own navigation sits above it. */
export function ShowTopbar({ active }: { active: "all" | "episodes" | "previews" }) {
  const tabs: [string, string, "all" | "episodes" | "previews"][] = [
    ["All", "/show", "all"],
    ["Episodes", "/show#episodes", "episodes"],
    ["Weekly Previews", "/show#previews", "previews"],
  ];
  return (
    <nav className="atl-topbar" aria-label="Across the Line">
      <div className="atl-tabs">
        {tabs.map(([label, href, id]) => (
          <a key={id} href={href} aria-current={active === id ? "page" : undefined}>{label}</a>
        ))}
      </div>
      <a className="atl-production" href="/show">Across the Line</a>
    </nav>
  );
}

/** The player plus its lower third. Server-rendered; the only "JS" is the browser's own video controls. */
export function ShowPlayer({ item, priority = false }: { item: ShowItem; priority?: boolean }) {
  const src = withVersion(item.video, item.version);
  const label = item.kind === "episode" ? `Episode ${String(item.number).padStart(2, "0")}` : `Week ${item.week}`;
  const sub = item.kind === "episode" ? weeksLabel(item) : "Weekly preview";
  return (
    <section className="atl-broadcast" id="watch" tabIndex={-1} aria-label={`Watch ${item.title}`}>
      <div className="atl-player-bar">
        <span><i aria-hidden="true" /> {item.kind === "episode" ? "In the studio" : "This week"}</span>
        <span>{[item.runtime, item.released && `Released ${releasedLabel(item.released)}`].filter(Boolean).join(" · ")}</span>
      </div>
      <video
        className="atl-player"
        controls
        preload={priority ? "metadata" : "none"}
        playsInline
        poster={item.poster}
        aria-label={item.dek ? `${item.title}: ${item.dek}` : item.title}
      >
        <source src={src} type="video/mp4" />
        {item.captions && <track kind="captions" src={item.captions} srcLang="en" label="English" />}
        Your browser does not support embedded video. <a href={src}>Download it instead.</a>
      </video>
      <div className="atl-lower-third">
        <div className="atl-episode-label">{label} <span>{sub}</span></div>
        <div className="atl-episode-title">
          <h2>{item.title}</h2>
          {item.dek && <small className="atl-dek">{item.dek}</small>}
        </div>
        <div className="atl-host-credit">At the desk<strong>Graham Keeper <span>&amp;</span> Kate Hedges</strong></div>
      </div>
    </section>
  );
}

/** A full page for one episode or preview: player, rundown, links, and what's next. */
export function WatchView({ item }: { item: ShowItem }) {
  const src = withVersion(item.video, item.version);
  const played = item.kind === "preview" && previewPlayed(item);
  const pairedProgramAvailable = item.programSlug && programIndex.some((issue) => issue.slug === item.programSlug);
  const recapAvailable = item.programSlug && recapIndex.some((issue) => issue.slug === item.programSlug);
  const coveringEpisode = item.kind === "preview" ? publishedEpisodes().find((e) => e.weeks && e.weeks[0] <= item.week && e.weeks[1] >= item.week) : null;
  const { prev, next } = neighbors(item);
  const shelf = item.kind === "episode" ? { label: "All episodes", href: "/show#episodes" } : { label: "All weekly previews", href: "/show#previews" };
  const name = (x: ShowItem) => (x.kind === "episode" ? `Episode ${x.number}` : `Week ${x.week} Preview`);

  return (
    <div className="atl-page">
      <a className="atl-skip" href="#watch">Skip to video</a>
      <ShowTopbar active={item.kind === "episode" ? "episodes" : "previews"} />

      {played && (
        <p className="atl-stale-note">
          Week {item.kind === "preview" && item.week} has been played.{" "}
          {recapAvailable ? <a href={`/program/${item.programSlug}/recap`}>See how it turned out →</a>
            : coveringEpisode ? <a href={itemHref(coveringEpisode)}>See the review in Episode {coveringEpisode.number} →</a> : null}
        </p>
      )}

      <ShowPlayer item={item} priority />

      {item.summary && <p className="atl-summary">{item.summary}</p>}
      {item.correction && <p className="atl-correction">{item.correction}</p>}

      <p className="atl-meta-links">
        {pairedProgramAvailable && item.programSlug && (
          <>
            <a href={`/program/${item.programSlug}`}>The Program, Week {item.programSlug.split("-").pop()?.replace(/^0/, "")}</a>
            <span aria-hidden="true"> · </span>
          </>
        )}
        {src && <a href={src} download>Download the video ↓</a>}
      </p>

      {item.segments && item.segments.length > 0 && (
        <section className="atl-rundown" aria-labelledby="rundown-title">
          <div className="atl-section-heading">
            <h2 id="rundown-title">On the rundown</h2>
          </div>
          <ol className="atl-segments" data-count={item.segments.length}>
            {item.segments.map((s, i) => (
              <li key={s.title}>
                <span className="atl-segment-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div className="atl-segment-type">{s.type}</div>
                <h3>{s.title}</h3>
                <p>{s.detail}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <nav className="atl-pager" aria-label="More from Across the Line">
        {prev ? <a href={itemHref(prev)}><span>← Previous</span>{name(prev)}{prev.kind === "episode" ? ` · ${prev.title}` : ""}</a> : <span />}
        <a className="atl-pager-all" href={shelf.href}>{shelf.label}</a>
        {next ? <a href={itemHref(next)}><span>Next →</span>{name(next)}{next.kind === "episode" ? ` · ${next.title}` : ""}</a> : <span />}
      </nav>
    </div>
  );
}
