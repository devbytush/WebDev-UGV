import { useEffect, useState } from 'react';

export default function Isdc() {
  const [year, setYear] = useState(() => {
    const match = window.location.hash.match(/^#\/isdc\/(2026|2027)$/);
    return match ? Number(match[1]) : 2026;
  });

  useEffect(() => {
    const syncYear = () => {
      const match = window.location.hash.match(/^#\/isdc\/(2026|2027)$/);
      setYear(match ? Number(match[1]) : 2026);
    };
    window.addEventListener('hashchange', syncYear);
    return () => window.removeEventListener('hashchange', syncYear);
  }, []);

  const selectYear = (nextYear) => {
    setYear(nextYear);
    const nextHash = `#/isdc/${nextYear}`;
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
  };

  return (
    <section id="isdc" className="site-page solo">
<a className="solo-back mono" href="#/">← Home</a><div className="page-head"><div className="mono">ISDC</div><h1>ISDC.<br />Racing the clock.</h1><p>Our entries in the International Space Drone Challenge.</p></div>
 <div className="ach-filter isdc-years" role="group" aria-label="Choose an ISDC year">
  <button type="button" className={year === 2026 ? 'on' : ''} aria-pressed={year === 2026} onClick={() => selectYear(2026)}>2026</button>
  <button type="button" className={year === 2027 ? 'on' : ''} aria-pressed={year === 2027} onClick={() => selectYear(2027)}>2027</button>
 </div>
 {year === 2026 && (
  <section className="isdc-season" aria-label="ISDC 2026">
 <section className="isdc-intro" aria-labelledby="isdc-valkyrie-title">
  <img src="/isdc-valkyrie.png" alt="Valkyrie quadcopter, UGV-DTU’s aerial platform for the International Space Drone Challenge" />
  <div className="isdc-intro-copy">
   <h2 id="isdc-valkyrie-title">Valkyrie</h2>
   <p><strong>Valkyrie</strong> is UGV-DTU’s aerial platform for the International Space Drone Challenge (ISDC). It combines environmental sensors and vision systems for flight monitoring and data transmission in GPS-denied, space-inspired course environments.</p>
   <p>Valkyrie is currently piloted manually. Its sensors and cameras support environmental monitoring, navigation and post-flight review.</p>
  </div>
 </section>
 <div className="page-grid">
 <article className="achievement"><span className="tag">ISDC · 2026 · SPROS</span><div><div className="num">10</div><h3>Top 10 Global Rank</h3><p>Top ten finish at ISDC’26 (SPROS).</p></div></article>
 </div><a className="page-cta" href="#/contact">Collaborate with us ↗</a>
  </section>
 )}
    </section>
  );
}
