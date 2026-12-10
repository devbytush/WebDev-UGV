import { useEffect } from 'react';
import world from '../engines/world';
import brandIntro from '../engines/brandIntro';
import heroUgv from '../engines/heroUgv';
import heroStats from '../engines/heroStats';

export default function useLandingEngines() {
  useEffect(() => {
    world();
    brandIntro();
    heroUgv();
    heroStats();
  }, []);
}
