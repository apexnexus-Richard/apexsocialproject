import { inboxThreads, profileSnapshot } from "@/lib/rivv-data";
import { SiteShell } from "@/components/site-shell";

export default function ProfilePage() {
  return (
    <SiteShell
      eyebrow="Companion profile"
      title="The website can manage identity, profile depth, and social follow-up."
      lede="RIVV keeps camera-first participation on mobile, but the web is a better place for profile editing, verification status, inbox context, and achievement browsing."
    >
      <section className="profile-grid">
        <div className="profile-card">
          <span className="status-pill">{profileSnapshot.verification}</span>
          <h2 className="section-title">{profileSnapshot.displayName}</h2>
          <p className="support-copy">
            {profileSnapshot.handle} · {profileSnapshot.city}
          </p>
          <div className="chip-row">
            {profileSnapshot.interests.map((interest) => (
              <span key={interest} className="tag">
                {interest}
              </span>
            ))}
          </div>
          <div className="chip-row">
            {profileSnapshot.creatorRoles.map((role) => (
              <span key={role} className="tag">
                {role}
              </span>
            ))}
          </div>
        </div>
        <div className="profile-card">
          <div className="section-header">
            <h2 className="section-title">Achievements</h2>
          </div>
          <ul className="bullet-list">
            {profileSnapshot.achievements.map((achievement) => (
              <li key={achievement}>{achievement}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="panel">
        <div className="section-header">
          <h2 className="section-title">Inbox preview</h2>
          <p className="section-copy">
            Post-chat follow-ups and tournament invites belong to the same identity graph. This page keeps the social
            loop visible even when a user is not on their phone.
          </p>
        </div>
        <div className="support-grid">
          {inboxThreads.map((thread) => (
            <article key={thread.handle + thread.context} className="timeline-card">
              <div className="row-between">
                <div className="timeline-title">{thread.handle}</div>
                <span className="tag">{thread.context}</span>
              </div>
              <p className="list-copy">{thread.lastMessage}</p>
              <div className="subtle-label">{thread.unread} unread</div>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
