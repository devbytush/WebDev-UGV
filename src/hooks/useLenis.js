import { useEffect } from 'react';
import Lenis from 'lenis';
import Snap from 'lenis/snap';
import { glideState, setLenisInstance } from '../lib/motion';

const MAGNETIC_IDS = new Set(['home', 'about', 'show', 'fleet', 'council', 'teams']);

function snapBetween(y, start, end, dir, enterRatio = 0.22, returnRatio = 0.22) {
  const gap = Math.max(1, end - start);
  if (dir > 0) return y > start + gap * enterRatio ? end : start;
  if (dir < 0) return y < end - gap * returnRatio ? start : end;
  return y - start < end - y ? start : end;
}

function getMagneticTarget(lenis, y, dir) {
  const vh = window.innerHeight;
  const homeEl = document.getElementById('home');
  const aboutEl = document.getElementById('about');
  const showEl = document.getElementById('show');
  const fleetEl = document.getElementById('fleet');
  const councilEl = document.getElementById('council');
  const teamsEl = document.getElementById('teams');
  const achEl = document.getElementById('achievements');
  if (!homeEl || !aboutEl || !showEl || !fleetEl || !councilEl || !teamsEl) return null;

  const docTop = (el) => Math.round(el.getBoundingClientRect().top + lenis.scroll);
  const homeTop = 0;
  const aboutTop = docTop(aboutEl);
  const showTop = docTop(showEl);
  const showEnd = Math.round(showTop + showEl.offsetHeight - vh);
  const fleetTop = docTop(fleetEl);
  const councilTop = docTop(councilEl);
  const councilEnd = Math.max(councilTop, Math.round(councilTop + councilEl.offsetHeight - vh));
  const teamsTop = docTop(teamsEl);
  const teamsEnd = Math.max(teamsTop, Math.round(teamsTop + teamsEl.offsetHeight - vh));
  const nextTop = achEl ? docTop(achEl) : teamsTop + teamsEl.offsetHeight;

  if (y <= aboutTop) return snapBetween(y, homeTop, aboutTop, dir, 0.15, 0.15);
  if (y < showTop) return snapBetween(y, aboutTop, showTop, dir, 0.22, 0.15);

  // Keep Projects (#show) 3-model scroll runway free between start and end
  if (y <= showEnd) {
    if (y - showTop <= 32) return showTop;
    if (showEnd - y <= 40) return showEnd;
    return null;
  }

  if (y < fleetTop) return snapBetween(y, showEnd, fleetTop, dir, 0.22, 0.22);
  if (y < councilTop) return snapBetween(y, fleetTop, councilTop, dir, 0.22, 0.22);

  if (y <= councilEnd) {
    if (y - councilTop <= 32) return councilTop;
    if (councilEnd - y <= 40) return councilEnd;
    return null;
  }

  if (y < teamsTop) return snapBetween(y, councilEnd, teamsTop, dir, 0.22, 0.22);

  if (y <= teamsEnd) {
    if (y - teamsTop <= 32) return teamsTop;
    if (teamsEnd - y <= 40) return teamsEnd;
    return null;
  }

  const nextGap = Math.max(1, nextTop - teamsEnd);
  if (y < nextTop - vh * 0.1) {
    if (dir > 0 && y <= teamsEnd + nextGap * 0.22) return teamsEnd;
    if (dir < 0 && y <= teamsEnd + nextGap * 0.5) return teamsEnd;
    if (dir === 0 && y <= teamsEnd + nextGap * 0.3) return teamsEnd;
  }
  return null;
}

export default function useLenis() {
  useEffect(() => {
    const smoothEase = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
    const lenis = new Lenis({
      autoRaf: true,
      anchors: false,
      lerp: 0.08,
      wheelMultiplier: 0.95,
      respectReducedMotion: true,
    });
    setLenisInstance(lenis);

    const snap = new Snap(lenis, {
      type: 'proximity',
      distanceThreshold: '10%',
      debounce: 280,
      duration: 0.85,
      easing: smoothEase,
    });
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateReducedMotion = (event) => {
      if (event.matches) snap.stop();
      else snap.start();
    };
    if (reducedMotion.matches) snap.stop();
    reducedMotion.addEventListener('change', updateReducedMotion);

    let removeSnapElements = () => {};
    const updateSnapElements = () => {
      removeSnapElements();
      const standalonePage = document.body.classList.contains('pg');
      const desktopMagnetic = !standalonePage && window.innerWidth > 900;
      const elements = [...document.querySelectorAll('main > .hero, main > .sec, main > .site-page, main > .project-section')]
        .filter((element) => element.getBoundingClientRect().height > 0)
        .filter((element) => standalonePage
          ? element.classList.contains('solo') && element.classList.contains('active')
          : !element.classList.contains('solo'))
        .filter((element) => !(desktopMagnetic && MAGNETIC_IDS.has(element.id)));
      const removeElements = elements.map((element) => snap.addElement(element, {
        align: element.classList.contains('project-section') ? ['start', 'end'] : 'start',
      }));
      removeSnapElements = () => removeElements.forEach((remove) => remove());
    };
    let routeTimer;
    const updateRouteSnapElements = () => {
      clearTimeout(routeTimer);
      routeTimer = setTimeout(updateSnapElements, 0);
    };
    updateSnapElements();
    window.addEventListener('hashchange', updateRouteSnapElements);
    window.addEventListener('resize', updateRouteSnapElements);

    let magneticTimer;
    let lastDir = 0;
    const scheduleSnap = (delay) => {
      clearTimeout(magneticTimer);
      magneticTimer = setTimeout(() => {
        if (reducedMotion.matches || glideState.on) return;
        const currentY = lenis.targetScroll ?? lenis.scroll;
        // Wait for fast wheel/trackpad coasting to calm down before gliding to a section
        if (Math.abs(currentY - lenis.scroll) > 12) {
          scheduleSnap(100);
          return;
        }
        const target = getMagneticTarget(lenis, currentY, lastDir);
        if (target !== null && Math.abs(target - lenis.scroll) > 2) {
          const dist = Math.abs(target - lenis.scroll);
          const duration = Math.min(1.0, Math.max(0.6, 0.52 + dist * 0.0012));
          lenis.scrollTo(target, {
            duration,
            easing: smoothEase,
            userData: { initiator: 'snap' },
          });
        }
      }, delay);
    };
    const onVirtualScroll = (event) => {
      if (reducedMotion.matches || glideState.on) return;
      if (event.event?.type === 'touchmove') return;
      if (window.innerWidth <= 900) return;
      if (['pg', 't', 'b'].some((cls) => document.body.classList.contains(cls))) return;
      if (event.deltaY) lastDir = Math.sign(event.deltaY);
      scheduleSnap(280);
    };
    lenis.on('virtual-scroll', onVirtualScroll);

    return () => {
      clearTimeout(magneticTimer);
      clearTimeout(routeTimer);
      lenis.off('virtual-scroll', onVirtualScroll);
      window.removeEventListener('hashchange', updateRouteSnapElements);
      window.removeEventListener('resize', updateRouteSnapElements);
      reducedMotion.removeEventListener('change', updateReducedMotion);
      removeSnapElements();
      snap.destroy();
      setLenisInstance(null);
      lenis.destroy();
    };
  }, []);
}
