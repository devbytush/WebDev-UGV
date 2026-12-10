import { useEffect } from 'react';
import Lenis from 'lenis';
import Snap from 'lenis/snap';
import { setLenisInstance } from '../lib/motion';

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
      const elements = [...document.querySelectorAll('main > .hero, main > .sec, main > .site-page, main > .project-section')]
        .filter((element) => element.getBoundingClientRect().height > 0)
        .filter((element) => standalonePage
          ? element.classList.contains('solo') && element.classList.contains('active')
          : !element.classList.contains('solo'));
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

    return () => {
      clearTimeout(routeTimer);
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
