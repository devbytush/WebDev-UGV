export default function Igvc() {
  return (
    <section id="igvc" className="site-page solo">
<a className="solo-back mono" href="#/">← Home</a><div className="page-head"><div className="mono">IGVC</div><h1>Intelligent Ground<br />Vehicle Competition.</h1><p>An annual competition in autonomous navigation, vehicle design and cybersecurity, hosted by Oakland University.</p></div>
 <section className="ugvc-intro" aria-labelledby="igvc-ashwini-title">
  <img src="/igvc-ashwini.png" alt="Ashwini, UGV-DTU’s autonomous ground vehicle for outdoor navigation" />
  <div className="ugvc-intro-copy">
   <h2 id="igvc-ashwini-title">Ashwini</h2>
   <p><strong>Ashwini</strong> is UGV-DTU’s autonomous ground vehicle for IGVC. It is designed to navigate outdoor courses over grass and varied terrain without human intervention.</p>
   <p>Its camera and LiDAR systems support lane detection and obstacle avoidance. The navigation stack uses Dynamic Window Approach (DWA), A* search and trajectory optimization to plan routes to course waypoints.</p>
  </div>
 </section>
 <div className="page-grid">
 <article className="achievement"><span className="tag">IGVC · 2023 · USA</span><div><div className="num">03</div><h3>Cyber Challenge</h3><p>Third place at IGVC 2023, Oakland University.</p></div></article>
 <article className="achievement"><span className="tag">IGVC · 2023 · USA</span><div><div className="num">03</div><h3>Group A Design</h3><p>Third place in the Group A Design Competition.</p></div></article>
 <article className="achievement"><span className="tag">IGVC · 2025 · AutoNav</span><div><div className="num">15</div><h3>Top 15 Global Rank</h3><p>Autonav Challenge with ASHWINI, a three-wheeled differential-drive vehicle on ROS Noetic.</p></div></article>
 </div><a className="page-cta" href="#/fleet">See our vehicles ↗</a>
    </section>
  );
}
