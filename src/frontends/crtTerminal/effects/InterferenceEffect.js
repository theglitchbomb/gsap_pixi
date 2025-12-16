// CRT Interference Effect
// Creates random horizontal interference lines using GSAP

import gsap from 'gsap';
import { TIMING } from '../constants.js';

/**
 * Create an interference line effect for the CRT screen
 * @param {HTMLElement} interferenceEl - The interference line element
 * @returns {{ start: () => void, stop: () => void, destroy: () => void }}
 */
export function createInterferenceEffect(interferenceEl) {
  let timeoutIds = [];
  let isRunning = false;
  
  function triggerInterference() {
    if (!isRunning || !interferenceEl) return;
    
    const delay = TIMING.interferenceMinDelay + Math.random() * (TIMING.interferenceMaxDelay - TIMING.interferenceMinDelay);
    
    const timeoutId = setTimeout(() => {
      if (!isRunning || !interferenceEl) return;
      
      const startY = Math.random() * 100;
      gsap.fromTo(interferenceEl,
        { top: `${startY}%`, opacity: 0 },
        { 
          top: `${startY + 20}%`,
          opacity: 0.6,
          duration: 0.15,
          ease: 'power2.out',
          onComplete: () => {
            gsap.to(interferenceEl, { opacity: 0, duration: 0.1 });
          }
        }
      );
      
      triggerInterference();
    }, delay);
    
    timeoutIds.push(timeoutId);
  }
  
  function start() {
    if (!interferenceEl) return;
    isRunning = true;
    triggerInterference();
  }
  
  function stop() {
    isRunning = false;
  }
  
  function destroy() {
    isRunning = false;
    timeoutIds.forEach(clearTimeout);
    timeoutIds = [];
  }
  
  return { start, stop, destroy };
}
