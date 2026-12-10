import PageHead from "../common/PageHead";
import PageCta from "../common/PageCta";

const TILES = [
  ["01", "Autonomy", "Perception, localization, path planning and control for ground vehicles."],
  ["02", "Robotics Systems", "Chassis, drivetrain, electronics and embedded-system integration."],
  ["03", "Research", "SLAM, computer vision and autonomous navigation."],
];

export default function About() {
  return (
    <section id="about" className="site-page">
      <PageHead eyebrow="01 - About us" title={<>Built in India.<br />For Indian roads.</>}
        intro="An undergraduate team at Delhi Technological University building autonomous ground vehicles end to end." />
      <div className="about-copy">
        <p>UGV-DTU is an undergraduate engineering team at Delhi Technological University. We design and build autonomous ground vehicles for Indian road conditions.</p>
        <p>Our vehicles are designed for mixed traffic, uneven roads and unpredictable obstacles. Students across mechanical engineering, electronics, computer vision and robotics software develop the chassis, sensing systems and navigation stack.</p>
        <p>Our platforms integrate LiDAR, stereo cameras, IMU and GPS/RTK. The ROS 2 navigation stack uses SLAM for mapping, Nav2 for path planning, EKF for sensor fusion, and computer-vision pipelines for lane and obstacle detection.</p>
      </div>
      <div className="page-grid">
        {TILES.map(([n, h, p]) => (
          <article className="info-tile" key={n}><div className="num">{n}</div><h3>{h}</h3><p>{p}</p></article>
        ))}
      </div>
      <PageCta to="/contact">Join or collaborate ↗</PageCta>
    </section>
  );
}
