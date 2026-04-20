import { dailyDrops, featuredPrizeEvent, tournaments } from "@/lib/rivv-data";
import { SiteShell } from "@/components/site-shell";

export default function SchedulePage() {
  return (
    <SiteShell
      eyebrow="Tonight's lineup"
      title="Scheduled energy, not random emptiness."
      lede="QuickMatch stays available continuously, but the national launch rhythm relies on scheduled live drops and tournaments to keep wait times low and the audience concentrated."
    >
      <section className="panel">
        <div className="section-header">
          <h2 className="section-title">Daily live drops</h2>
          <p className="section-copy">
            These are the event anchors used in beta and launch marketing. Social promotion points here first so users
            land in active windows instead of wandering cold queues.
          </p>
        </div>
        <div className="support-grid">
          {dailyDrops.map((drop) => (
            <article key={drop.label} className="timeline-card">
              <div className="timeline-time">{drop.time}</div>
              <div className="timeline-title">{drop.label}</div>
              <p className="list-copy">{drop.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="detail-grid">
        <div className="panel">
          <div className="section-header">
            <h2 className="section-title">Tournament schedule</h2>
            <p className="section-copy">
              Regular tournaments can run throughout the day. Trivia remains more frequent than debate until audience
              vote integrity and safety rates are proven stable.
            </p>
          </div>
          <div className="support-grid">
            {tournaments.map((tournament) => (
              <article key={tournament.id} className="timeline-card">
                <div className="row-between">
                  <span className="timeline-time">{tournament.time}</span>
                  <span className="tag">{tournament.type}</span>
                </div>
                <div className="timeline-title">{tournament.name}</div>
                <p className="list-copy">
                  {tournament.bracketSize}-person bracket · {tournament.topic} · {tournament.status}
                </p>
              </article>
            ))}
          </div>
        </div>
        <div className="prize-card">
          <div>
            <div className="prize-eyebrow">Sponsor-backed prize event</div>
            <h2 className="prize-title">{featuredPrizeEvent.title}</h2>
          </div>
          <p className="section-copy">
            The prize event is a separate featured surface. It is never assumed to exist every day and should disappear
            completely from the schedule when the day is unfunded.
          </p>
          <ul className="rule-list">
            {featuredPrizeEvent.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
      </section>
    </SiteShell>
  );
}
