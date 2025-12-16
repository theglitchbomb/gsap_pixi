// Circular Orb Component
// Large glowing orb display with particles and icon

import { OrbType } from '../../../gameStateManager.js';
import { ORB_COLORS, ORB_ICONS } from '../constants.js';
import { getOrbDescription } from '../utils.js';

/**
 * Render a circular glowing orb with icon
 * @param {Object} orb - The orb object with type and value
 * @param {Object} options - Render options
 * @param {boolean} options.isNew - Whether this is a freshly drawn orb (triggers animation)
 * @returns {string} HTML string for the circular orb
 */
export function renderCircularOrb(orb, options = {}) {
  const { isNew = false } = options;
  const color = ORB_COLORS[orb.type];
  const icon = ORB_ICONS[orb.type] || '';
  const desc = getOrbDescription(orb);
  const isBomb = orb.type === OrbType.BOMB;
  const animClass = isNew ? (isBomb ? 'crt-orb-reveal crt-orb-shake' : 'crt-orb-reveal') : '';
  
  return `
    <div class="crt-orb-display-area">
      <div class="crt-orb-circular ${animClass}" style="--orb-color: ${color};">
        <div class="crt-orb-glow-outer"></div>
        <div class="crt-orb-ring"></div>
        <div class="crt-orb-inner"></div>
        <div class="crt-orb-icon">${icon}</div>
        <div class="crt-orb-particles">
          <div class="crt-orb-particle"></div>
          <div class="crt-orb-particle"></div>
          <div class="crt-orb-particle"></div>
          <div class="crt-orb-particle"></div>
          <div class="crt-orb-particle"></div>
          <div class="crt-orb-particle"></div>
        </div>
      </div>
      <div class="crt-orb-value" style="color: ${color};">${desc}</div>
    </div>
  `;
}

/**
 * Render an empty orb placeholder
 * @param {string} message - Message to display
 * @returns {string} HTML string
 */
export function renderEmptyOrb(message = 'AWAITING DRAW') {
  const color = '#00884466'; // textMuted
  return `
    <div class="crt-orb-display-area">
      <div class="crt-orb-circular" style="--orb-color: ${color}; opacity: 0.3;">
        <div class="crt-orb-ring"></div>
        <div class="crt-orb-inner"></div>
      </div>
      <div class="crt-orb-value" style="color: ${color};">${message}</div>
    </div>
  `;
}
