// CRT Terminal Utility Functions
// Shared helpers used across components and screens

import { OrbType } from '../../gameStateManager.js';

/**
 * Get a human-readable description of an orb's effect
 * @param {Object} orb - The orb object with type and value
 * @returns {string} Description string
 */
export function getOrbDescription(orb) {
  switch (orb.type) {
    case OrbType.POINT: return `+${orb.value} PTS`;
    case OrbType.BOMB: return `-${orb.value} HP`;
    case OrbType.HEALTH: return `+${orb.value} HP`;
    case OrbType.MULTIPLIER: return `+${orb.value}x`;
    case OrbType.POINTS_PER_ANYORB: return `+${orb.value}/ORB`;
    case OrbType.POINTS_PER_BOMBPULLED: return `+${orb.value}/BOMB`;
    case OrbType.GLITCH_CHIPS: return `+${orb.value} GC`;
    case OrbType.MOONROCKS: return `+${orb.value} MR`;
    default: return '';
  }
}

/**
 * Render terminal-style health display
 * @param {number} health - Current health
 * @param {number} max - Maximum health
 * @returns {string} HTML string
 */
export function renderHealth(health, max) {
  let html = '';
  for (let i = 0; i < max; i++) {
    if (i < health) {
      html += '<span class="crt-heart">[+]</span>';
    } else {
      html += '<span class="crt-heart crt-heart-empty">[_]</span>';
    }
  }
  return html;
}

/**
 * Create the main CRT container HTML structure
 * @returns {string} HTML string for the CRT container
 */
export function createCRTContainerHTML() {
  return `
    <div class="crt-screen">
      <div class="crt-scanlines"></div>
      <div class="crt-scanbar"></div>
      <div class="crt-flicker"></div>
      <div class="crt-curvature"></div>
      <div class="crt-noise"></div>
      <div class="crt-glitch"></div>
      <div class="crt-interference"></div>
      <div class="crt-header">
        <span class="header-left glitch-text" data-text="GLITCH_BOMB">GLITCH_BOMB</span>
        <span class="header-right">1000 MR</span>
      </div>
      <div class="crt-content">
        <div class="crt-main"></div>
      </div>
      <div class="crt-footer">SYS_ONLINE // READY</div>
    </div>
  `;
}

/**
 * Update the header and footer chrome based on game state
 * @param {Object} elements - DOM element references
 * @param {Object} snapshot - Game state snapshot
 */
export function updateChrome(elements, snapshot) {
  const { game, level } = snapshot;
  const { headerRight, footer } = elements;
  
  // This is called by individual screens since they need custom values
  // Left as a utility for future use
}
