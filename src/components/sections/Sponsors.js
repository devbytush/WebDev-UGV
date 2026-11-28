import PageHead from "../common/PageHead";
import PageCta from "../common/PageCta";
import { SPONSORS } from "../../data/sponsors";

export default function Sponsors() {
  return (
    <section id="sponsors" className="site-page">
      <PageHead eyebrow="09 — Partners" title={<>Backed by belief.<br />Built together.</>}
        intro="Our partners support the design, testing and operation of UGV-DTU vehicles." />
      <div className="sponsor-grid">
        {SPONSORS.map((s, i) => (
          <div className="sponsor-tile" key={s.name}>
            <a className="sponsor-logo" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${s.name} website (opens in a new tab)`}>
              {s.logo ? <img className={s.name === "OnlyScrews" ? "blend-white" : undefined} src={s.logo} alt={s.name} loading="lazy" /> : <span className="sponsor-logo-text">{s.name}</span>}
            </a>
            <small>Partner {String(i + 1).padStart(2, "0")}</small>
          </div>
        ))}
      </div>
      <PageCta to="/contact">Become a sponsor ↗</PageCta>
    </section>
  );
}
