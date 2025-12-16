// Circular Orb Component
// Large glowing orb display with particles and icon

import { ORB_COLORS, ORB_ICONS } from '../constants.js';
import { getOrbDescription } from '../utils.js';

/**
 * Render a circular glowing orb with icon
 * @param {Object} orb - The orb object with type and value
 * @param {Object} options - Render options
 * @param {boolean} options.isNew - Whether this is a freshly drawn orb (triggers animation)
 * @param {boolean} options.large - Whether to render at 3x size (for main display)
 * @param {boolean} options.hidden - Whether to render as hidden orb (black with white ring, no icon)
 * @returns {string} HTML string for the circular orb
 */
export function renderCircularOrb(orb, options = {}) {
  const { isNew = false, large = false, hidden = false } = options;
  const color = hidden ? '#ffffff' : ORB_COLORS[orb.type];
  const icon = hidden ? '' : (ORB_ICONS[orb.type] || '');
  const desc = hidden ? '???' : getOrbDescription(orb);
  const animClass = isNew ? (hidden ? 'crt-orb-hidden-reveal' : 'crt-orb-reveal') : '';
  const sizeClass = large ? 'crt-orb-large' : '';
  const areaClass = large ? 'crt-orb-display-large' : '';
  const hiddenClass = hidden ? 'crt-orb-hidden' : '';
  
  // Store orb data for reveal animation
  const dataAttrs = hidden ? `data-orb-type="${orb.type}" data-orb-value="${orb.value || ''}"` : '';
  
  return `
    <div class="crt-orb-display-area ${areaClass}" ${dataAttrs}>
      <div class="crt-orb-circular ${sizeClass} ${animClass} ${hiddenClass}" style="--orb-color: ${color}; --reveal-color: ${ORB_COLORS[orb.type]};">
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
      <div class="crt-orb-value ${hidden ? 'crt-orb-value-hidden' : ''}" style="color: ${color};" data-reveal-color="${ORB_COLORS[orb.type]}" data-reveal-text="${getOrbDescription(orb)}">${desc}</div>
    </div>
  `;
}

/**
 * Render an empty orb placeholder
 * @param {string} message - Message to display
 * @param {Object} options - Render options
 * @param {boolean} options.large - Whether to render at 3x size (for main display)
 * @returns {string} HTML string
 */
export function renderEmptyOrb(message = 'AWAITING DRAW', options = {}) {
  const { large = false } = options;
  const color = '#00884466'; // textMuted
  const sizeClass = large ? 'crt-orb-large' : '';
  const areaClass = large ? 'crt-orb-display-large' : '';
  
  return `
    <div class="crt-orb-display-area ${areaClass}">
      <div class="crt-orb-circular ${sizeClass}" style="--orb-color: ${color}; opacity: 0.3;">
        <div class="crt-orb-ring"></div>
        <div class="crt-orb-inner"></div>
      </div>
      <div class="crt-orb-value" style="color: ${color};">${message}</div>
    </div>
  `;
}
