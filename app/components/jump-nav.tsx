/** "On this page": links to the sections of a long room. Server-rendered; the
 * ids come from each section's <h2 id>. */
export function JumpNav({ items }: { items: [label: string, id: string][] }) {
  return (
    <nav className="jump-nav" aria-label="On this page">
      <span className="eyebrow">On this page</span>
      {items.map(([label, id]) => (
        <a key={id} href={`#${id}`}>{label}</a>
      ))}
    </nav>
  );
}
