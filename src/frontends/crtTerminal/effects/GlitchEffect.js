// CRT Glitch Effects
// Heavy glitch trigger, number scramble, and typewriter effects

import { TIMING, ORB_COLORS, ORB_ICONS } from '../constants.js';
import { getOrbDescription } from '../utils.js';
import { OrbType } from '../../../gameStateManager.js';

/**
 * Trigger a heavy glitch effect on an element
 * @param {HTMLElement} element - Element to apply glitch to
 */
export function triggerGlitch(element) {
  if (!element) return;
  element.classList.add('heavy-glitch');
  setTimeout(() => {
    element.classList.remove('heavy-glitch');
  }, TIMING.glitchDuration);
}

/**
 * Trigger a heavy glitch effect after a delay (for bomb orb - waits for orb reveal to complete)
 * @param {HTMLElement} element - Element to apply glitch to
 * @param {number} delay - Optional delay before starting (defaults to after orb reveal)
 */
export function triggerBombGlitch(element, delay = 0) {
  if (!element) return;
  setTimeout(() => {
    element.classList.add('heavy-glitch-long');
    setTimeout(() => {
      element.classList.remove('heavy-glitch-long');
    }, TIMING.bombGlitchDuration);
  }, delay);
}

/**
 * Orchestrate the phased orb reveal animation
 * Phase 1: Hidden orb appears (black with white ring) - already rendered
 * Phase 2: Glitch effect on the orb (0.5s)
 * Phase 3: Reveal actual orb (color + icon transition)
 * Phase 4: If bomb, trigger screen shake with color distortion
 * 
 * @param {HTMLElement} container - Container element with the orb
 * @param {Object} orb - The orb object being revealed
 * @param {Function} onRevealComplete - Callback when reveal animation completes
 */
export function triggerOrbReveal(container, orb, onRevealComplete) {
  if (!container || !orb) return;
  
  const orbDisplayArea = container.querySelector('.crt-orb-display-area[data-orb-type]');
  const orbCircular = container.querySelector('.crt-orb-circular');
  const orbIcon = container.querySelector('.crt-orb-icon');
  const orbValue = container.querySelector('.crt-orb-value');
  
  if (!orbCircular) return;
  
  const color = ORB_COLORS[orb.type];
  const icon = ORB_ICONS[orb.type] || '';
  const desc = getOrbDescription(orb);
  
  // Phase 2: Start glitch effect on orb (after brief pause for hidden orb to settle)
  setTimeout(() => {
    orbCircular.classList.remove('crt-orb-hidden-reveal');
    orbCircular.classList.add('crt-orb-glitching');
    
    // Phase 3: After glitch, reveal the actual orb
    setTimeout(() => {
      orbCircular.classList.remove('crt-orb-glitching');
      orbCircular.classList.remove('crt-orb-hidden');
      
      // Update colors
      orbCircular.style.setProperty('--orb-color', color);
      
      // Add reveal animation
      orbCircular.classList.add('crt-orb-revealing');
      
      // Reveal icon
      if (orbIcon) {
        orbIcon.innerHTML = icon;
        orbIcon.classList.add('crt-orb-icon-revealing');
      }
      
      // Reveal value text
      if (orbValue) {
        orbValue.textContent = desc;
        orbValue.style.color = color;
        orbValue.classList.remove('crt-orb-value-hidden');
        orbValue.classList.add('crt-orb-value-revealing');
      }
      
      // Phase 4: If bomb, trigger screen shake after color reveal starts
      if (orb.type === OrbType.BOMB) {
        triggerBombGlitch(container, TIMING.orbColorRevealDuration / 2);
      }
      
      // Cleanup and callback after reveal completes
      setTimeout(() => {
        orbCircular.classList.remove('crt-orb-revealing');
        if (orbIcon) orbIcon.classList.remove('crt-orb-icon-revealing');
        if (orbValue) orbValue.classList.remove('crt-orb-value-revealing');
        
        if (onRevealComplete) onRevealComplete();
      }, TIMING.orbColorRevealDuration);
      
    }, TIMING.orbGlitchDuration);
    
  }, TIMING.orbHiddenPause);
}

/**
 * Scramble a number display with random characters before settling
 * @param {HTMLElement} element - Element containing the number
 * @param {number|string} finalValue - The final value to display
 * @param {number} duration - Duration of scramble effect in ms
 */
export function scrambleNumber(element, finalValue, duration = TIMING.scrambleDuration) {
  if (!element) return;
  const startTime = Date.now();
  const chars = '0123456789!@#$%';
  
  const interval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    if (progress >= 1) {
      clearInterval(interval);
      element.textContent = finalValue;
      return;
    }
    
    // Generate scrambled text
    let scrambled = '';
    const finalStr = String(finalValue);
    for (let i = 0; i < finalStr.length; i++) {
      if (Math.random() > progress) {
        scrambled += chars[Math.floor(Math.random() * chars.length)];
      } else {
        scrambled += finalStr[i];
      }
    }
    element.textContent = scrambled;
  }, 30);
}

/**
 * Type out text character by character
 * @param {HTMLElement} element - Element to type into
 * @param {string} text - Text to type
 * @param {number} speed - Delay between characters in ms
 * @returns {Promise<void>}
 */
export function typeLine(element, text, speed = 15) {
  return new Promise(resolve => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        element.textContent += text[i];
        i++;
      } else {
        clearInterval(interval);
        resolve();
      }
    }, speed);
  });
}
