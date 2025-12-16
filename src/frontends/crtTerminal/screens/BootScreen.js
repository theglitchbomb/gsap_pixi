// Boot Screen
// Terminal boot sequence with typewriter effect

import { BOOT_LINES, TIMING } from '../constants.js';
import { typeLine, triggerGlitch } from '../effects/index.js';

// Complete boot text (precomputed)
const FULL_BOOT_TEXT = BOOT_LINES.join('\n') + '\n\n> TOUCH TO START_';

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
    
    let skipped = false;
    const crtContainer = container.closest('.crt-container');
    
    // Function to show final state
    const showFinalText = () => {
      bootText.textContent = FULL_BOOT_TEXT;
      if (skipHint) {
        skipHint.textContent = '[ TAP TO BEGIN ]';
      }
    };
    
    // Set up skip handler
    const skipAnimation = () => {
      if (skipped) return;
      skipped = true;
      showFinalText();
      onGlitch(container.closest('.crt-screen'));
    };
    
    crtContainer.addEventListener('click', skipAnimation, { once: true });
    
    try {
      // Run typing animation unless skipped
      for (let i = 0; i < BOOT_LINES.length && !skipped; i++) {
        if (signal.aborted) return;
        
        await typeLine(bootText, BOOT_LINES[i], TIMING.bootCharSpeed);
        if (signal.aborted || skipped) break;
        bootText.textContent += '\n';
        
        if (Math.random() > 0.7) {
          onGlitch(container);
        }
        
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(resolve, TIMING.bootLineDelay);
          signal.addEventListener('abort', () => {
            clearTimeout(timeout);
            reject(new Error('aborted'));
          }, { once: true });
        });
      }
      
      if (signal.aborted) return;
      
      // Type final line unless skipped
      if (!skipped) {
        onGlitch(container.closest('.crt-screen'));
        
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(resolve, 400);
          signal.addEventListener('abort', () => {
            clearTimeout(timeout);
            reject(new Error('aborted'));
          }, { once: true });
        });
        
        if (signal.aborted) return;
        
        bootText.textContent += '\n';
        await typeLine(bootText, '> TOUCH TO START_', TIMING.bootCharSpeed);
        
        if (signal.aborted) return;
        
        if (skipHint) {
          skipHint.textContent = '[ TAP TO BEGIN ]';
        }
      }
      
      // Ensure final text is correct (in case animation had any issues)
      showFinalText();
      
      // Remove skip handler
      crtContainer.removeEventListener('click', skipAnimation);
      
      // Wait for tap to continue
      await new Promise((resolve, reject) => {
        const handleTap = () => {
          onGlitch(container.closest('.crt-screen'));
          resolve();
        };
        
        crtContainer.addEventListener('click', handleTap, { once: true });
        
        signal.addEventListener('abort', () => {
          crtContainer.removeEventListener('click', handleTap);
          reject(new Error('aborted'));
        }, { once: true });
      });
      
      onComplete();
    } catch (e) {
      crtContainer.removeEventListener('click', skipAnimation);
    }
  }
  
  return { html, runSequence };
}
