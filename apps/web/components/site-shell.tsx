import Link from "next/link";
import { brand } from "@/lib/rivv-data";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/schedule", label: "Schedule" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/watch", label: "Watch mode" },
  { href: "/sponsors", label: "Sponsors" },
  { href: "/support", label: "Support" },
];

type SiteShellProps = {
  eyebrow: string;
  title: string;
  lede: string;
  children: React.ReactNode;
};

export function SiteShell({ eyebrow, title, lede, children }: SiteShellProps) {
  return (
    <div className="site-shell">
      <div className="ticker">
        <div className="ticker-track" aria-hidden="true">
          <span className="ticker-label">Live now</span>
          <span className="ticker-copy">{brand.promise}</span>
          <span className="ticker-label">Prize rule</span>
          <span className="ticker-copy">{brand.sponsorRule}</span>
          <span className="ticker-label">Launch shape</span>
          <span className="ticker-copy">Mobile-first. Companion web. National topic pools.</span>
          <span className="ticker-label">Live now</span>
          <span className="ticker-copy">{brand.promise}</span>
          <span className="ticker-label">Prize rule</span>
          <span className="ticker-copy">{brand.sponsorRule}</span>
          <span className="ticker-label">Launch shape</span>
          <span className="ticker-copy">Mobile-first. Companion web. National topic pools.</span>
        </div>
      </div>
      <header className="site-header">
        <div className="nav-row">
          <Link href="/" className="wordmark">
            <span className="wordmark-icon">RV</span>
            <span>{brand.name}</span>
          </Link>
          <nav className="nav-links" aria-label="Primary">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="nav-link">
                {item.label}
              </Link>
            ))}
            <Link href="/profile" className="nav-link">
              Profile
            </Link>
          </nav>
          <Link href="/watch" className="cta-link">
            Enter watch mode
          </Link>
        </div>
      </header>
      <main className="site-main">
        <section className="page-hero">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="page-title">{title}</h1>
          <p className="page-lede">{lede}</p>
        </section>
        {children}
      </main>
      <div className="footer-panel">
        <footer className="site-footer">
          <div className="footer-grid">
            <div className="hero-stack">
              <span className="status-pill">18+ with ID verification before live use</span>
              <h2 className="footer-title">RIVV keeps the web focused on discovery, schedules, and watch mode.</h2>
              <p className="footer-copy">
                Mobile owns the live rooms. The companion website handles launch storytelling, tournament discovery,
                leaderboard pull, support, and the single daily prize-event spotlight when a sponsor funds it.
              </p>
              <div className="footer-actions">
                <Link href="/schedule" className="primary-button">
                  See tonight&apos;s lineup
                </Link>
                <Link href="/support" className="secondary-button">
                  Safety and appeals
                </Link>
              </div>
            </div>
            <div className="panel">
              <div className="section-header">
                <h2 className="section-title">Brand baseline</h2>
                <p className="section-copy">{brand.voice}</p>
              </div>
              <ul className="bullet-list">
                <li>Open-ended social, not framed as dating.</li>
                <li>QuickMatch runs continuously through national topic pools.</li>
                <li>Regular tournaments run daily even when no sponsor prize exists.</li>
                <li>Only one sponsor-backed prize tournament can surface per day.</li>
              </ul>
            </div>
          </div>
          <p className="footer-note">Working brand: RIVV. Final legal clearance still required before launch.</p>
        </footer>
      </div>
    </div>
  );
}
