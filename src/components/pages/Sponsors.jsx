import { SPONSORS } from '../../data/sponsors';

export default function Sponsors() {
  return (
    <section id="sponsors" className="site-page">
<div className="page-head"><div className="mono">Partners</div><h1>Built together.</h1></div>
      <div className="sponsor-grid">
        {SPONSORS.map((s, i) => (
          <div className="sponsor-tile" key={s.name}>
            <a className="sponsor-logo" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${s.name} website (opens in a new tab)`}>
              {s.logo ? <img className={s.name === 'OnlyScrews' ? 'blend-white' : undefined} src={s.logo} alt={s.name} loading="lazy" /> : <span className="sponsor-logo-text">{s.name}</span>}
            </a>
            <small>{s.name}</small>
          </div>
        ))}
      </div>
      <div className="sponsor-cta-bar">
        <p className="sponsor-cta-copy">Interested in supporting innovation and research?</p>
        <a className="btn p" href="#/contact">Become a Sponsor ↗</a>
      </div>
    </section>
  );
}
