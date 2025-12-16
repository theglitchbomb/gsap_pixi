// Game Over Screen
// Final stats and restart option

import { COLORS, SPACE } from '../constants.js';
import { scrambleNumber, triggerGlitch } from '../effects/index.js';

/**
 * Render the game over screen
 * @param {Object} snapshot - Game state snapshot
 * @returns {{ html: string, attachListeners: (container, callbacks) => void, updateChrome: () => { headerRight: string, footer: string } }}
 */
export function renderGameOverScreen(snapshot) {
  const { game, finalScore } = snapshot;
  const finalRocks = finalScore?.finalMoonRocks || game.moonRocks;
  
  const html = `
    <div class="crt-game-over">
      <div class="crt-game-over-title glitch-text" data-text="SYSTEM_TERMINATED">SYSTEM_TERMINATED</div>
      
      <div style="margin-bottom: ${SPACE.md};">
        <span class="crt-label">> FINAL_MOON_ROCKS</span>
        <div class="crt-final-score" id="final-score">${finalRocks}</div>
      </div>
      
      <div class="crt-final-stats">
        <div class="crt-final-stat-row">
          <span class="crt-final-stat-label">ROUNDS_COMPLETED</span>
          <span class="crt-final-stat-value">${finalScore?.roundsCompleted || 0} / 5</span>
        </div>
        <div class="crt-final-stat-row">
          <span class="crt-final-stat-label">BEST_ROUND_NET</span>
          <span class="crt-final-stat-value">${finalScore?.bestRoundNet || 0}</span>
        </div>
        <div class="crt-final-stat-row">
          <span class="crt-final-stat-label">BEST_LEVEL_SCORE</span>
          <span class="crt-final-stat-value">${finalScore?.bestLevelPoints || 0}</span>
        </div>
      </div>
      
      <div class="crt-actions">
        <button class="crt-btn crt-btn-primary" id="btn-newgame">
          REBOOT_SYSTEM
        </button>
      </div>
    </div>
  `;
  
  function attachListeners(container, { onNewGame, onGlitch, getScreenElement }) {
    // Scramble final score
    scrambleNumber(container.querySelector('#final-score'), finalRocks, 800);
    
    const newGameBtn = container.querySelector('#btn-newgame');
    newGameBtn?.addEventListener('click', () => {
      const screenEl = getScreenElement();
      if (screenEl) {
        onGlitch(screenEl);
      }
      onNewGame();
    });
    
    // Heavy glitch on game over
    onGlitch(container);
  }
  
  function updateChrome() {
    return {
      headerRight: 'OFFLINE',
      footer: '> REBOOT_TO_CONTINUE',
    };
  }
  
  return { html, attachListeners, updateChrome };
}
