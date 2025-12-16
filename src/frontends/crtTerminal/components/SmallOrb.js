// Small Orb Component
// Compact orb display for recent history and bag contents

import { ORB_COLORS, ORB_ICONS } from '../constants.js';

/**
 * Render a small orb for recent history display
 * @param {Object} orb - The orb object
 * @returns {string} HTML string
 */
export function renderSmallOrb(orb) {
  const color = ORB_COLORS[orb.type];
  const icon = ORB_ICONS[orb.type] || '';
  
  return `
    <div class="crt-orb-small" style="--orb-color: ${color};">
      <div class="crt-orb-small-ring"></div>
      <div class="crt-orb-small-icon">${icon}</div>
    </div>
  `;
}

/**
 * Render a small orb with count for bag display
 * @param {string} type - Orb type
 * @param {number} count - Number of orbs
 * @returns {string} HTML string
 */
export function renderBagOrb(type, count) {
  const color = ORB_COLORS[type];
  const icon = ORB_ICONS[type] || '';
  
  return `
    <div class="crt-bag-orb-item" style="--orb-color: ${color};">
      <div class="crt-orb-small" style="--orb-color: ${color}; width: 24px; height: 24px;">
        <div class="crt-orb-small-ring"></div>
        <div class="crt-orb-small-icon" style="width: 12px; height: 12px;">${icon}</div>
      </div>
      <span class="crt-bag-orb-count">x${count}</span>
    </div>
  `;
}

/**
 * Render shop item orb (medium size)
 * @param {Object} orb - The orb object
 * @returns {string} HTML string
 */
export function renderShopOrb(orb) {
  const color = ORB_COLORS[orb.type];
  const icon = ORB_ICONS[orb.type] || '';
  
  return `
    <div class="crt-orb-small" style="--orb-color: ${color}; width: 40px; height: 40px;">
      <div class="crt-orb-small-ring"></div>
      <div class="crt-orb-small-icon" style="width: 20px; height: 20px;">${icon}</div>
    </div>
  `;
}
