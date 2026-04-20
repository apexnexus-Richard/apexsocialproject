import Link from "next/link";
import {
  brand,
  channels,
  dailyDrops,
  featuredPrizeEvent,
  launchMetrics,
  quickMatchSamples,
  tournaments,
} from "@/lib/rivv-data";
import { SiteShell } from "@/components/site-shell";

export default function Home() {
  return (
    <SiteShell
      eyebrow="Live social arena"
      title="Meet live. Compete live. Move fast."
      lede="RIVV is a national launch brand for rapid 1:1 video, swipe-to-next social discovery, and scheduled trivia and debate brackets. Mobile is the live engine. This website is the high-energy companion surface for discovery, schedules, profiles, support, and watch mode."
    >
      <section className="hero-grid">
        <div className="hero-stack">
          <span className="signal-pill">Browse first. Verify before any live room.</span>
          <div className="hero-copy">
            <h2>The front door is QuickMatch, but the prestige layer is tournaments.</h2>
            <p>
              Users pick one channel, one topic, and one live intent. Then they enter a 90-second video loop built
              for fast chemistry, fast exits, and instant follow-up. Trivia and debate stay structured, scheduled, and
              spectator-friendly.
            </p>
          </div>
          <div className="cta-row">
            <Link href="/schedule" className="primary-button">
              Tonight&apos;s lineup
            </Link>
            <Link href="/watch" className="secondary-button">
              Watch finals live
            </Link>
          </div>
          <div className="metric-grid">
            {launchMetrics.map((metric) => (
              <div key={metric.label} className="metric-card">
                <div className="metric-value">{metric.value}</div>
                <div className="metric-label">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="phone-frame">
          <div className="phone-screen">
            <div className="phone-header">
              <div>
                <div className="subtle-label">{brand.name} live queue</div>
                <div className="phone-title">QuickMatch</div>
              </div>
              <span className="status-pill">90s rounds</span>
            </div>
            <div className="phone-body">
              <div className="mini-tabs">
                {channels.slice(0, 4).map((channel, index) => (
                  <span key={channel.slug} className={`mini-chip${index === 0 ? " is-active" : ""}`}>
                    {channel.name}
                  </span>
                ))}
              </div>
              <div className="mini-card">
                <div className="mini-card-header">
                  <div>
                    <div className="mini-title">
                      {quickMatchSamples[0].name}, {quickMatchSamples[0].ageBand}
                    </div>
                    <div className="mini-meta">
                      {quickMatchSamples[0].city} · {quickMatchSamples[0].channel}
                    </div>
                  </div>
                  <span className="tag">Verified</span>
                </div>
                <div className="mini-tags">
                  {quickMatchSamples[0].tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="mini-copy">{quickMatchSamples[0].opener}</p>
                <div className="mini-cta">
                  <span className="subtle-label">Swipe next anytime</span>
                  <span className="mini-button">Enter live room</span>
                </div>
              </div>
              <div className="mini-card">
                <div className="row-between">
                  <div>
                    <div className="mini-title">Tonight&apos;s headline</div>
                    <div className="mini-meta">{featuredPrizeEvent.title}</div>
                  </div>
                  <span className="tag">{featuredPrizeEvent.sponsor}</span>
                </div>
                <p className="mini-copy">{featuredPrizeEvent.prize}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <h2 className="section-title">Every major feature hangs off one live engine.</h2>
          <p className="section-copy">
            The app does not split into separate products. Channels, tournaments, messages, and watch mode all share
            one profile, one verification state, one inbox, and one topic graph.
          </p>
        </div>
        <div className="channel-grid">
          {channels.map((channel) => (
            <article key={channel.slug} className="card">
              <div className="card-top">
                <h3 className="card-title">{channel.name}</h3>
                <span className="tag">{channel.topics.length} topics</span>
              </div>
              <div className="accent-bar" style={{ background: channel.accent }} />
              <p className="card-copy">{channel.tagline}</p>
              <div className="chip-row">
                {channel.topics.slice(0, 3).map((topic) => (
                  <span key={topic} className="tag">
                    {topic}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="stage-grid">
        <div className="prize-card">
          <div>
            <div className="prize-eyebrow">Featured prize event</div>
            <h2 className="prize-title">{featuredPrizeEvent.title}</h2>
          </div>
          <div className="prize-grid">
            <div>
              <p className="section-copy">
                Sponsor: {featuredPrizeEvent.sponsor}. Topic: {featuredPrizeEvent.topic}. Prize:{" "}
                {featuredPrizeEvent.prize}
              </p>
            </div>
            <Link href="/sponsors" className="primary-button">
              Prize rules
            </Link>
          </div>
          <ul className="rule-list">
            {featuredPrizeEvent.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </div>
        <div className="panel">
          <div className="section-header">
            <h2 className="section-title">Daily live rhythm</h2>
            <p className="section-copy">
              RIVV uses recurring live drops to concentrate energy nationwide while keeping local discovery available in
              dense windows.
            </p>
          </div>
          <div className="support-grid">
            {dailyDrops.map((drop) => (
              <div key={drop.label} className="timeline-card">
                <div className="timeline-time">{drop.time}</div>
                <div className="timeline-title">{drop.label}</div>
                <p className="list-copy">{drop.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="detail-grid">
        <div className="panel">
          <div className="section-header">
            <h2 className="section-title">Tournament lane</h2>
            <p className="section-copy">
              Trivia is the objective tournament backbone. Debate runs at a lower frequency with audience voting from
              spectators and eliminated players.
            </p>
          </div>
          <div className="support-grid">
            {tournaments.map((tournament) => (
              <div key={tournament.id} className="timeline-card">
                <div className="row-between">
                  <span className="timeline-time">{tournament.time}</span>
                  <span className="tag">{tournament.type}</span>
                </div>
                <div className="timeline-title">{tournament.name}</div>
                <p className="list-copy">
                  {tournament.bracketSize}-person bracket · {tournament.topic} · {tournament.status}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <div className="section-header">
            <h2 className="section-title">Companion web, not shallow marketing.</h2>
            <p className="section-copy">
              The website owns public launch storytelling, schedules, brackets, leaderboards, sponsor pages, support,
              and live watch mode so the mobile app can stay focused on camera-first participation.
            </p>
          </div>
          <ul className="bullet-list">
            <li>Start onboarding and browse before verification.</li>
            <li>Open bracket pages and watch finals without joining a live room.</li>
            <li>Manage a profile, inbox context, and support cases from the web.</li>
            <li>Surface sponsor-backed prize events only when the day is funded.</li>
          </ul>
        </div>
      </section>
    </SiteShell>
  );
}
