import "./globals.css";
import { site } from "@/lib/data";
import { NavLinks, SubNav, WingNext, Crumbs } from "@/app/components/nav-links";
import { WINGS } from "@/lib/nav";

export const metadata = {
  title: "{insert witty name here} Museum",
  description: `${site.subtitle} — a digital museum of a fantasy football league running since ${site.founded}.`,
  icons: {
    // Tab icon: a brass brace mark — the league's name is literally a placeholder in braces —
    // drawn for 16–32px. The "Est. 2001" monogram roundel stays for in-page use (nav, footer);
    // at favicon sizes its lettering turned to mush.
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* The two fonts every page paints with, fetched alongside the CSS rather than after it. */}
        <link rel="preload" href="/fonts/source-sans-3-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/bebas-neue-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <nav className="nav">
          <div className="nav-inner">
            {/* Full nameplate on desktop; below the burger breakpoint the
                monogram takes over so the nav plate doesn't stack directly
                on the hero plate (CSS-only swap — no client logic). */}
            <a className="nav-brand" href="/">
              <img
                src="/museum/chrome/nameplate-nav.svg"
                alt="{insert witty name here}"
                className="nav-plate"
              />
              <img
                src="/museum/chrome/monogram.svg"
                alt="{insert witty name here}"
                className="nav-mono"
              />
            </a>
            <NavLinks />
          </div>
          <SubNav />
        </nav>
        <main id="main" className="wrap">
          <Crumbs />
          {children}
        </main>
        {/* Real HTML, not a picture of text: the SVG plaque set its line in a
            font that can never load inside an <img>, so every visitor got
            Arial — and the text was unselectable besides. */}
        <footer className="site-footer">
          <div className="footer-inner">
            <WingNext />
            <nav className="sitemap" aria-label="Site map">
              {WINGS.map((w) => (
                <div key={w.id} className="sitemap-col">
                  <a className="sitemap-head" href={w.landing}>{w.label}</a>
                  {w.rooms.map((r) => (
                    <a key={r.href} href={r.href}>{r.label}</a>
                  ))}
                </div>
              ))}
              <div className="sitemap-col">
                <a className="sitemap-head" href="/search">Search</a>
                <a href="/">Home</a>
              </div>
            </nav>
            <div className="footer-plaque">
              Est. {site.founded} · A private collection · Report a misfiled exhibit
            </div>
          </div>
        </footer>
        {/* Cloudflare Web Analytics */}
        <script
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token":"2f3ec947040a4a909b6aed50659bd0e8"}'
        ></script>
        {/* End Cloudflare Web Analytics */}
      </body>
    </html>
  );
}
