// Round Start Screen
// Displays round info and start button

import { COLORS, SPACE } from '../constants.js';
import { scrambleNumber } from '../effects/index.js';

/**
 * Render the round start screen
 * @param {Object} snapshot - Game state snapshot
 * @returns {{ html: string, attachListeners: (container, callbacks) => void, updateChrome: () => { headerRight: string, footer: string } }}
 */
export function renderRoundStartScreen(snapshot) {
  const { game, actions } = snapshot;
  const nextRound = game.round + 1;
  
  const html = `
    <div class="crt-title crt-title-lg crt-text glitch-text" data-text="GLITCH_BOMB">GLITCH_BOMB</div>
    <div class="crt-subtitle">> QUANTUM ORB EXTRACTION PROTOCOL</div>
    
    <div class="crt-stats">
      <div class="crt-stat">
        <div class="crt-stat-label">MOON_ROCKS</div>
        <div class="crt-stat-value" style="color: ${COLORS.moonrock}; text-shadow: 0 0 12px ${COLORS.moonrock};" id="mr-value">${game.moonRocks}</div>
      </div>
      <div class="crt-stat">
        <div class="crt-stat-label">ROUND</div>
        <div class="crt-stat-value">${nextRound} / 5</div>
      </div>
    </div>
    
    <div class="crt-decision-info">
      <div class="crt-decision-row">
        <span class="crt-label">> ENTRY_COST</span>
        <span style="color: ${COLORS.moonrock}; text-shadow: 0 0 8px ${COLORS.moonrock};">10 MR</span>
      </div>
    </div>
    
    <div class="crt-actions">
      <button class="crt-btn crt-btn-primary" id="btn-start" ${!actions.startRound ? 'disabled' : ''}>
        INITIATE_ROUND
      </button>
    </div>
  `;
  
  function attachListeners(container, { onStartRound, onGlitch }) {
    // Scramble the moon rocks value
    scrambleNumber(container.querySelector('#mr-value'), game.moonRocks, 400);
    
    const startBtn = container.querySelector('#btn-start');
    startBtn?.addEventListener('click', () => {
      if (actions.startRound) {
        onGlitch(container);
        onStartRound();
      }
    });
  }
  
  function updateChrome() {
    return {
      headerRight: `${game.moonRocks} MR`,
      footer: actions.startRound ? '> TAP_TO_BEGIN' : '> ERROR: INSUFFICIENT_ROCKS',
    };
  }
  
  return { html, attachListeners, updateChrome };
}
