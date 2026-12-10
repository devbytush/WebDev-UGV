import { useState } from 'react';

const SYSTEMS = {
  mechanical: {
    label: 'Mechanical',
    title: 'Mechanical Systems',
    summary: "Avni's mechanical chassis is built for stability and terrain traversal.",
    features: [
      {
        title: 'Terrain-Optimized Wheel Design',
        description: 'Custom-engineered beadlock wheels are designed for soft dirt, loose gravel, and steep grades. The assembly secures tire beads mechanically to prevent slippage at low inflation.',
        points: [
          'Double beadlock rim profile machined from aircraft-grade aluminum.',
          'Deep-lug, high-traction rubber tread optimized for loose soil and mud.',
          'Custom splined steel hub couplers connect directly to heavy-duty gearbox shafts.',
        ],
      },
      {
        title: 'Passive Rocker Suspension',
        description: 'A high-mobility linkage inspired by space rover kinematics adjusts to terrain changes, maintains payload level, and keeps all wheels in contact with the ground.',
        points: [
          'Differential linkage arm balances chassis pitch while climbing.',
          'Independent rocker pivot joints use heavy-duty maintenance-free bearings.',
          'Reduces force variations on the wheels to optimize traction.',
        ],
      },
    ],
  },
  electronics: {
    label: 'Electronics',
    title: 'Electrical & Hardware Stack',
    summary: 'A reliable, high-bandwidth communication and computation network.',
    features: [
      {
        title: 'Integrated Power & Logic Control Board',
        description: 'Designed in-house to provide clean logic power rails and high-current locomotion rails, with electrical protection and isolated signal lanes to reduce motor-feedback noise.',
        points: [
          'Quad-channel regulated rails: 19V compute, 12V sensors, 5V microcontroller, and 24V locomotion.',
          'Optoisolated digital signal lanes help prevent sensor interference.',
          'Onboard CAN transceiver bus and RTK-GPS integration points.',
        ],
        link: {
          label: 'View PCBWay article',
          href: 'https://www.pcbway.com/project/sponsor/Power_Distribution_and_Logic_Control_Board_a1d3eec6.html',
        },
      },
      {
        title: 'Sensor & Communication Suite',
        description: 'An integrated sensor array and communications modules support real-time data acquisition and remote telemetry.',
        points: [
          'High-bandwidth Ethernet backbone with redundant CAN bus architecture.',
          'GPS/RTK module with dual-frequency GNSS receiver for centimeter-level accuracy.',
          'Wireless telemetry link with a 5 km range and low-latency video transmission.',
        ],
      },
    ],
  },
  autonomy: {
    label: 'Autonomy',
    title: 'Autonomy & Perception',
    summary: 'Robust perception, path planning, and real-time obstacle avoidance.',
    features: [
      {
        title: 'Real-Time Obstacle Avoidance',
        description: "Fuses high-density 3D LiDAR point clouds and stereo-camera depth frames to detect, classify, and track static and dynamic obstacles in the vehicle's path.",
        points: [
          '3D voxel grid filtering simplifies the environment.',
          'Parallelized trajectory roll-outs adapt local paths in real time.',
          'Dynamic deceleration zones account for physical braking limits.',
        ],
      },
      {
        title: 'Autonomous Waypoint Navigation',
        description: 'Combines IMU measurements, wheel odometry, and RTK-GPS base-station feedback using an Extended Kalman Filter to target global coordinates with centimeter-level precision.',
        points: [
          'State estimation designed for GPS-degraded environments.',
          'Pre-planned global route generation supports multi-waypoint files.',
          'High-precision magnetic sensors stabilize heading.',
        ],
      },
      {
        title: 'Vision-Guided Autonomous Turret',
        description: 'An active vision payload sweeps, detects, targets, and tracks field markers using high-speed servo actuators and custom AI detection pipelines.',
        points: [
          'Onboard TensorRT optimizations support real-time target classification.',
          'Closed-loop PID servo tracking minimizes orientation offset.',
          'Camera focal calculations and depth sensors provide dynamic ranging.',
        ],
      },
      {
        title: 'Adaptive Lane Guidance with Dynamic Short Goals',
        description: 'Perceives boundary structures and lane lines, then creates transient short-term goal waypoints within lane bounds to maintain centering and speed.',
        points: [
          'Color segmentation and inverse perspective mapping extract lane lines.',
          'Dynamic goals adapt to lane curvature and obstacles.',
          'Designed to prevent path oscillations on curves and uneven surfaces.',
        ],
      },
    ],
  },
};

const SYSTEM_KEYS = Object.keys(SYSTEMS);

export default function Ugvc() {
  const [activeSystem, setActiveSystem] = useState('mechanical');
  const system = SYSTEMS[activeSystem];

  return (
    <section id="ugvc" className="site-page solo">
      <a className="solo-back mono" href="#/">← Home</a>
      <div className="page-head">
        <div className="mono">UGVC</div>
        <h1>Unmanned Ground<br />Vehicle Challenge.</h1>
        <p>UGV-DTU at the Unmanned Ground Vehicle Challenge, held as part of ICMTC in Cairo.</p>
      </div>

      <section className="ugvc-event" aria-labelledby="ugvc-event-title">
        <div className="ugvc-event-copy">
          <div className="mono">COMPETITION · ICMTC 2026</div>
          <h2 id="ugvc-event-title">Autonomy built for the field.</h2>
          <p>
            The Unmanned Ground Vehicle Challenge (UGVC) is part of the 8th
            International Competition of the Military Technical College (ICMTC),
            hosted by the Military Technical College in Cairo, Egypt. The 2026
            competition dates were 11–16 July, with university teams from around
            the world.
          </p>
          <p>
            Vehicles take on outdoor autonomous tasks including GPS waypoint
            navigation, real-time obstacle avoidance, lane following, and an
            endurance run, all without human intervention. Teams are also
            evaluated in a technical design review covering hardware design,
            software architecture, and safety systems.
          </p>
          <p>
            For the 2026 event, UGV-DTU described it as its second ICMTC
            participation. Team Captain <strong>Vedant Singh</strong> led the
            team, with flagship rover <strong>Avni</strong> representing UGV-DTU
            in real-world outdoor competition conditions.
          </p>
        </div>
        <div className="ugvc-event-facts" aria-label="Competition details">
          <div className="ugvc-fact">
            <span className="mono">DATES</span>
            <strong>11–16 July 2026</strong>
          </div>
          <div className="ugvc-fact">
            <span className="mono">LOCATION</span>
            <strong>Cairo, Egypt</strong>
          </div>
          <div className="ugvc-fact">
            <span className="mono">EVENT</span>
            <strong>8th ICMTC</strong>
          </div>
          <div className="ugvc-fact">
            <span className="mono">TEAM CAPTAIN</span>
            <strong>Vedant Singh</strong>
          </div>
        </div>
      </section>

      <section className="ugvc-intro" aria-labelledby="ugvc-avni-title">
        <img src="/ugvc-avni.png" alt="AVNI, UGV-DTU’s autonomous four-wheeled rover" />
        <div className="ugvc-intro-copy">
          <div className="mono">INTRODUCING THE ROVER</div>
          <h2 id="ugvc-avni-title">AVNI</h2>
          <p>
            <strong>Avni</strong> is UGV-DTU’s flagship rover engineered for the
            UGVC challenge. Built from the ground up, it combines a rugged
            all-terrain layout with an integrated sensing and computing payload.
          </p>
          <p>
            High-precision sensor rigs, custom suspension kinematics, and a
            decentralized ROS 2-based autonomy architecture support complex
            search, rescue, and mapping tasks fully autonomously.
          </p>
        </div>
      </section>

      <section className="ugvc-systems" aria-labelledby="ugvc-systems-title">
        <div className="ugvc-section-head">
          <div>
            <div className="mono">AVNI · SYSTEMS OVERVIEW</div>
            <h2 id="ugvc-systems-title">Built as a complete system.</h2>
            <p>Explore the rover’s mechanical, electrical, and autonomous capabilities.</p>
          </div>
          <div className="ach-filter ugvc-tabs" role="group" aria-label="Avni system details">
            {SYSTEM_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={activeSystem === key ? 'on' : ''}
                aria-pressed={activeSystem === key}
                onClick={() => setActiveSystem(key)}
              >
                {SYSTEMS[key].label}
              </button>
            ))}
          </div>
        </div>
        <div className="ugvc-system-panel" key={activeSystem}>
          <div className="ugvc-system-intro">
            <h3>{system.title}</h3>
            <p>{system.summary}</p>
          </div>
          <div className="ugvc-feature-grid">
            {system.features.map((feature) => (
              <article className="ugvc-feature-card" key={feature.title}>
                <h4>{feature.title}</h4>
                <p>{feature.description}</p>
                <ul>
                  {feature.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
                {feature.link && (
                  <a href={feature.link.href} target="_blank" rel="noreferrer">
                    {feature.link.label} ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ugvc-results" aria-labelledby="ugvc-results-title">
        <div className="ugvc-section-head">
          <div>
            <div className="mono">UGV-DTU · ICMTC</div>
            <h2 id="ugvc-results-title">Competition highlights.</h2>
          </div>
        </div>
        <div className="page-grid">
          <article className="achievement">
            <span className="tag">ICMTC · 2024 · Cairo</span>
            <div><div className="num">04</div><h3>Overall position</h3><p>Fourth place overall at the International Conference and Competition of ICMTC.</p></div>
          </article>
          <article className="achievement">
            <span className="tag">ICMTC · 2024 · Cairo</span>
            <div><div className="num">★</div><h3>Best Presentation</h3><p>Recognised for the team’s technical presentation.</p></div>
          </article>
          <article className="achievement">
            <span className="tag">ICMTC · 2024 · Cairo</span>
            <div><div className="num">★</div><h3>Best Design</h3><p>Recognised for the vehicle design.</p></div>
          </article>
          <article className="achievement">
            <span className="tag">UGVC · 2026 · Cairo</span>
            <div><div className="num">10</div><h3>UGVC placement</h3><p>Tenth position with AVNI at the 2026 UGVC competition.</p></div>
          </article>
        </div>
      </section>
      <a className="page-cta" href="#/contact">Collaborate with us ↗</a>
    </section>
  );
}
