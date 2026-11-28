import { glide } from '../../lib/motion';

export default function Showcase() {
  function skipProjects(event) {
    event.preventDefault();
    const fleet = document.getElementById('fleet');
    if (!fleet) return;
    window.history.replaceState(window.history.state, '', '#/fleet');
    glide(fleet);
  }

  return (
    <>
<section id="show" className="project-section"><div className="stick"><canvas id="gl" aria-label="3D project model"></canvas>
<div className="rail" id="rail"><b></b><b></b><b></b></div>
<div className="panel" id="pn"><div className="mono" id="pk"></div><h2 id="pt" aria-live="polite">Project showcase</h2><p id="pd"></p><div className="specs" id="ps"></div><button className="btn model-access-trigger" id="modelAccessButton" type="button">Unlock detailed models</button><small className="mono model-access-status" id="modelAccessStatus" aria-live="polite" hidden></small></div>
<div className="lab mono"><span id="lab">1 / 3 projects · Ashwini CAD model</span></div>
<a className="btn show-skip" href="#/fleet" onClick={skipProjects}>Skip projects <span aria-hidden="true">↓</span></a></div></section>
    </>
  );
}
