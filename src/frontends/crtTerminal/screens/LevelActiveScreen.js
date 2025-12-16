// Level Active Screen
// Main gameplay screen with pull button, orb display, and stats

import { OrbType } from '../../../gameStateManager.js';
import { COLORS } from '../constants.js';
import { renderCircularOrb, renderEmptyOrb } from '../components/CircularOrb.js';
import { renderSmallOrb, renderBagOrb } from '../components/SmallOrb.js';
import { scrambleNumber, triggerOrbReveal } from '../effects/index.js';

/**
 * Render the level active screen
 * @param {Object} snapshot - Game state snapshot
 * @returns {{ html: string, attachListeners: (container, callbacks) => void, updateChrome: () => { headerRight: string, footer: string } }}
 */
export function renderLevelActiveScreen(snapshot) {
  const { game, level, actions, lastDrawnOrb, drawnOrbsHistory } = snapshot;
  
  // Build recent orbs display (last 5) using small circular orbs
  const recentOrbs = (drawnOrbsHistory || []).slice(-5);
  const recentOrbsHtml = recentOrbs.length > 0 
    ? recentOrbs.map(orb => renderSmallOrb(orb)).join('')
    : `<span style="color: ${COLORS.textMuted};">EMPTY</span>`;
  
  // Build last drawn orb display using large circular orb
  // If there's a newly drawn orb, render it in hidden state first for reveal animation
  let lastOrbHtml = '';
  if (lastDrawnOrb) {
    // Render as hidden orb - the reveal animation will transition it
    lastOrbHtml = renderCircularOrb(lastDrawnOrb, { isNew: true, large: true, hidden: true });
  } else {
    lastOrbHtml = renderEmptyOrb('AWAITING DRAW', { large: true });
  }
  
  // Build bag contents display with small orbs
  const bagContents = level?.bagContents || {};
  const bagItemsHtml = Object.entries(bagContents)
    .filter(([_, count]) => count > 0)
    .map(([type, count]) => renderBagOrb(type, count))
    .join('');
  
  const html = `
    <!-- Top Row: Forfeit | Score/Goal | Multiplier -->
    <div class="crt-level-top">
      <button class="crt-top-btn" id="btn-cashout-early">
        ABORT
      </button>
      
      <div class="crt-score-panel">
        <div class="crt-score-main" id="score-display">${level?.points || 0}</div>
        <div class="crt-score-goal">TARGET: ${level?.milestone || 0}</div>
      </div>
      
      <div class="crt-mult-box">
        <div class="crt-mult-value">${(level?.multiplier || 1).toFixed(1)}x</div>
        <div class="crt-mult-label">MULT</div>
      </div>
    </div>
    
    <!-- Recent Orbs Row with circular orbs -->
    <div class="crt-recent-row">
      <span class="crt-recent-label">LOG:</span>
      <div class="crt-recent-orbs">
        ${recentOrbsHtml}
      </div>
    </div>
    
    <!-- Last Drawn Orb Display - Circular Orb -->
    ${lastOrbHtml}
    
    <!-- Central Pull Button Area -->
    <div class="crt-pull-area">
      <button class="crt-pull-btn" id="btn-draw" ${!actions.drawOrb ? 'disabled' : ''}>
        <span class="crt-pull-text">PULL</span>
        <span class="crt-pull-stats">
          <span class="crt-pull-orb-count">${level?.orbsRemaining || 0}</span>
          <span class="crt-pull-health">${level?.health || 0}HP</span>
        </span>
      </button>
    </div>
    
    <!-- Bag Contents with small circular orbs -->
    <div class="crt-bag-contents">
      ${bagItemsHtml || `<span style="color: ${COLORS.textMuted};">BAG_EMPTY</span>`}
    </div>
  `;
  
  function attachListeners(container, { onForfeit, onDrawOrb, onGlitch }) {
    // Forfeit button handler
    const cashoutBtn = container.querySelector('#btn-cashout-early');
    cashoutBtn?.addEventListener('click', () => {
      onGlitch(container);
      onForfeit();
    });
    
    // Draw orb button handler
    const drawBtn = container.querySelector('#btn-draw');
    drawBtn?.addEventListener('click', () => {
      if (actions.drawOrb) {
        onGlitch(drawBtn);
        onDrawOrb();
      }
    });
    
    // Animate last orb reveal with phased animation
    if (lastDrawnOrb) {
      // Trigger the phased orb reveal animation
      // Phase 1: Hidden orb (black/white) - already rendered
      // Phase 2: Glitch effect on orb
      // Phase 3: Reveal actual orb (color + icon)
      // Phase 4: If bomb, screen shake (handled inside triggerOrbReveal)
      triggerOrbReveal(container, lastDrawnOrb, () => {
        // Scramble the score after reveal completes
        scrambleNumber(container.querySelector('#score-display'), level?.points || 0, 300);
      });
    }
  }
  
  function updateChrome() {
    return {
      headerRight: `L${game.level} R${game.round}`,
      footer: `${game.moonRocks} MR // ${game.glitchChips || 0} GC`,
    };
  }
  
  return { html, attachListeners, updateChrome };
}
