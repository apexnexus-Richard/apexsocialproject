import { featuredPrizeEvent, watchHighlights } from "@/lib/rivv-data";
import { SiteShell } from "@/components/site-shell";

export default function WatchPage() {
  return (
    <SiteShell
      eyebrow="Watch mode"
      title="Spectate, vote, and stay in the bracket after elimination."
      lede="Watch mode is the retention bridge between active players and the next tournament entry. It turns elimination into continued participation instead of a dead end."
    >
      <section className="watch-grid">
        {watchHighlights.map((highlight) => (
          <article key={highlight.title} className="profile-card">
            <h2 className="section-title">{highlight.title}</h2>
            <p className="support-copy">{highlight.detail}</p>
          </article>
        ))}
      </section>

      <section className="prize-card">
        <div>
          <div className="prize-eyebrow">Tonight&apos;s live feature</div>
          <h2 className="prize-title">{featuredPrizeEvent.title}</h2>
        </div>
        <p className="section-copy">
          When a sponsor-funded prize event exists, watch mode gets a dedicated countdown, reward callout, and follow
          actions for finalists. On unfunded days, this block is replaced with the regular finals spotlight.
        </p>
        <div className="cta-row">
          <span className="tag">{featuredPrizeEvent.sponsor}</span>
          <span className="tag">{featuredPrizeEvent.prize}</span>
        </div>
      </section>
    </SiteShell>
  );
}
