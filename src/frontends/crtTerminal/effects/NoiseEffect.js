// CRT Noise Effect
// Creates random noise intensity variation

import { TIMING } from '../constants.js';

/**
 * Create a noise intensity variation effect
 * @param {HTMLElement} noiseEl - The noise overlay element
 * @returns {{ start: () => void, stop: () => void, destroy: () => void }}
 */
export function createNoiseEffect(noiseEl) {
  let intervalId = null;
  
  function start() {
    if (!noiseEl) return;
    
    intervalId = setInterval(() => {
      if (noiseEl) {
        const intensity = 0.02 + Math.random() * 0.04;
        noiseEl.style.opacity = intensity;
      }
    }, TIMING.noiseUpdateInterval);
  }
  
  function stop() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }
  
  function destroy() {
    stop();
  }
  
  return { start, stop, destroy };
}
