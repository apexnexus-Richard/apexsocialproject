import { leaderboard } from "@/lib/rivv-data";
import { SiteShell } from "@/components/site-shell";

export default function LeaderboardPage() {
  return (
    <SiteShell
      eyebrow="Leaderboard"
      title="The arena needs visible winners."
      lede="RIVV uses public rank, streaks, titles, and bracket history to make competition sticky even when users are not in a live room."
    >
      <section className="panel">
        <div className="section-header">
          <h2 className="section-title">Current top performers</h2>
          <p className="section-copy">
            This page is built for web-first return visits. It gives the app a public scoreboard, a shareable status
            layer, and a reason to watch finals without immediately joining.
          </p>
        </div>
        <div className="leaderboard-list">
          {leaderboard.map((entry) => (
            <article key={entry.handle} className="leaderboard-row">
              <div className="row-between">
                <div className="row-between">
                  <span className="rank-badge">{entry.rank}</span>
                  <div>
                    <div className="table-title">{entry.handle}</div>
                    <div className="rank-copy">{entry.title}</div>
                  </div>
                </div>
                <div className="row-between">
                  <div>
                    <div className="rank-value">{entry.wins}</div>
                    <div className="rank-copy">wins</div>
                  </div>
                  <div>
                    <div className="rank-value">{entry.streak}</div>
                    <div className="rank-copy">streak</div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
