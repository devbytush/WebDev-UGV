export default function About() {
  return (
    <section id="about" className="site-page about-section">
      <div className="about-copy about-overview">
        <div className="page-head">
          <h1>About us</h1>
        </div>
        <p>UGV-DTU is an undergraduate engineering team at Delhi Technological University. We design and build autonomous ground vehicles for Indian road conditions.</p>
        <p>Our vehicles are designed for mixed traffic, uneven roads and unpredictable obstacles. Students across mechanical engineering, electronics, computer vision and robotics software develop the chassis, sensing systems and navigation stack.</p>
        <p>Our platforms integrate LiDAR, stereo cameras, IMU and GPS/RTK. The ROS 2 navigation stack uses SLAM for mapping, Nav2 for path planning, EKF for sensor fusion, and computer-vision pipelines for lane and obstacle detection.</p>
      </div>
      <div className="page-grid">
        <article className="info-tile"><div className="num">01</div><h3>Autonomy</h3><p>Perception, localization, path planning and control for ground vehicles.</p></article>
        <article className="info-tile"><div className="num">02</div><h3>Robotics Systems</h3><p>Chassis, drivetrain, electronics and embedded-system integration.</p></article>
        <article className="info-tile"><div className="num">03</div><h3>Research</h3><p>SLAM, computer vision and autonomous navigation.</p></article>
      </div>
      <a className="page-cta" href="#/contact">Join or collaborate ↗</a>
    </section>
  );
}
