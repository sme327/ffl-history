"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Entry = [kind: string, name: string, href: string, hint: string];

const KIND_ORDER = ["Manager", "Room", "Season", "Franchise", "Rivalry", "Program", "Player"];

const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "").toLowerCase();

function score(entry: Entry, tokens: string[]): number {
  const name = fold(entry[1]);
  const hay = `${name} ${fold(entry[3])}`;
  let total = 0;
  for (const t of tokens) {
    if (!hay.includes(t)) return -1;
    if (name === t) total += 100;
    else if (name.startsWith(t)) total += 60;
    else if (name.split(/[\s·–-]+/).some((w) => w.startsWith(t))) total += 40;
    else if (name.includes(t)) total += 20;
    else total += 5;
  }
  return total;
}

export function SearchBox({ entries }: { entries: Entry[] }) {
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q") ?? "";
    if (initial) setQ(initial);
    input.current?.focus();
  }, []);

  const results = useMemo(() => {
    const tokens = fold(q).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [];
    return entries
      .map((e) => [e, score(e, tokens)] as const)
      .filter(([, s]) => s >= 0)
      .sort((a, b) => b[1] - a[1] || KIND_ORDER.indexOf(a[0][0]) - KIND_ORDER.indexOf(b[0][0]) || a[0][1].localeCompare(b[0][1]))
      .slice(0, 40)
      .map(([e]) => e);
  }, [q, entries]);

  return (
    <div className="search">
      <form role="search" action="/search" method="get" onSubmit={(e) => e.preventDefault()}>
        <input
          ref={input}
          className="search-input"
          type="search"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="A manager, a season, a player, a rivalry…"
          aria-label="Search the museum"
          autoComplete="off"
        />
      </form>
      {q.trim() && results.length === 0 && <p className="muted">Nothing filed under “{q.trim()}”. Try a first name, a year, or a team name.</p>}
      {results.length > 0 && (
        <ul className="search-results">
          {results.map(([kind, name, href, hint]) => (
            <li key={href}>
              <a href={href}>
                <span className="search-kind">{kind}</span>
                <span className="search-name">{name}</span>
                {hint && <span className="search-hint">{hint}</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
      {!q.trim() && (
        <p className="muted">
          Type a name, a year (try 2019), a rivalry (Shawn vs Thomas), or a week (try 2026 Week 14). Every manager, season, franchise, player and weekly issue is here.
        </p>
      )}
    </div>
  );
}
