// CRT Glitch Effects
// Heavy glitch trigger, number scramble, and typewriter effects

import { TIMING } from '../constants.js';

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
 */
export function triggerBombGlitch(element) {
  if (!element) return;
  // Wait for orb reveal animation to complete before triggering screen shake
  setTimeout(() => {
    element.classList.add('heavy-glitch-long');
    setTimeout(() => {
      element.classList.remove('heavy-glitch-long');
    }, TIMING.bombGlitchDuration);
  }, TIMING.orbRevealDuration);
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
