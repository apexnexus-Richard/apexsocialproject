import { faq, supportLanes } from "@/lib/rivv-data";
import { SiteShell } from "@/components/site-shell";

export default function SupportPage() {
  return (
    <SiteShell
      eyebrow="Support"
      title="Verification, appeals, and safety without burying the user."
      lede="RIVV keeps the trust model reactive, but the support surface still needs to be fast and legible. The website is the easiest place to handle verification retries, prize claims, and ban appeals."
    >
      <section className="support-grid">
        {supportLanes.map((lane) => (
          <article key={lane.title} className="profile-card">
            <h2 className="section-title">{lane.title}</h2>
            <p className="support-copy">{lane.detail}</p>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="section-header">
          <h2 className="section-title">FAQ</h2>
          <p className="section-copy">
            Public answers should stay blunt and policy-safe. This is especially important around verification and
            sponsor-backed prizes so users are not misled by implied guarantees.
          </p>
        </div>
        <div className="support-grid">
          {faq.map((entry) => (
            <article key={entry.question} className="faq-card">
              <h3 className="card-title">{entry.question}</h3>
              <p className="card-copy">{entry.answer}</p>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
