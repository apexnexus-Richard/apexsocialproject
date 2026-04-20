import { featuredPrizeEvent } from "@/lib/rivv-data";
import { SiteShell } from "@/components/site-shell";

const sponsorCategories = [
  "Lifestyle and fashion",
  "Entertainment and streaming",
  "Food and drink",
  "Wellness and fitness",
  "Education and creator tools",
];

const placements = [
  "Featured daily prize-event banner",
  "Bracket page sponsor strip",
  "Watch mode lower-third card",
  "Reward fulfillment page",
];

export default function SponsorsPage() {
  return (
    <SiteShell
      eyebrow="Sponsors"
      title="Prize support without turning the product into ad clutter."
      lede="RIVV accepts ethical, non-exclusive sponsors only. Sponsors can fund a single featured prize tournament on a given day, but regular tournaments continue with rank, streaks, and badge rewards regardless."
    >
      <section className="sponsor-grid">
        <div className="panel">
          <div className="section-header">
            <h2 className="section-title">Approved sponsor lanes</h2>
            <p className="section-copy">
              The product design keeps sponsors additive. They fund prizes and visual moments, but they do not alter
              seeding, scoring, moderation decisions, or vote weights.
            </p>
          </div>
          <ul className="bullet-list">
            {sponsorCategories.map((category) => (
              <li key={category}>{category}</li>
            ))}
          </ul>
        </div>
        <div className="panel">
          <div className="section-header">
            <h2 className="section-title">Placements at launch</h2>
            <p className="section-copy">
              Sponsor placements exist in the companion web and tournament surfaces only. QuickMatch stays clean and
              camera-first.
            </p>
          </div>
          <ul className="bullet-list">
            {placements.map((placement) => (
              <li key={placement}>{placement}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="prize-card">
        <div>
          <div className="prize-eyebrow">Current example</div>
          <h2 className="prize-title">{featuredPrizeEvent.sponsor}</h2>
        </div>
        <p className="section-copy">
          {featuredPrizeEvent.sponsor} funds tonight&apos;s single featured prize tournament: {featuredPrizeEvent.prize}
        </p>
        <ul className="rule-list">
          {featuredPrizeEvent.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>
    </SiteShell>
  );
}
