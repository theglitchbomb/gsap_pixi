// CRT Terminal Constants
// Design tokens, color palette, typography, spacing, and orb visuals

import { OrbType, ShopTier } from '../../gameStateManager.js';

// CRT Color Palette - Authentic terminal colors
export const COLORS = {
  // Primary phosphor colors
  primary: '#00ff88',      // Main terminal green (P1 phosphor)
  secondary: '#00aaff',    // Blue phosphor accent
  accent: '#00ffcc',       // Cyan highlight
  
  // Status colors
  success: '#00ff44',      // Bright success green
  warning: '#ffaa00',      // Amber warning
  danger: '#ff2244',       // Red alert
  
  // Special colors
  currency: '#ff44ff',     // Magenta - glitch chips
  moonrock: '#aaddff',     // Silver-blue - moon rocks
  
  // Background/dark tones
  bgDark: '#000a04',       // Near black with green tint
  bgMid: '#001a0a',        // Dark green
  bgLight: '#002a12',      // Slightly lighter
  
  // Text variations
  textPrimary: '#00ff88',
  textMuted: '#00884466',
  textDim: '#004422',
  
  // Glitch colors for chromatic aberration
  glitchRed: '#ff0044',
  glitchCyan: '#00ffff',
};

// ASCII art representations for orbs - more terminal style
export const ORB_ASCII = {
  [OrbType.POINT]: '[PTS]',
  [OrbType.BOMB]: '[!!!]',
  [OrbType.HEALTH]: '[+HP]',
  [OrbType.MULTIPLIER]: '[MUL]',
  [OrbType.POINTS_PER_ANYORB]: '[P/O]',
  [OrbType.POINTS_PER_BOMBPULLED]: '[P/B]',
  [OrbType.GLITCH_CHIPS]: '[GC$]',
  [OrbType.MOONROCKS]: '[MRK]',
};

// Orb colors - matching the reference screenshot
export const ORB_COLORS = {
  [OrbType.POINT]: '#00ff88',      // Green for points (like the sparkle orb)
  [OrbType.BOMB]: '#ff6644',       // Orange-red for bombs
  [OrbType.HEALTH]: '#ff44aa',     // Pink/magenta for health (heart)
  [OrbType.MULTIPLIER]: '#00ddff', // Cyan/blue for multiplier (2x)
  [OrbType.POINTS_PER_ANYORB]: '#aa66ff', // Purple for points per orb
  [OrbType.POINTS_PER_BOMBPULLED]: '#ffdd00', // Yellow for points per bomb
  [OrbType.GLITCH_CHIPS]: COLORS.currency,
  [OrbType.MOONROCKS]: COLORS.moonrock,
};

// SVG icons for orbs (inner symbols) - matching the reference screenshot
export const ORB_ICONS = {
  [OrbType.POINT]: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L9 9H2l6 4.5-2 7.5 6-4.5 6 4.5-2-7.5 6-4.5h-7z"/><circle cx="12" cy="12" r="2"/></svg>`, // Sparkle/star
  [OrbType.BOMB]: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="14" r="8"/><path d="M12 6V2M14 4l2-2M10 4l-2-2" stroke="currentColor" stroke-width="2" fill="none"/><ellipse cx="9" cy="11" rx="2" ry="1.5" fill="rgba(255,255,255,0.3)"/></svg>`, // Bomb
  [OrbType.HEALTH]: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`, // Heart
  [OrbType.MULTIPLIER]: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><text x="12" y="17" text-anchor="middle" font-size="14" font-weight="bold" fill="currentColor" stroke="none">2x</text></svg>`, // 2x text
  [OrbType.POINTS_PER_ANYORB]: `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="12,2 15,9 22,9 17,14 19,22 12,17 5,22 7,14 2,9 9,9"/></svg>`, // Hexagon/star shape
  [OrbType.POINTS_PER_BOMBPULLED]: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" rx="2"/><line x1="8" y1="8" x2="8" y2="16" stroke="rgba(0,0,0,0.5)" stroke-width="1.5"/><line x1="12" y1="8" x2="12" y2="16" stroke="rgba(0,0,0,0.5)" stroke-width="1.5"/><line x1="16" y1="8" x2="16" y2="16" stroke="rgba(0,0,0,0.5)" stroke-width="1.5"/><line x1="8" y1="10" x2="16" y2="10" stroke="rgba(0,0,0,0.5)" stroke-width="1.5"/><line x1="8" y1="14" x2="16" y2="14" stroke="rgba(0,0,0,0.5)" stroke-width="1.5"/></svg>`, // Circuit/chip pattern
  [OrbType.GLITCH_CHIPS]: `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="1"/><circle cx="9" cy="9" r="1.5"/><circle cx="15" cy="9" r="1.5"/><circle cx="9" cy="15" r="1.5"/><circle cx="15" cy="15" r="1.5"/></svg>`, // Chip
  [OrbType.MOONROCKS]: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><circle cx="8" cy="8" r="2" fill="rgba(0,0,0,0.3)"/><circle cx="15" cy="10" r="1.5" fill="rgba(0,0,0,0.3)"/><circle cx="10" cy="15" r="2.5" fill="rgba(0,0,0,0.3)"/><circle cx="16" cy="15" r="1" fill="rgba(0,0,0,0.3)"/></svg>`, // Moon with craters
};

// Tier colors
export const TIER_COLORS = {
  [ShopTier.COMMON]: COLORS.primary,
  [ShopTier.RARE]: COLORS.secondary,
  [ShopTier.COSMIC]: COLORS.currency,
};

// Typography - monospace terminal style
export const FONT = {
  xs: '11px',
  sm: '13px',
  md: '16px',
  lg: '22px',
  xl: '28px',
  xxl: '36px',
};

// Spacing
export const SPACE = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
};

// Boot sequence lines
export const BOOT_LINES = [
  '╔══════════════════════════════════════╗',
  '║  GLITCH_BOMB TERMINAL v2.0.4        ║',
  '║  (c) 2087 QUANTUM DYNAMICS INC      ║',
  '╚══════════════════════════════════════╝',
  '',
  '> BIOS CHECK................ [  OK  ]',
  '> MEMORY TEST............... [  OK  ]',
  '> QUANTUM CORE INIT......... [  OK  ]',
  '> LOADING ORB MATRIX........ [  OK  ]',
  '> CALIBRATING SENSORS....... [  OK  ]',
  '> MOON ROCK RESERVES........ LOADED',
  '> GLITCH CHIP INTERFACE..... ONLINE',
  '',
  '> ALL SYSTEMS NOMINAL',
  '> AWAITING OPERATOR INPUT_',
];

// Animation timing constants
export const TIMING = {
  bootLineDelay: 50,
  bootCharSpeed: 8,
  scrambleDuration: 500,
  glitchDuration: 300,
  bombGlitchDuration: 800,  // Longer duration for more erratic bomb effect
  orbRevealDuration: 400,   // Legacy - kept for compatibility
  flickerBaseDelay: 1.5,
  interferenceMinDelay: 3000,
  interferenceMaxDelay: 8000,
  noiseUpdateInterval: 100,
  // Phased orb reveal timing
  orbHiddenPause: 100,      // Brief pause after hidden orb appears
  orbGlitchDuration: 500,   // Duration of glitch phase on orb
  orbColorRevealDuration: 300, // Duration of color/icon reveal
};
