// Level Complete Screen
// Shows level results with cash out or continue options

import { COLORS, SPACE } from '../constants.js';
import { scrambleNumber, triggerGlitch } from '../effects/index.js';

/**
 * Render the level complete screen
 * @param {Object} snapshot - Game state snapshot
 * @returns {{ html: string, attachListeners: (container, callbacks) => void, updateChrome: () => { headerRight: string, footer: string } }}
 */
export function renderLevelCompleteScreen(snapshot) {
  const { game, level, actions } = snapshot;
  const points = level?.points || game.points || 0;
  const isMaxLevel = game.level >= 7;
  
  const html = `
    <div class="crt-level-complete-title glitch-text" data-text="${isMaxLevel ? 'ROUND_COMPLETE' : 'LEVEL_COMPLETE'}">
      ${isMaxLevel ? 'ROUND_COMPLETE' : 'LEVEL_COMPLETE'}
    </div>
    
    <div class="crt-level-points" id="points-display">${points}</div>
    <div class="crt-label" style="margin-bottom: ${SPACE.lg};">POINTS_EARNED</div>
    
    <div class="crt-stats">
      <div class="crt-stat">
        <div class="crt-stat-label">HP_REMAINING</div>
        <div class="crt-stat-value" style="color: ${COLORS.success}; text-shadow: 0 0 12px ${COLORS.success};">${level?.health || 0}</div>
      </div>
      <div class="crt-stat">
        <div class="crt-stat-label">MULTIPLIER</div>
        <div class="crt-stat-value" style="color: ${COLORS.warning}; text-shadow: 0 0 12px ${COLORS.warning};">${(level?.multiplier || 1).toFixed(1)}x</div>
      </div>
    </div>
    
    ${!isMaxLevel ? `
      <div class="crt-decision-info">
        <div class="crt-decision-row">
          <span class="crt-label">> CASH_OUT</span>
          <span style="color: ${COLORS.moonrock}; text-shadow: 0 0 8px ${COLORS.moonrock};">+${points} MR</span>
        </div>
        <div class="crt-decision-row">
          <span class="crt-label">> CONTINUE</span>
          <span style="color: ${COLORS.currency}; text-shadow: 0 0 8px ${COLORS.currency};">+${points} GC</span>
        </div>
        <div class="crt-decision-row">
          <span class="crt-label">> NEXT_LVL_COST</span>
          <span style="color: ${COLORS.moonrock}; text-shadow: 0 0 8px ${COLORS.moonrock};">${game.nextLevelCost} MR</span>
        </div>
      </div>
    ` : `
      <div class="crt-decision-info">
        <div class="crt-decision-row">
          <span class="crt-label">> TOTAL_EARNED</span>
          <span style="color: ${COLORS.moonrock}; text-shadow: 0 0 8px ${COLORS.moonrock};">+${points} MR</span>
        </div>
      </div>
    `}
    
    <div class="crt-actions">
      ${!isMaxLevel ? `
        <button class="crt-btn crt-btn-secondary" id="btn-continue" ${!actions.continueLevel ? 'disabled' : ''}>
          CONTINUE_L${game.level + 1}
        </button>
      ` : ''}
      <button class="crt-btn crt-btn-success" id="btn-cashout">
        ${isMaxLevel ? 'COLLECT_REWARDS' : 'CASH_OUT'}
      </button>
    </div>
  `;
  
  function attachListeners(container, { onContinue, onCashOut, onGlitch }) {
    // Scramble points display
    scrambleNumber(container.querySelector('#points-display'), points, 600);
    
    const continueBtn = container.querySelector('#btn-continue');
    const cashoutBtn = container.querySelector('#btn-cashout');
    
    continueBtn?.addEventListener('click', () => {
      if (actions.continueLevel) {
        onGlitch(container);
        onContinue();
      }
    });
    
    cashoutBtn?.addEventListener('click', () => {
      onGlitch(container);
      onCashOut();
    });
    
    // Victory glitch animation
    onGlitch(container);
  }
  
  function updateChrome() {
    const isMaxLevel = game.level >= 7;
    return {
      headerRight: `${game.moonRocks} MR`,
      footer: isMaxLevel ? '> MAX_LEVEL_REACHED' : '> SELECT_ACTION',
    };
  }
  
  return { html, attachListeners, updateChrome };
}
