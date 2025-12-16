// Boot Screen
// Terminal boot sequence with typewriter effect

import { BOOT_LINES, TIMING } from '../constants.js';
import { typeLine, triggerGlitch } from '../effects/index.js';

/**
 * Render the boot screen
 * @returns {{ html: string, runSequence: (container, callbacks) => Promise<void> }}
 */
export function renderBootScreen() {
  const html = `
    <div class="crt-boot-text"></div>
    <div class="crt-skip-hint" style="position: absolute; bottom: 20px; left: 0; right: 0; text-align: center;">
      [ TAP ANYWHERE TO SKIP ]
    </div>
  `;
  
  /**
   * Run the boot sequence animation
   * @param {HTMLElement} container - Container element
   * @param {Object} callbacks - Callback functions
   * @param {AbortSignal} callbacks.signal - Abort signal for cancellation
   * @param {Function} callbacks.onGlitch - Trigger glitch effect
   * @param {Function} callbacks.onComplete - Called when sequence completes
   */
  async function runSequence(container, { signal, onGlitch, onComplete }) {
    const bootText = container.querySelector('.crt-boot-text');
    const skipHint = container.querySelector('.crt-skip-hint');
    if (!bootText) return;
    
    try {
      for (let i = 0; i < BOOT_LINES.length; i++) {
        if (signal.aborted) return;
        
        // Type out the line
        await typeLine(bootText, BOOT_LINES[i], TIMING.bootCharSpeed);
        if (signal.aborted) return;
        bootText.textContent += '\n';
        
        // Random glitch during boot
        if (Math.random() > 0.7) {
          onGlitch(container);
        }
        
        // Delay between lines
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(resolve, TIMING.bootLineDelay);
          signal.addEventListener('abort', () => {
            clearTimeout(timeout);
            reject(new Error('aborted'));
          }, { once: true });
        });
      }
      
      if (signal.aborted) return;
      
      // Final dramatic glitch
      onGlitch(container.closest('.crt-screen'));
      
      // Add "touch to start" prompt
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(resolve, 400);
        signal.addEventListener('abort', () => {
          clearTimeout(timeout);
          reject(new Error('aborted'));
        }, { once: true });
      });
      
      if (signal.aborted) return;
      
      // Type the touch to start line
      bootText.textContent += '\n';
      await typeLine(bootText, '> TOUCH TO START_', TIMING.bootCharSpeed);
      
      if (signal.aborted) return;
      
      // Update hint text and wait for user tap
      if (skipHint) {
        skipHint.textContent = '[ TAP TO BEGIN ]';
      }
      
      // Wait for user to tap/click to continue
      await new Promise((resolve, reject) => {
        const handleTap = () => {
          onGlitch(container.closest('.crt-screen'));
          resolve();
        };
        
        container.closest('.crt-container').addEventListener('click', handleTap, { once: true });
        
        signal.addEventListener('abort', () => {
          container.closest('.crt-container').removeEventListener('click', handleTap);
          reject(new Error('aborted'));
        }, { once: true });
      });
      
      onComplete();
    } catch (e) {
      // Sequence was aborted, that's fine
    }
  }
  
  return { html, runSequence };
}
