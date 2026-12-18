/**
 * Everything the museum can find by name, as compact tuples for the search page:
 * [kind, name, href, hint]. Built on the server at build time; the page ships the
 * list to a small client component that filters it as you type.
 */
import {
  managerIndex, franchiseIndex, seasonIndex, playerIndex, rivalryIndex,
  programIndex, recapIndex, slugify,
} from "./data";
import { WINGS } from "./nav";

export type SearchEntry = [kind: string, name: string, href: string, hint: string];

export function searchIndex(): SearchEntry[] {
  const out: SearchEntry[] = [];
  for (const w of WINGS) {
    for (const r of w.rooms) out.push(["Room", r.label, r.href, `${w.label} · ${r.blurb}`]);
  }
  for (const m of managerIndex) {
    const span = `${m.firstSeason}–${m.active ? "present" : m.lastSeason}`;
    out.push(["Manager", m.displayName, `/managers/${m.slug}`, `${span}${m.championships ? ` · ${m.championships} title${m.championships === 1 ? "" : "s"}` : ""}`]);
  }
  for (const f of franchiseIndex) {
    out.push(["Franchise", `Franchise ${f.id} · ${f.currentManager}`, `/franchises/${f.id}`, `est. ${f.established}`]);
  }
  for (const s of seasonIndex) {
    out.push(["Season", `${s.season}`, `/seasons/${s.season}`, [s.title, s.champion && `champion ${s.champion}`].filter(Boolean).join(" · ")]);
  }
  out.push(["Season", "2026", "/seasons/2026", "this season · in progress"]);
  const issues = new Map<string, { season: number; week: number; preview: boolean; recap: boolean }>();
  for (const i of programIndex) issues.set(i.slug, { season: i.season, week: i.week, preview: true, recap: false });
  for (const i of recapIndex) {
    const cur = issues.get(i.slug);
    issues.set(i.slug, { season: i.season, week: i.week, preview: cur?.preview ?? false, recap: true });
  }
  for (const [slug, i] of issues) {
    if (i.preview) out.push(["Program", `${i.season} Week ${i.week} preview`, `/program/${slug}`, "The Program"]);
    if (i.recap) out.push(["Program", `${i.season} Week ${i.week} recap`, `/program/${slug}/recap`, "The Program"]);
  }
  for (const r of rivalryIndex) {
    out.push(["Rivalry", `${r.mgr_a} vs ${r.mgr_b}`, `/rivalries/${r.slug}`, `${r.rs_a_wins}–${r.rs_b_wins} · ${r.first_meeting}–${r.last_meeting}`]);
  }
  for (const p of playerIndex) out.push(["Player", p.name, `/players/${p.slug}`, ""]);
  return out;
}

export { slugify };
