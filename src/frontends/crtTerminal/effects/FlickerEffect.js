// CRT Flicker Effect
// Creates random flicker effect using GSAP timeline

import gsap from 'gsap';

/**
 * Create a flicker effect for the CRT screen
 * @param {HTMLElement} flickerEl - The flicker overlay element
 * @returns {{ start: () => void, stop: () => void, destroy: () => void }}
 */
export function createFlickerEffect(flickerEl) {
  let timeline = null;
  
  function start() {
    if (!flickerEl) return;
    
    timeline = gsap.timeline({ repeat: -1 });
    timeline.to(flickerEl, {
      opacity: 0.06,
      duration: 0.03,
      ease: 'steps(1)',
    });
    timeline.to(flickerEl, {
      opacity: 0.02,
      duration: 0.08,
      ease: 'steps(1)',
    });
    timeline.to(flickerEl, {
      opacity: 0,
      duration: 1.5 + Math.random() * 2,
      ease: 'none',
    });
    timeline.to(flickerEl, {
      opacity: 0.1,
      duration: 0.02,
      ease: 'steps(1)',
    });
    timeline.to(flickerEl, {
      opacity: 0,
      duration: 0.3 + Math.random(),
      ease: 'none',
    });
  }
  
  function stop() {
    if (timeline) {
      timeline.pause();
    }
  }
  
  function destroy() {
    if (timeline) {
      timeline.kill();
      timeline = null;
    }
  }
  
  return { start, stop, destroy };
}
