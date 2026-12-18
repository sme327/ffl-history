import type { ReactNode } from "react";
import review from "@/content/season-review-2026-regular-season.md?raw";

// The 2026 regular-season review: a long read meant to be sent as a link by itself.
// The text lives in content/season-review-2026-regular-season.md (approved by the
// commissioner); this page only lays it out. Facts and checks: docs/season-review-2026-notes.md.
// The post-season wrap-up gets its own page when the league is finished for the year.

export const metadata = {
  title: "Fourteen Weeks · The 2026 Regular Season · {insert witty name here} Museum",
  description:
    "The first 200 wins, the highest score in league history, the lowest, and a bracket set: the 2026 regular season in review.",
  openGraph: {
    title: "Fourteen Weeks: the 2026 regular season in review",
    description:
      "The first 200 wins, the highest score in league history, the lowest, and a bracket set.",
    type: "article",
  },
};

/** **bold** and *italic* only; the text is ours, so nothing else is needed. */
function inline(text: string): ReactNode[] {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part, i) => {
      if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (part.startsWith("*")) return <em key={i}>{part.slice(1, -1)}</em>;
      return part;
    });
}

type Block =
  | { kind: "h1" | "h2" | "h3" | "p" | "closing"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "rule" };

function parse(md: string): Block[] {
  const blocks: Block[] = [];
  let list: string[] | null = null;
  let table: string[][] | null = null;
  const flush = () => {
    if (list) blocks.push({ kind: "list", items: list });
    list = null;
    if (table) {
      const [head, , ...rows] = table; // second row is the |---| rule
      blocks.push({ kind: "table", head, rows });
    }
    table = null;
  };
  for (const raw of md.split("\n")) {
    const line = raw.trimEnd();
    if (line.startsWith("|")) {
      (table ??= []).push(line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      continue;
    }
    if (line.startsWith("- ")) {
      (list ??= []).push(line.slice(2));
      continue;
    }
    flush();
    if (!line.trim() || line.startsWith("<!--")) continue;
    if (line === "---") blocks.push({ kind: "rule" });
    else if (line.startsWith("### ")) blocks.push({ kind: "h3", text: line.slice(4) });
    else if (line.startsWith("## ")) blocks.push({ kind: "h2", text: line.slice(3) });
    else if (line.startsWith("# ")) blocks.push({ kind: "h1", text: line.slice(2) });
    else if (line.startsWith("*") && line.endsWith("*") && !line.startsWith("**"))
      blocks.push({ kind: "closing", text: line.slice(1, -1) });
    else blocks.push({ kind: "p", text: line });
  }
  flush();
  return blocks;
}

export default function RegularSeasonReview() {
  const blocks = parse(review);
  const title = blocks.find((b) => b.kind === "h1");
  const subtitle = blocks.find((b) => b.kind === "h3");
  const body = blocks.filter((b) => b !== title && b !== subtitle);
  // The first paragraph is the lead.
  const leadIndex = body.findIndex((b) => b.kind === "p");

  return (
    <>
      <div className="room-photo" style={{ backgroundImage: "url(/museum/rooms/chronicle-vault.webp)" }} />
      <div className="room-scrim" />
      <div className="room-title">
        <div className="eyebrow">2026 Season · Regular Season in Review</div>
        <h1>{title && "text" in title ? title.text : "Fourteen Weeks"}</h1>
        {subtitle && "text" in subtitle && <p className="identity" style={{ marginTop: 0 }}>{subtitle.text}</p>}
      </div>

      <article className="review">
        {body.map((b, i) => {
          switch (b.kind) {
            case "h2":
              return <h2 key={i}>{b.text}</h2>;
            case "p":
              return <p key={i} className={i === leadIndex ? "review-lead" : undefined}>{inline(b.text)}</p>;
            case "h3":
              return <h3 key={i} className="review-h3">{b.text}</h3>;
            case "table":
              return (
                <div key={i} className="scroll-x review-table">
                  <table>
                    <thead>
                      <tr>{b.head.map((h, j) => <th key={j} className={j === 2 || j === 3 ? "num" : undefined}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {b.rows.map((row, r) => (
                        <tr key={r}>
                          {row.map((cell, j) => <td key={j} className={j === 2 || j === 3 ? "num" : j === 0 ? "muted" : undefined}>{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            case "list":
              return (
                <ul key={i}>
                  {b.items.map((item, j) => (
                    <li key={j}>{inline(item)}</li>
                  ))}
                </ul>
              );
            case "rule":
              return <hr key={i} />;
            case "closing":
              return <p key={i} className="review-closing">{inline(b.text)}</p>;
            default:
              return null;
          }
        })}
        <p className="review-footer">
          More of the season: <a href="/program">The Program</a> carries every week&rsquo;s preview and recap.
          The post-season wrap-up follows when the league is finished for the year.
        </p>
      </article>
    </>
  );
}
