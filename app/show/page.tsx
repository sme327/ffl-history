import {
  ShowItem,
  episodeShelf,
  featured,
  itemHref,
  previewShelf,
  releasedLabel,
  weeksLabel,
} from "./catalog";
import { ShowTopbar } from "./watch-view";

export const metadata = {
  title: "Across the Line · {insert witty name here} Museum",
  description:
    "The animated fantasy football show about the {insert witty name here} league. Full episodes and weekly previews, with Graham Keeper and Kate Hedges.",
  openGraph: {
    title: "Across the Line",
    description: "Real scores. Questionable decisions. Weekly previews and full episodes with Graham Keeper and Kate Hedges.",
    url: "https://iwnh.sme327.com/show",
    type: "website",
    images: [{ url: "https://iwnh.sme327.com/show/studio-poster-v001.webp", width: 1920, height: 1080, alt: "Graham Keeper and Kate Hedges at the Across the Line studio desk" }],
  },
};

/** The one big card at the top: this week's preview if one is waiting, otherwise the latest episode. */
function FeatureCard({ slot, item }: { slot: string; item: ShowItem }) {
  const title = item.kind === "episode" ? `Episode ${item.number}: ${item.title}` : item.title;
  const meta = [item.kind === "episode" ? weeksLabel(item) : null, item.runtime, item.released && `Released ${releasedLabel(item.released)}`]
    .filter(Boolean)
    .join(" · ");
  return (
    <a className="atl-now-card atl-now-wide" href={itemHref(item)}>
      <div className="atl-now-slot">{slot}</div>
      <div className="atl-now-thumb">
        {item.poster && <img src={item.poster} alt="" loading="lazy" />}
        <span className="atl-play" aria-hidden="true">▶</span>
      </div>
      <div className="atl-now-body">
        <h2>{title}</h2>
        {item.dek && <p>{item.dek}</p>}
        <span className="atl-now-meta">{meta}</span>
      </div>
    </a>
  );
}

/** One video on a shelf. Episodes are the large cards; weekly previews are the small ones. */
function ShelfCard({ item }: { item: ShowItem }) {
  const planned = item.status === "planned";
  const compact = item.kind === "preview";
  const title = item.kind === "episode" ? `Episode ${item.number}` : `Week ${item.week} Preview`;
  const sub = item.kind === "episode" && !planned ? item.title : "";
  const meta = planned
    ? ""
    : item.kind === "episode"
      ? [weeksLabel(item), item.runtime].filter(Boolean).join(" · ")
      : item.runtime ?? "";
  const inner = (
    <>
      <div className={`atl-card-thumb${planned ? " is-soon" : ""}`}>
        {planned ? (
          <span className="atl-soon">Coming soon</span>
        ) : (
          <>
            {item.poster && <img src={item.poster} alt="" loading="lazy" />}
            <span className="atl-play" aria-hidden="true">▶</span>
          </>
        )}
      </div>
      <div className="atl-card-body">
        <h3>{title}</h3>
        {sub && <p className="atl-card-sub">{sub}</p>}
        {meta && <span className="atl-now-meta">{meta}</span>}
      </div>
    </>
  );
  const cls = `atl-card${compact ? " is-compact" : ""}`;
  return planned ? <div className={cls}>{inner}</div> : <a className={cls} href={itemHref(item)}>{inner}</a>;
}

export default function ShowHubPage() {
  const feature = featured();
  const episodes = episodeShelf();
  const previews = previewShelf();

  return (
    <div className="atl-page">
      <ShowTopbar active="all" />

      <header className="atl-masthead">
        <div className="atl-masthead-copy">
          <div className="atl-kicker">Fantasy football · Unnecessarily serious coverage</div>
          <h1>Across <span>the Line</span></h1>
          <p className="atl-tagline">Real scores. Questionable decisions. With Graham Keeper &amp; Kate Hedges.</p>
        </div>
      </header>

      {feature && (
        <section className="atl-now" aria-label="Watch now">
          <FeatureCard slot={feature.slot} item={feature.item} />
        </section>
      )}

      <section className="atl-shelf" id="episodes" aria-labelledby="episodes-title">
        <div className="atl-section-heading">
          <h2 id="episodes-title">Episodes</h2>
        </div>
        <div className="atl-shelf-grid">
          {episodes.map((e) => <ShelfCard key={e.number} item={e} />)}
        </div>
      </section>

      <section className="atl-shelf" id="previews" aria-labelledby="previews-title">
        <div className="atl-section-heading">
          <h2 id="previews-title">Weekly previews</h2>
        </div>
        <div className="atl-shelf-grid is-compact">
          {previews.map((p) => <ShelfCard key={p.week} item={p} />)}
        </div>
      </section>
    </div>
  );
}
