import { WINGS } from "@/lib/nav";

export const metadata = { title: "Not on the floor · {insert witty name here} Museum" };

// One shared "not found" for every missing URL. The site header and footer come from
// the root layout; this adds the room: what happened, and a way back into each wing.
export default function NotFound() {
  return (
    <>
      <div className="room-title">
        <p className="eyebrow">404</p>
        <h1>NOT ON THE FLOOR</h1>
        <p>
          This exhibit isn&apos;t in the museum, or it was moved. Try one of the wings below, or
          search for it.
        </p>
      </div>
      <div className="grid cols-2 wing-cards">
        {WINGS.map((w) => (
          <a className="card wing-card" key={w.id} href={w.landing}>
            <h3>{w.label}</h3>
            <p className="muted">{w.blurb}</p>
          </a>
        ))}
      </div>
      <p>
        <a href="/search">Search the museum</a> · <a href="/">Back to the lobby</a>
      </p>
    </>
  );
}
