"use client";

import { usePathname } from "next/navigation";
import { WINGS, wingFor, roomFor } from "@/lib/nav";

// The only client-side JS in the chrome: knowing "which wing and room is the
// current page" needs the pathname, which only exists on the client in the app
// router. The model itself lives in lib/nav.ts.

/** Top bar: four wings and a search link. */
export function NavLinks() {
  const wing = wingFor(usePathname());
  return (
    <div className="nav-links">
      {WINGS.map((w) => (
        <a key={w.id} href={w.landing} className={wing?.id === w.id ? "active" : undefined} aria-current={wing?.id === w.id ? "true" : undefined}>
          <span className="nl-long">{w.label}</span>
          <span className="nl-short">{w.short}</span>
        </a>
      ))}
      <a href="/search" className="nav-search" aria-label="Search the museum">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M15 15l5.5 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </a>
    </div>
  );
}

/** Second bar: the current wing's rooms. Fixed place, same on every page. */
export function SubNav() {
  const pathname = usePathname();
  const wing = wingFor(pathname);
  if (!wing) return null;
  const room = roomFor(pathname, wing);
  return (
    <div className="subnav">
      <div className="subnav-inner">
        <span className="subnav-question">{wing.question}</span>
        <div className="subnav-rooms">
          {wing.rooms.map((r) => (
            <a key={r.href} href={r.href} className={room?.href === r.href ? "active" : undefined} aria-current={room?.href === r.href ? "page" : undefined}>
              {r.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Footer: where to go next. The next room in this wing, then the other wings. */
export function WingNext() {
  const pathname = usePathname();
  const wing = wingFor(pathname);
  if (!wing) return null;
  const room = roomFor(pathname, wing);
  const i = room ? wing.rooms.findIndex((r) => r.href === room.href) : -1;
  const next = i >= 0 ? wing.rooms[(i + 1) % wing.rooms.length] : null;
  const others = WINGS.filter((w) => w.id !== wing.id);
  return (
    <div className="wing-next">
      {next && next.href !== room?.href && (
        <a className="wing-next-card" href={next.href}>
          <span className="eyebrow">Next in {wing.label}</span>
          <strong>{next.label} →</strong>
          <span className="muted">{next.blurb}</span>
        </a>
      )}
      <div className="wing-next-others">
        <span className="eyebrow">Other wings</span>
        {others.map((w) => (
          <a key={w.id} href={w.landing}>
            {w.label}
          </a>
        ))}
      </div>
    </div>
  );
}

/** On a detail page (one inside a room, like a manager or a season), a trail back
 * to its room. Nothing on the room's own page, where the second bar already says it. */
export function Crumbs() {
  const pathname = usePathname();
  const wing = wingFor(pathname);
  const room = roomFor(pathname, wing);
  const p = (pathname ?? "/").replace(/\/+$/, "") || "/";
  if (!wing || !room || p === room.href) return null;
  return (
    <nav className="crumbs" aria-label="You are here">
      <a href={wing.landing}>{wing.label}</a>
      <span aria-hidden="true">›</span>
      <a href={room.href}>{room.label}</a>
    </nav>
  );
}
