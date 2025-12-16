// CRT Terminal Frontend for Glitch Bomb
// Old school CRT monitor aesthetic with heavy glitch effects, phosphor glow, noise, and terminal vibes

import gsap from 'gsap';
import { gameManager, Phase, OrbType, OutcomeStatus, MILESTONES, MAX_HEALTH, SHOP_ITEMS, ShopTier } from '../gameStateManager.js';

// CRT Color Palette - Authentic terminal colors
const COLORS = {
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
const ORB_ASCII = {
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
const ORB_COLORS = {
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
const ORB_ICONS = {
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
const TIER_COLORS = {
  [ShopTier.COMMON]: COLORS.primary,
  [ShopTier.RARE]: COLORS.secondary,
  [ShopTier.COSMIC]: COLORS.currency,
};

// Typography - monospace terminal style
const FONT = {
  xs: '11px',
  sm: '13px',
  md: '16px',
  lg: '22px',
  xl: '28px',
  xxl: '36px',
};

// Spacing
const SPACE = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
};

export function createCRTTerminalUI(container) {
  let unsubscribe = null;
  let flickerTimeline = null;
  let glitchTimeline = null;
  let noiseInterval = null;
  
  // Create styles
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=VT323&family=Share+Tech+Mono&display=swap');
    
    /* ===== ROOT VARIABLES FOR GLITCH EFFECTS ===== */
    :root {
      --glitch-offset: 0px;
      --glitch-color-1: ${COLORS.glitchRed};
      --glitch-color-2: ${COLORS.glitchCyan};
    }
    
    /* ===== BASE CONTAINER ===== */
    .crt-container {
      font-family: 'VT323', 'Share Tech Mono', 'Courier New', monospace;
      width: 100%;
      height: 100vh;
      height: 100dvh;
      max-height: 100vh;
      max-height: 100dvh;
      overflow: hidden;
      background: ${COLORS.bgDark};
      position: relative;
      display: flex;
      flex-direction: column;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }
    
    /* ===== CRT SCREEN FRAME ===== */
    .crt-screen {
      flex: 1;
      position: relative;
      margin: ${SPACE.xs};
      padding: ${SPACE.md};
      background: 
        radial-gradient(ellipse at center, ${COLORS.bgMid} 0%, ${COLORS.bgDark} 80%),
        linear-gradient(180deg, ${COLORS.bgLight}22 0%, transparent 50%);
      border: 3px solid ${COLORS.primary}33;
      border-radius: 12px;
      box-shadow: 
        inset 0 0 100px ${COLORS.primary}08,
        inset 0 0 30px ${COLORS.primary}05,
        0 0 40px ${COLORS.primary}15,
        0 0 2px ${COLORS.primary}44;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    
    /* ===== ENHANCED CRT EFFECTS ===== */
    
    /* Scanlines - more visible and authentic */
    .crt-scanlines {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: repeating-linear-gradient(
        0deg,
        transparent 0px,
        transparent 1px,
        rgba(0, 0, 0, 0.3) 1px,
        rgba(0, 0, 0, 0.3) 2px
      );
      pointer-events: none;
      z-index: 100;
      animation: scanlineMove 8s linear infinite;
    }
    
    @keyframes scanlineMove {
      0% { background-position: 0 0; }
      100% { background-position: 0 100px; }
    }
    
    /* Horizontal scan bar that moves down screen */
    .crt-scanbar {
      position: absolute;
      top: -10%;
      left: 0;
      right: 0;
      height: 8%;
      background: linear-gradient(
        180deg,
        transparent 0%,
        ${COLORS.primary}08 30%,
        ${COLORS.primary}12 50%,
        ${COLORS.primary}08 70%,
        transparent 100%
      );
      pointer-events: none;
      z-index: 99;
      animation: scanbarMove 4s linear infinite;
    }
    
    @keyframes scanbarMove {
      0% { top: -10%; }
      100% { top: 110%; }
    }
    
    /* Flicker overlay */
    .crt-flicker {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: ${COLORS.primary}03;
      pointer-events: none;
      z-index: 98;
    }
    
    /* Screen curvature vignette */
    .crt-curvature {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: radial-gradient(
        ellipse 120% 120% at center,
        transparent 50%,
        ${COLORS.bgDark}88 75%,
        ${COLORS.bgDark} 100%
      );
      pointer-events: none;
      z-index: 97;
    }
    
    /* Static noise overlay */
    .crt-noise {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      z-index: 96;
      opacity: 0.04;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
    }
    
    /* Chromatic aberration/glitch layer */
    .crt-glitch {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      z-index: 95;
      opacity: 0;
    }
    
    /* RGB split effect on text */
    .glitch-text {
      position: relative;
    }
    
    .glitch-text::before,
    .glitch-text::after {
      content: attr(data-text);
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
    }
    
    .glitch-text::before {
      color: ${COLORS.glitchRed};
      animation: glitchText 3s infinite;
    }
    
    .glitch-text::after {
      color: ${COLORS.glitchCyan};
      animation: glitchText 3s infinite reverse;
    }
    
    @keyframes glitchText {
      0%, 95%, 100% { 
        opacity: 0;
        transform: translate(0, 0);
      }
      96% {
        opacity: 0.6;
        transform: translate(-2px, 0);
      }
      97% {
        opacity: 0.4;
        transform: translate(2px, 0);
      }
      98% {
        opacity: 0.6;
        transform: translate(-1px, 1px);
      }
      99% {
        opacity: 0;
        transform: translate(1px, -1px);
      }
    }
    
    /* Heavy glitch animation for important events */
    @keyframes heavyGlitch {
      0%, 100% { 
        transform: translate(0) skewX(0deg);
        filter: none;
      }
      10% {
        transform: translate(-3px, 1px) skewX(-2deg);
        filter: hue-rotate(90deg);
      }
      20% {
        transform: translate(3px, -1px) skewX(2deg);
        filter: hue-rotate(-90deg);
      }
      30% {
        transform: translate(-1px) skewX(0deg);
        filter: none;
      }
      40% {
        transform: translate(1px, 2px) skewX(1deg);
        filter: saturate(2);
      }
      50% {
        transform: translate(0);
        filter: none;
      }
    }
    
    .heavy-glitch {
      animation: heavyGlitch 0.3s ease-out;
    }
    
    /* Interference line that occasionally appears */
    .crt-interference {
      position: absolute;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(
        90deg,
        transparent 0%,
        ${COLORS.primary}44 20%,
        ${COLORS.primary}88 50%,
        ${COLORS.primary}44 80%,
        transparent 100%
      );
      pointer-events: none;
      z-index: 101;
      opacity: 0;
      transform: translateY(-100%);
    }
    
    /* ===== HEADER ===== */
    .crt-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: ${SPACE.sm} ${SPACE.md};
      border-bottom: 2px solid ${COLORS.primary}44;
      background: linear-gradient(180deg, ${COLORS.bgLight}66 0%, transparent 100%);
      color: ${COLORS.primary};
      font-size: ${FONT.md};
      text-shadow: 
        0 0 10px ${COLORS.primary},
        0 0 20px ${COLORS.primary}66;
      flex-shrink: 0;
      letter-spacing: 3px;
      position: relative;
    }
    
    .crt-header::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, ${COLORS.primary}66, transparent);
    }
    
    .crt-header .header-left {
      font-weight: bold;
      font-size: ${FONT.lg};
    }
    
    .crt-header .header-right {
      color: ${COLORS.moonrock};
      text-shadow: 0 0 10px ${COLORS.moonrock};
      font-size: ${FONT.md};
    }
    
    /* ===== CONTENT AREA ===== */
    .crt-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      position: relative;
      z-index: 1;
    }
    
    .crt-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: ${SPACE.md};
      min-height: 0;
      overflow-y: auto;
    }
    
    /* ===== TYPOGRAPHY ===== */
    .crt-text {
      color: ${COLORS.textPrimary};
      text-shadow: 
        0 0 8px ${COLORS.primary},
        0 0 16px ${COLORS.primary}44;
      font-size: ${FONT.lg};
      line-height: 1.4;
    }
    
    .crt-text-sm {
      font-size: ${FONT.md};
    }
    
    .crt-prompt {
      color: ${COLORS.secondary};
      text-shadow: 0 0 8px ${COLORS.secondary};
    }
    
    .crt-prompt::before {
      content: '> ';
      color: ${COLORS.primary};
    }
    
    .crt-label {
      font-size: ${FONT.sm};
      color: ${COLORS.secondary};
      text-shadow: 0 0 6px ${COLORS.secondary};
      text-transform: uppercase;
      letter-spacing: 3px;
    }
    
    .crt-value {
      font-size: ${FONT.xl};
      color: ${COLORS.primary};
      text-shadow: 
        0 0 15px ${COLORS.primary},
        0 0 30px ${COLORS.primary}44;
    }
    
    /* ===== BUTTONS - FIXED SIZE ON PRESS ===== */
    .crt-btn {
      font-family: 'VT323', 'Courier New', monospace;
      background: linear-gradient(180deg, ${COLORS.bgLight}88 0%, ${COLORS.bgDark} 100%);
      border: 2px solid ${COLORS.primary};
      border-radius: 2px;
      color: ${COLORS.primary};
      padding: ${SPACE.lg} ${SPACE.xl};
      font-size: ${FONT.lg};
      letter-spacing: 3px;
      cursor: pointer;
      text-shadow: 0 0 8px ${COLORS.primary};
      box-shadow: 
        0 0 15px ${COLORS.primary}33,
        inset 0 1px 0 ${COLORS.primary}22,
        inset 0 0 30px ${COLORS.primary}08;
      transition: box-shadow 0.1s ease, background 0.1s ease, border-color 0.1s ease;
      margin: ${SPACE.sm};
      min-height: 56px;
      min-width: 180px;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      position: relative;
      overflow: hidden;
      text-transform: uppercase;
    }
    
    .crt-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, ${COLORS.primary}15, transparent);
      transition: left 0.4s ease;
    }
    
    .crt-btn:hover::before,
    .crt-btn:focus::before {
      left: 100%;
    }
    
    /* FIXED: No transform/scale on active - only visual feedback */
    .crt-btn:active {
      background: ${COLORS.primary}22;
      box-shadow: 
        0 0 25px ${COLORS.primary}55,
        inset 0 0 40px ${COLORS.primary}22;
      border-color: ${COLORS.primary};
    }
    
    .crt-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
      box-shadow: none;
      border-color: ${COLORS.primary}44;
    }
    
    .crt-btn:disabled::before {
      display: none;
    }
    
    .crt-btn-primary {
      border-color: ${COLORS.accent};
      color: ${COLORS.accent};
      text-shadow: 0 0 10px ${COLORS.accent};
      box-shadow: 
        0 0 20px ${COLORS.accent}33,
        inset 0 0 30px ${COLORS.accent}08;
    }
    
    .crt-btn-primary:active {
      background: ${COLORS.accent}22;
      box-shadow: 
        0 0 30px ${COLORS.accent}55,
        inset 0 0 40px ${COLORS.accent}22;
    }
    
    .crt-btn-success {
      border-color: ${COLORS.success};
      color: ${COLORS.success};
      text-shadow: 0 0 10px ${COLORS.success};
      box-shadow: 
        0 0 20px ${COLORS.success}33,
        inset 0 0 30px ${COLORS.success}08;
    }
    
    .crt-btn-success:active {
      background: ${COLORS.success}22;
      box-shadow: 
        0 0 30px ${COLORS.success}55,
        inset 0 0 40px ${COLORS.success}22;
    }
    
    .crt-btn-danger {
      border-color: ${COLORS.danger};
      color: ${COLORS.danger};
      text-shadow: 0 0 10px ${COLORS.danger};
      box-shadow: 
        0 0 20px ${COLORS.danger}33,
        inset 0 0 30px ${COLORS.danger}08;
    }
    
    .crt-btn-danger:active {
      background: ${COLORS.danger}22;
      box-shadow: 
        0 0 30px ${COLORS.danger}55,
        inset 0 0 40px ${COLORS.danger}22;
    }
    
    .crt-btn-secondary {
      border-color: ${COLORS.secondary};
      color: ${COLORS.secondary};
      text-shadow: 0 0 10px ${COLORS.secondary};
      box-shadow: 
        0 0 20px ${COLORS.secondary}33,
        inset 0 0 30px ${COLORS.secondary}08;
    }
    
    /* ===== STAT PANELS ===== */
    .crt-stats {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: ${SPACE.md};
      width: 100%;
      max-width: 400px;
      margin-bottom: ${SPACE.lg};
    }
    
    .crt-stat {
      text-align: center;
      padding: ${SPACE.md};
      background: ${COLORS.bgDark}cc;
      border: 1px solid ${COLORS.primary}33;
      border-radius: 2px;
      position: relative;
    }
    
    .crt-stat::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, ${COLORS.primary}66, transparent);
    }
    
    .crt-stat-label {
      font-size: ${FONT.sm};
      color: ${COLORS.secondary};
      text-shadow: 0 0 6px ${COLORS.secondary};
      text-transform: uppercase;
      letter-spacing: 2px;
      margin-bottom: ${SPACE.xs};
    }
    
    .crt-stat-value {
      font-size: ${FONT.xl};
      color: ${COLORS.primary};
      text-shadow: 0 0 12px ${COLORS.primary};
    }
    
    /* ===== HEALTH DISPLAY - Terminal style ===== */
    .crt-health {
      display: flex;
      justify-content: center;
      gap: ${SPACE.sm};
      font-size: ${FONT.lg};
      flex-wrap: wrap;
      font-family: 'VT323', monospace;
    }
    
    .crt-heart {
      color: ${COLORS.success};
      text-shadow: 0 0 12px ${COLORS.success};
      transition: all 0.15s ease;
      letter-spacing: 0;
    }
    
    .crt-heart-empty {
      color: ${COLORS.success}33;
      text-shadow: none;
    }
    
    /* ===== PROGRESS BAR ===== */
    .crt-progress {
      width: 100%;
      max-width: 100%;
      height: 20px;
      background: ${COLORS.bgDark};
      border: 1px solid ${COLORS.primary}55;
      border-radius: 0;
      position: relative;
      margin: ${SPACE.md} 0;
      overflow: hidden;
    }
    
    .crt-progress::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: ${COLORS.primary}44;
    }
    
    .crt-progress-bar {
      height: 100%;
      background: repeating-linear-gradient(
        90deg,
        ${COLORS.primary}cc 0px,
        ${COLORS.primary}cc 8px,
        ${COLORS.primary}88 8px,
        ${COLORS.primary}88 10px
      );
      box-shadow: 0 0 15px ${COLORS.primary}66;
      transition: width 0.3s ease;
      position: relative;
    }
    
    .crt-progress-bar::after {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      width: 3px;
      height: 100%;
      background: ${COLORS.accent};
      box-shadow: 0 0 10px ${COLORS.accent};
    }
    
    .crt-progress-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: ${FONT.sm};
      color: ${COLORS.bgDark};
      mix-blend-mode: difference;
      font-weight: bold;
      letter-spacing: 2px;
      text-shadow: none;
    }
    
    /* ===== ORB DISPLAY ===== */
    .crt-orb-display {
      font-size: ${FONT.xxl};
      margin: ${SPACE.lg} 0;
      min-height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    /* ===== SHOP - FIXED SIZE ON PRESS ===== */
    .crt-shop-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: ${SPACE.sm};
      width: 100%;
      max-width: 100%;
      overflow-y: auto;
      max-height: 55vh;
      padding: ${SPACE.sm};
    }
    
    .crt-shop-item {
      background: ${COLORS.bgDark}cc;
      border: 1px solid ${COLORS.primary}44;
      border-radius: 2px;
      padding: ${SPACE.md} ${SPACE.sm};
      text-align: center;
      cursor: pointer;
      touch-action: manipulation;
      min-height: 100px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      -webkit-tap-highlight-color: transparent;
      transition: box-shadow 0.1s ease, background 0.1s ease, border-color 0.1s ease;
      position: relative;
      overflow: hidden;
    }
    
    .crt-shop-item::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, currentColor, transparent);
      opacity: 0.3;
    }
    
    .crt-shop-item:hover:not(.disabled) {
      border-color: ${COLORS.primary};
      background: ${COLORS.primary}11;
      box-shadow: 0 0 15px ${COLORS.primary}22;
    }
    
    /* FIXED: No transform/scale on active */
    .crt-shop-item:active:not(.disabled) {
      background: ${COLORS.primary}22;
      box-shadow: 
        0 0 20px ${COLORS.primary}44,
        inset 0 0 20px ${COLORS.primary}11;
      border-color: ${COLORS.primary};
    }
    
    .crt-shop-item.disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    
    .crt-shop-item-orb {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: ${SPACE.sm};
    }
    
    .crt-shop-item-desc {
      font-size: ${FONT.sm};
      margin-bottom: ${SPACE.xs};
    }
    
    .crt-shop-item-price {
      font-size: ${FONT.md};
      color: ${COLORS.currency};
      text-shadow: 0 0 8px ${COLORS.currency};
      padding: ${SPACE.xs} ${SPACE.sm};
      background: ${COLORS.currency}11;
      border: 1px solid ${COLORS.currency}33;
      border-radius: 2px;
    }
    
    /* Shop tier headers */
    .crt-shop-tier-header {
      font-size: ${FONT.sm};
      letter-spacing: 3px;
      padding: ${SPACE.sm} 0;
      border-bottom: 1px dashed;
      margin-top: ${SPACE.md};
      text-transform: uppercase;
    }
    
    /* ===== TITLES ===== */
    .crt-title {
      font-size: ${FONT.xl};
      margin-bottom: ${SPACE.md};
      text-align: center;
      letter-spacing: 6px;
      text-transform: uppercase;
    }
    
    .crt-title-lg {
      font-size: ${FONT.xxl};
      letter-spacing: 8px;
    }
    
    .crt-subtitle {
      font-size: ${FONT.md};
      margin-bottom: ${SPACE.lg};
      text-align: center;
      color: ${COLORS.secondary};
      text-shadow: 0 0 8px ${COLORS.secondary};
      letter-spacing: 2px;
    }
    
    /* ===== ACTIONS ===== */
    .crt-actions {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: ${SPACE.sm};
      margin-top: ${SPACE.lg};
      width: 100%;
    }
    
    .crt-actions-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: ${SPACE.sm};
      width: 100%;
    }
    
    /* ===== BOOT SEQUENCE ===== */
    .crt-boot-text {
      font-size: ${FONT.md};
      color: ${COLORS.primary};
      text-shadow: 0 0 8px ${COLORS.primary};
      white-space: pre-wrap;
      text-align: left;
      width: 100%;
      max-width: 100%;
      padding: 0 ${SPACE.md};
      line-height: 1.8;
    }
    
    .crt-cursor {
      animation: blink 0.6s infinite;
      color: ${COLORS.accent};
    }
    
    @keyframes blink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    
    /* ===== ALERTS ===== */
    .crt-warning {
      color: ${COLORS.danger};
      text-shadow: 
        0 0 15px ${COLORS.danger},
        0 0 30px ${COLORS.danger}66;
      animation: warningPulse 0.4s infinite, heavyGlitch 0.4s ease-out;
    }
    
    @keyframes warningPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }
    
    /* ===== FOOTER ===== */
    .crt-footer {
      padding: ${SPACE.sm} ${SPACE.md};
      border-top: 1px solid ${COLORS.primary}33;
      font-size: ${FONT.sm};
      color: ${COLORS.textMuted};
      text-align: center;
      flex-shrink: 0;
      letter-spacing: 2px;
      background: linear-gradient(0deg, ${COLORS.bgLight}33 0%, transparent 100%);
    }
    
    .crt-skip-hint {
      font-size: ${FONT.md};
      color: ${COLORS.textMuted};
      animation: blink 1.5s infinite;
    }
    
    /* ===== LEVEL ACTIVE LAYOUT ===== */
    .crt-level-top {
      display: flex;
      justify-content: space-between;
      align-items: stretch;
      gap: ${SPACE.sm};
      width: 100%;
      margin-bottom: ${SPACE.md};
    }
    
    /* Top button - NO SIZE CHANGE on press */
    .crt-top-btn {
      font-family: 'VT323', 'Courier New', monospace;
      background: ${COLORS.bgDark}ee;
      border: 1px solid ${COLORS.danger}66;
      border-radius: 2px;
      color: ${COLORS.danger};
      padding: ${SPACE.sm} ${SPACE.md};
      font-size: ${FONT.sm};
      cursor: pointer;
      text-shadow: 0 0 8px ${COLORS.danger};
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 70px;
      letter-spacing: 2px;
      transition: box-shadow 0.1s ease, background 0.1s ease;
      text-transform: uppercase;
    }
    
    .crt-top-btn:active {
      background: ${COLORS.danger}22;
      box-shadow: 
        0 0 15px ${COLORS.danger}44,
        inset 0 0 15px ${COLORS.danger}11;
      border-color: ${COLORS.danger};
    }
    
    .crt-score-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 1px solid ${COLORS.accent}55;
      border-radius: 2px;
      padding: ${SPACE.sm} ${SPACE.md};
      background: ${COLORS.bgDark}cc;
      position: relative;
    }
    
    .crt-score-panel::before {
      content: '';
      position: absolute;
      top: 0;
      left: 10%;
      right: 10%;
      height: 1px;
      background: linear-gradient(90deg, transparent, ${COLORS.accent}66, transparent);
    }
    
    .crt-score-main {
      font-size: ${FONT.xxl};
      color: ${COLORS.accent};
      text-shadow: 
        0 0 20px ${COLORS.accent},
        0 0 40px ${COLORS.accent}44;
      line-height: 1;
    }
    
    .crt-score-goal {
      font-size: ${FONT.sm};
      color: ${COLORS.secondary};
      text-shadow: 0 0 6px ${COLORS.secondary};
      letter-spacing: 2px;
    }
    
    .crt-mult-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 2px solid ${COLORS.warning};
      border-radius: 2px;
      padding: ${SPACE.sm} ${SPACE.md};
      min-width: 70px;
      background: ${COLORS.warning}11;
    }
    
    .crt-mult-value {
      font-size: ${FONT.xl};
      color: ${COLORS.warning};
      text-shadow: 0 0 15px ${COLORS.warning};
      line-height: 1;
    }
    
    .crt-mult-label {
      font-size: ${FONT.xs};
      color: ${COLORS.warning}cc;
      letter-spacing: 2px;
    }
    
    .crt-recent-row {
      display: flex;
      align-items: center;
      gap: ${SPACE.md};
      width: 100%;
      padding: ${SPACE.sm} ${SPACE.md};
      background: ${COLORS.bgDark}88;
      border: 1px solid ${COLORS.primary}22;
      border-radius: 2px;
      margin-bottom: ${SPACE.md};
      overflow-x: auto;
    }
    
    .crt-recent-label {
      font-size: ${FONT.sm};
      color: ${COLORS.secondary};
      text-shadow: 0 0 6px ${COLORS.secondary};
      flex-shrink: 0;
      letter-spacing: 2px;
    }
    
    .crt-recent-orbs {
      display: flex;
      gap: ${SPACE.sm};
      flex-wrap: nowrap;
    }
    
    .crt-recent-orb {
      font-size: ${FONT.sm};
      flex-shrink: 0;
      padding: 2px 6px;
      background: ${COLORS.bgDark};
      border-radius: 2px;
      border: 1px solid currentColor;
      opacity: 0.8;
    }
    
    /* ===== PULL BUTTON AREA ===== */
    .crt-pull-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: ${SPACE.md} 0;
    }
    
    /* PULL BUTTON - NO SIZE CHANGE on press */
    .crt-pull-btn {
      font-family: 'VT323', 'Courier New', monospace;
      width: 160px;
      height: 160px;
      border-radius: 50%;
      background: 
        radial-gradient(circle at 35% 35%, ${COLORS.bgLight} 0%, ${COLORS.bgDark} 50%),
        radial-gradient(circle at center, ${COLORS.primary}11 0%, transparent 70%);
      border: 3px solid ${COLORS.primary};
      color: ${COLORS.primary};
      font-size: ${FONT.xl};
      cursor: pointer;
      text-shadow: 0 0 15px ${COLORS.primary};
      box-shadow: 
        0 0 30px ${COLORS.primary}33,
        inset 0 0 50px ${COLORS.primary}11,
        0 4px 15px rgba(0,0,0,0.5);
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: ${SPACE.sm};
      transition: box-shadow 0.1s ease, background 0.1s ease;
      position: relative;
    }
    
    .crt-pull-btn::before {
      content: '';
      position: absolute;
      top: 8px;
      left: 8px;
      right: 8px;
      bottom: 8px;
      border-radius: 50%;
      border: 1px solid ${COLORS.primary}44;
    }
    
    /* FIXED: No scale transform on active */
    .crt-pull-btn:active {
      box-shadow: 
        0 0 50px ${COLORS.primary}55,
        inset 0 0 60px ${COLORS.primary}22,
        0 2px 8px rgba(0,0,0,0.4);
      background: 
        radial-gradient(circle at 35% 35%, ${COLORS.bgLight} 0%, ${COLORS.bgDark} 50%),
        radial-gradient(circle at center, ${COLORS.primary}22 0%, transparent 70%);
    }
    
    .crt-pull-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    
    .crt-pull-text {
      font-size: ${FONT.xl};
      font-weight: bold;
      letter-spacing: 4px;
    }
    
    .crt-pull-stats {
      font-size: ${FONT.md};
      display: flex;
      gap: ${SPACE.md};
    }
    
    .crt-pull-orb-count {
      color: ${COLORS.accent};
      text-shadow: 0 0 8px ${COLORS.accent};
    }
    
    .crt-pull-health {
      color: ${COLORS.success};
      text-shadow: 0 0 8px ${COLORS.success};
    }
    
    /* ===== LAST ORB DISPLAY ===== */
    .crt-last-orb {
      font-size: ${FONT.xl};
      margin: ${SPACE.md} 0;
      min-height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: ${SPACE.sm} ${SPACE.lg};
      background: ${COLORS.bgDark}cc;
      border-radius: 2px;
      border: 1px solid ${COLORS.primary}33;
    }
    
    .crt-last-orb-empty {
      color: ${COLORS.textMuted};
      font-size: ${FONT.sm};
    }
    
    /* ===== CIRCULAR ORB DISPLAY ===== */
    .crt-orb-circular {
      position: relative;
      width: 120px;
      height: 120px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .crt-orb-glow-outer {
      position: absolute;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: radial-gradient(circle at center, var(--orb-color)22 0%, transparent 70%);
      filter: blur(15px);
      animation: orbPulseOuter 2s ease-in-out infinite;
    }
    
    .crt-orb-ring {
      position: absolute;
      width: 90%;
      height: 90%;
      border-radius: 50%;
      border: 3px solid var(--orb-color);
      box-shadow: 
        0 0 20px var(--orb-color),
        0 0 40px var(--orb-color)66,
        inset 0 0 20px var(--orb-color)33;
      animation: orbPulseRing 2s ease-in-out infinite;
    }
    
    .crt-orb-inner {
      position: absolute;
      width: 70%;
      height: 70%;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, var(--orb-color)44 0%, var(--orb-color)11 50%, transparent 70%);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .crt-orb-icon {
      width: 45%;
      height: 45%;
      color: var(--orb-color);
      filter: drop-shadow(0 0 8px var(--orb-color));
    }
    
    .crt-orb-icon svg {
      width: 100%;
      height: 100%;
    }
    
    /* Particle effects */
    .crt-orb-particles {
      position: absolute;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    
    .crt-orb-particle {
      position: absolute;
      width: 4px;
      height: 4px;
      background: var(--orb-color);
      border-radius: 50%;
      box-shadow: 0 0 6px var(--orb-color);
      animation: orbParticleFloat 3s ease-in-out infinite;
    }
    
    .crt-orb-particle:nth-child(1) { top: 10%; left: 20%; animation-delay: 0s; }
    .crt-orb-particle:nth-child(2) { top: 15%; right: 15%; animation-delay: 0.5s; }
    .crt-orb-particle:nth-child(3) { bottom: 20%; left: 10%; animation-delay: 1s; }
    .crt-orb-particle:nth-child(4) { bottom: 10%; right: 20%; animation-delay: 1.5s; }
    .crt-orb-particle:nth-child(5) { top: 50%; left: 5%; animation-delay: 0.7s; }
    .crt-orb-particle:nth-child(6) { top: 50%; right: 5%; animation-delay: 1.2s; }
    
    @keyframes orbPulseOuter {
      0%, 100% { opacity: 0.6; transform: scale(1); }
      50% { opacity: 0.9; transform: scale(1.1); }
    }
    
    @keyframes orbPulseRing {
      0%, 100% { opacity: 0.8; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.02); }
    }
    
    @keyframes orbParticleFloat {
      0%, 100% { 
        opacity: 0.4; 
        transform: translate(0, 0) scale(0.8); 
      }
      25% { 
        opacity: 1; 
        transform: translate(5px, -8px) scale(1.2); 
      }
      50% { 
        opacity: 0.6; 
        transform: translate(-3px, -12px) scale(1); 
      }
      75% { 
        opacity: 0.9; 
        transform: translate(8px, -5px) scale(1.1); 
      }
    }
    
    /* Orb reveal animation */
    .crt-orb-reveal {
      animation: orbReveal 0.4s ease-out;
    }
    
    @keyframes orbReveal {
      0% {
        opacity: 0;
        transform: scale(0.3);
        filter: brightness(3);
      }
      50% {
        opacity: 1;
        transform: scale(1.15);
        filter: brightness(1.5);
      }
      100% {
        opacity: 1;
        transform: scale(1);
        filter: brightness(1);
      }
    }
    
    /* Bomb shake effect */
    .crt-orb-shake {
      animation: orbShake 0.5s ease-out;
    }
    
    @keyframes orbShake {
      0%, 100% { transform: translateX(0); }
      10% { transform: translateX(-8px) rotate(-3deg); }
      20% { transform: translateX(8px) rotate(3deg); }
      30% { transform: translateX(-6px) rotate(-2deg); }
      40% { transform: translateX(6px) rotate(2deg); }
      50% { transform: translateX(-4px) rotate(-1deg); }
      60% { transform: translateX(4px) rotate(1deg); }
      70% { transform: translateX(-2px); }
      80% { transform: translateX(2px); }
    }
    
    /* Orb display container */
    .crt-orb-display-area {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 160px;
      margin: ${SPACE.sm} 0;
    }
    
    .crt-orb-value {
      font-size: ${FONT.lg};
      margin-top: ${SPACE.sm};
      text-shadow: 0 0 10px currentColor;
      letter-spacing: 2px;
    }
    
    /* Small orbs for recent history */
    .crt-orb-small {
      position: relative;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    
    .crt-orb-small-ring {
      position: absolute;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      border: 2px solid var(--orb-color);
      box-shadow: 
        0 0 8px var(--orb-color),
        inset 0 0 8px var(--orb-color)33;
      background: radial-gradient(circle at 30% 30%, var(--orb-color)22 0%, transparent 60%);
    }
    
    .crt-orb-small-icon {
      position: relative;
      width: 16px;
      height: 16px;
      color: var(--orb-color);
      filter: drop-shadow(0 0 4px var(--orb-color));
    }
    
    .crt-orb-small-icon svg {
      width: 100%;
      height: 100%;
    }
    
    /* Bag contents with small orbs */
    .crt-bag-orb-item {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      background: ${COLORS.bgDark};
      border-radius: 4px;
      border: 1px solid var(--orb-color)44;
    }
    
    .crt-bag-orb-count {
      font-size: ${FONT.sm};
      color: var(--orb-color);
      text-shadow: 0 0 4px var(--orb-color);
    }
    
    /* ===== BAG CONTENTS ===== */
    .crt-bag-contents {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: ${SPACE.sm};
      width: 100%;
      padding: ${SPACE.md};
      background: ${COLORS.bgDark}88;
      border: 1px solid ${COLORS.primary}22;
      border-radius: 2px;
      margin-top: ${SPACE.md};
    }
    
    .crt-bag-item {
      font-size: ${FONT.xs};
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 3px 8px;
      background: ${COLORS.bgDark};
      border-radius: 2px;
      border: 1px solid currentColor;
      opacity: 0.8;
    }
    
    .crt-bag-count {
      font-size: ${FONT.xs};
      color: ${COLORS.textMuted};
    }
    
    /* ===== GAME OVER SCREEN ===== */
    .crt-game-over {
      text-align: center;
      padding: ${SPACE.lg};
    }
    
    .crt-game-over-title {
      font-size: ${FONT.xl};
      color: ${COLORS.danger};
      text-shadow: 
        0 0 25px ${COLORS.danger},
        3px 0 0 ${COLORS.glitchCyan}44,
        -3px 0 0 ${COLORS.glitchRed}44;
      letter-spacing: 6px;
      margin-bottom: ${SPACE.lg};
      animation: warningPulse 0.8s infinite;
    }
    
    .crt-final-stats {
      background: ${COLORS.bgDark}cc;
      border: 1px solid ${COLORS.primary}44;
      border-radius: 2px;
      padding: ${SPACE.lg};
      margin: ${SPACE.lg} 0;
      text-align: left;
    }
    
    .crt-final-stat-row {
      display: flex;
      justify-content: space-between;
      padding: ${SPACE.sm} 0;
      border-bottom: 1px dashed ${COLORS.primary}22;
      font-size: ${FONT.md};
    }
    
    .crt-final-stat-row:last-child {
      border-bottom: none;
    }
    
    .crt-final-stat-label {
      color: ${COLORS.secondary};
    }
    
    .crt-final-stat-label::before {
      content: '> ';
      color: ${COLORS.primary};
    }
    
    .crt-final-stat-value {
      color: ${COLORS.primary};
      text-shadow: 0 0 8px ${COLORS.primary};
    }
    
    .crt-final-score {
      font-size: ${FONT.xxl};
      color: ${COLORS.moonrock};
      text-shadow: 
        0 0 25px ${COLORS.moonrock},
        0 0 50px ${COLORS.moonrock}44;
      margin: ${SPACE.md} 0;
    }
    
    /* ===== LEVEL COMPLETE ===== */
    .crt-level-complete-title {
      font-size: ${FONT.xl};
      color: ${COLORS.success};
      text-shadow: 
        0 0 20px ${COLORS.success},
        0 0 40px ${COLORS.success}44;
      letter-spacing: 4px;
      margin-bottom: ${SPACE.lg};
    }
    
    .crt-level-points {
      font-size: ${FONT.xxl};
      color: ${COLORS.accent};
      text-shadow: 
        0 0 20px ${COLORS.accent},
        0 0 40px ${COLORS.accent}44;
    }
    
    .crt-decision-info {
      font-size: ${FONT.md};
      margin: ${SPACE.lg} 0;
      padding: ${SPACE.md};
      background: ${COLORS.bgDark}88;
      border-radius: 2px;
      border: 1px solid ${COLORS.primary}33;
    }
    
    .crt-decision-row {
      display: flex;
      justify-content: space-between;
      padding: ${SPACE.sm} 0;
      border-bottom: 1px dashed ${COLORS.primary}22;
    }
    
    .crt-decision-row:last-child {
      border-bottom: none;
    }
    
    /* ===== TERMINAL OUTPUT EFFECT ===== */
    .crt-terminal-line {
      opacity: 0;
      animation: terminalFadeIn 0.05s ease-out forwards;
    }
    
    @keyframes terminalFadeIn {
      from {
        opacity: 0;
        transform: translateY(-2px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    /* ===== NUMBER SCRAMBLE EFFECT ===== */
    .scramble-text {
      display: inline-block;
    }
  `;
  
  container.appendChild(styleEl);
  
  // Create main structure
  const crtContainer = document.createElement('div');
  crtContainer.className = 'crt-container';
  crtContainer.innerHTML = `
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
  container.appendChild(crtContainer);
  
  const mainArea = crtContainer.querySelector('.crt-main');
  const headerRight = crtContainer.querySelector('.header-right');
  const footer = crtContainer.querySelector('.crt-footer');
  const flickerEl = crtContainer.querySelector('.crt-flicker');
  const glitchEl = crtContainer.querySelector('.crt-glitch');
  const interferenceEl = crtContainer.querySelector('.crt-interference');
  const noiseEl = crtContainer.querySelector('.crt-noise');
  
  // Start CRT effects
  startCRTEffects(flickerEl, glitchEl, interferenceEl, noiseEl);
  
  // Boot sequence
  let booted = false;
  let bootAbortController = null;
  
  function startCRTEffects(flickerEl, glitchEl, interferenceEl, noiseEl) {
    // Random flicker effect - more intense
    flickerTimeline = gsap.timeline({ repeat: -1 });
    flickerTimeline.to(flickerEl, {
      opacity: 0.06,
      duration: 0.03,
      ease: 'steps(1)',
    });
    flickerTimeline.to(flickerEl, {
      opacity: 0.02,
      duration: 0.08,
      ease: 'steps(1)',
    });
    flickerTimeline.to(flickerEl, {
      opacity: 0,
      duration: 1.5 + Math.random() * 2,
      ease: 'none',
    });
    flickerTimeline.to(flickerEl, {
      opacity: 0.1,
      duration: 0.02,
      ease: 'steps(1)',
    });
    flickerTimeline.to(flickerEl, {
      opacity: 0,
      duration: 0.3 + Math.random(),
      ease: 'none',
    });
    
    // Random interference line effect
    function triggerInterference() {
      const delay = 3000 + Math.random() * 8000;
      setTimeout(() => {
        if (!interferenceEl) return;
        const startY = Math.random() * 100;
        gsap.fromTo(interferenceEl,
          { top: `${startY}%`, opacity: 0 },
          { 
            top: `${startY + 20}%`,
            opacity: 0.6,
            duration: 0.15,
            ease: 'power2.out',
            onComplete: () => {
              gsap.to(interferenceEl, { opacity: 0, duration: 0.1 });
            }
          }
        );
        triggerInterference();
      }, delay);
    }
    triggerInterference();
    
    // Noise intensity variation
    noiseInterval = setInterval(() => {
      if (noiseEl) {
        const intensity = 0.02 + Math.random() * 0.04;
        noiseEl.style.opacity = intensity;
      }
    }, 100);
  }
  
  // Trigger a heavy glitch effect
  function triggerGlitch(element) {
    if (!element) return;
    element.classList.add('heavy-glitch');
    setTimeout(() => {
      element.classList.remove('heavy-glitch');
    }, 300);
  }
  
  // Scramble number effect
  function scrambleNumber(element, finalValue, duration = 500) {
    if (!element) return;
    const startTime = Date.now();
    const chars = '0123456789!@#$%';
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      if (progress >= 1) {
        clearInterval(interval);
        element.textContent = finalValue;
        return;
      }
      
      // Generate scrambled text
      let scrambled = '';
      const finalStr = String(finalValue);
      for (let i = 0; i < finalStr.length; i++) {
        if (Math.random() > progress) {
          scrambled += chars[Math.floor(Math.random() * chars.length)];
        } else {
          scrambled += finalStr[i];
        }
      }
      element.textContent = scrambled;
    }, 30);
  }
  
  function typeLine(element, text, speed = 15) {
    return new Promise(resolve => {
      let i = 0;
      const interval = setInterval(() => {
        if (i < text.length) {
          element.textContent += text[i];
          i++;
        } else {
          clearInterval(interval);
          resolve();
        }
      }, speed);
    });
  }
  
  function skipBoot() {
    if (booted) return;
    if (bootAbortController) {
      bootAbortController.abort();
    }
    booted = true;
    render(gameManager.getSnapshot());
  }
  
  async function showBootSequence() {
    bootAbortController = new AbortController();
    const signal = bootAbortController.signal;
    
    mainArea.innerHTML = `
      <div class="crt-boot-text"></div>
      <div class="crt-skip-hint" style="position: absolute; bottom: 20px; left: 0; right: 0; text-align: center;">
        [ TAP ANYWHERE TO SKIP ]
      </div>
    `;
    const bootText = mainArea.querySelector('.crt-boot-text');
    
    // Add click listener to skip
    const clickHandler = () => skipBoot();
    crtContainer.addEventListener('click', clickHandler, { once: true });
    
    const lines = [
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
    
    try {
      for (let i = 0; i < lines.length; i++) {
        if (signal.aborted) return;
        
        // Add terminal line effect
        await typeLine(bootText, lines[i], 8);
        if (signal.aborted) return;
        bootText.textContent += '\n';
        
        // Random glitch during boot
        if (Math.random() > 0.7) {
          triggerGlitch(mainArea);
        }
        
        await new Promise((r, reject) => {
          const timeout = setTimeout(r, 50);
          signal.addEventListener('abort', () => {
            clearTimeout(timeout);
            reject(new Error('aborted'));
          }, { once: true });
        });
      }
      
      if (signal.aborted) return;
      
      // Final dramatic pause with heavy glitch
      triggerGlitch(crtContainer.querySelector('.crt-screen'));
      
      await new Promise((r, reject) => {
        const timeout = setTimeout(r, 600);
        signal.addEventListener('abort', () => {
          clearTimeout(timeout);
          reject(new Error('aborted'));
        }, { once: true });
      });
      
      booted = true;
      crtContainer.removeEventListener('click', clickHandler);
      render(gameManager.getSnapshot());
    } catch (e) {
      crtContainer.removeEventListener('click', clickHandler);
    }
  }
  
  function renderHealth(health, max) {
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
  
  function getOrbDescription(orb) {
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
   * Render a circular glowing orb with icon
   * @param {Object} orb - The orb object with type and value
   * @param {boolean} isNew - Whether this is a freshly drawn orb (triggers animation)
   * @returns {string} HTML for the circular orb
   */
  function renderCircularOrb(orb, isNew = false) {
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
   * Render a small orb for recent history display
   * @param {Object} orb - The orb object
   * @returns {string} HTML for small orb
   */
  function renderSmallOrb(orb) {
    const color = ORB_COLORS[orb.type];
    const icon = ORB_ICONS[orb.type] || '';
    
    return `
      <div class="crt-orb-small" style="--orb-color: ${color};">
        <div class="crt-orb-small-ring"></div>
        <div class="crt-orb-small-icon">${icon}</div>
      </div>
    `;
  }
  
  function renderRoundStart(snapshot) {
    const { game, actions } = snapshot;
    const nextRound = game.round + 1;
    
    mainArea.innerHTML = `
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
    
    // Scramble the moon rocks value
    scrambleNumber(mainArea.querySelector('#mr-value'), game.moonRocks, 400);
    
    const startBtn = mainArea.querySelector('#btn-start');
    startBtn?.addEventListener('click', () => {
      if (actions.startRound) {
        triggerGlitch(mainArea);
        gameManager.doStartRound();
      }
    });
    
    headerRight.textContent = `${game.moonRocks} MR`;
    footer.textContent = actions.startRound ? '> TAP_TO_BEGIN' : '> ERROR: INSUFFICIENT_ROCKS';
  }
  
  function renderLevelActive(snapshot) {
    const { game, level, actions, lastDrawnOrb, lastOutcome, drawnOrbsHistory } = snapshot;
    
    // Build recent orbs display (last 5) using small circular orbs
    const recentOrbs = (drawnOrbsHistory || []).slice(-5);
    const recentOrbsHtml = recentOrbs.length > 0 
      ? recentOrbs.map(orb => renderSmallOrb(orb)).join('')
      : `<span style="color: ${COLORS.textMuted};">EMPTY</span>`;
    
    // Build last drawn orb display using circular orb
    let lastOrbHtml = '';
    if (lastDrawnOrb) {
      lastOrbHtml = renderCircularOrb(lastDrawnOrb, true);
    } else {
      lastOrbHtml = `
        <div class="crt-orb-display-area">
          <div class="crt-orb-circular" style="--orb-color: ${COLORS.textMuted}; opacity: 0.3;">
            <div class="crt-orb-ring"></div>
            <div class="crt-orb-inner"></div>
          </div>
          <div class="crt-orb-value" style="color: ${COLORS.textMuted};">AWAITING DRAW</div>
        </div>
      `;
    }
    
    // Build bag contents display with small orbs
    const bagContents = level?.bagContents || {};
    const bagItemsHtml = Object.entries(bagContents)
      .filter(([_, count]) => count > 0)
      .map(([type, count]) => {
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
      }).join('');
    
    mainArea.innerHTML = `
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
    
    // Forfeit button handler
    const cashoutBtn = mainArea.querySelector('#btn-cashout-early');
    cashoutBtn?.addEventListener('click', () => {
      triggerGlitch(mainArea);
      gameManager.doForfeitLevel();
    });
    
    // Draw orb button handler
    const drawBtn = mainArea.querySelector('#btn-draw');
    drawBtn?.addEventListener('click', () => {
      if (actions.drawOrb) {
        triggerGlitch(drawBtn);
        gameManager.doDrawOrb();
      }
    });
    
    headerRight.textContent = `L${game.level} R${game.round}`;
    footer.textContent = `${game.moonRocks} MR // ${game.glitchChips || 0} GC`;
    
    // Animate last orb reveal with glitch
    if (lastDrawnOrb) {
      // Extra glitch for bombs
      if (lastDrawnOrb.type === OrbType.BOMB) {
        triggerGlitch(mainArea);
      }
      
      // Scramble the score
      scrambleNumber(mainArea.querySelector('#score-display'), level?.points || 0, 300);
    }
  }
  
  function renderLevelComplete(snapshot) {
    const { game, level, actions } = snapshot;
    const points = level?.points || game.points || 0;
    const isMaxLevel = game.level >= 7;
    
    mainArea.innerHTML = `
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
    
    // Scramble points display
    scrambleNumber(mainArea.querySelector('#points-display'), points, 600);
    
    const continueBtn = mainArea.querySelector('#btn-continue');
    const cashoutBtn = mainArea.querySelector('#btn-cashout');
    
    continueBtn?.addEventListener('click', () => {
      if (actions.continueLevel) {
        triggerGlitch(mainArea);
        gameManager.doContinueToNextLevel();
      }
    });
    
    cashoutBtn?.addEventListener('click', () => {
      triggerGlitch(mainArea);
      gameManager.doCashOut();
    });
    
    headerRight.textContent = `${game.moonRocks} MR`;
    footer.textContent = isMaxLevel ? '> MAX_LEVEL_REACHED' : '> SELECT_ACTION';
    
    // Victory glitch animation
    triggerGlitch(mainArea);
  }
  
  function renderShop(snapshot) {
    const { game, shop, actions } = snapshot;
    
    // Group items by tier
    const tierOrder = [ShopTier.COMMON, ShopTier.RARE, ShopTier.COSMIC];
    const tierNames = {
      [ShopTier.COMMON]: 'COMMON',
      [ShopTier.RARE]: 'RARE',
      [ShopTier.COSMIC]: 'COSMIC'
    };
    
    let itemsHtml = '';
    tierOrder.forEach(tier => {
      const tierItems = (shop?.items || []).filter(item => item.tier === tier);
      if (tierItems.length === 0) return;
      
      const tierColor = TIER_COLORS[tier];
      itemsHtml += `<div class="crt-shop-tier-header" style="grid-column: 1 / -1; color: ${tierColor}; border-color: ${tierColor}44;">> ${tierNames[tier]}</div>`;
      
      tierItems.forEach(item => {
        const orbColor = ORB_COLORS[item.orb.type];
        const orbIcon = ORB_ICONS[item.orb.type] || '';
        const desc = getOrbDescription(item.orb);
        const price = item.currentPrice || item.currentCost;
        const disabled = !item.affordable ? 'disabled' : '';
        
        itemsHtml += `
          <div class="crt-shop-item ${disabled}" data-item-id="${item.id}" style="border-color: ${tierColor}55; color: ${tierColor};">
            <div class="crt-shop-item-orb">
              <div class="crt-orb-small" style="--orb-color: ${orbColor}; width: 40px; height: 40px;">
                <div class="crt-orb-small-ring"></div>
                <div class="crt-orb-small-icon" style="width: 20px; height: 20px;">${orbIcon}</div>
              </div>
            </div>
            <div class="crt-shop-item-desc" style="color: ${orbColor};">
              ${desc}
            </div>
            <div class="crt-shop-item-price">${price} GC</div>
          </div>
        `;
      });
    });
    
    mainArea.innerHTML = `
      <div class="crt-title crt-text glitch-text" data-text="ORB_SHOP">ORB_SHOP</div>
      
      <div style="text-align: center; margin-bottom: ${SPACE.md};">
        <span class="crt-label">> AVAILABLE_CHIPS</span>
        <div style="font-size: ${FONT.xl}; color: ${COLORS.currency}; text-shadow: 0 0 15px ${COLORS.currency}; margin-top: ${SPACE.xs};" id="chips-display">
          ${shop?.glitchChips || 0}
        </div>
      </div>
      
      <div class="crt-shop-grid">
        ${itemsHtml}
      </div>
      
      <div class="crt-actions">
        <button class="crt-btn crt-btn-primary" id="btn-exit-shop">
          START_LEVEL_${game.level}
        </button>
      </div>
    `;
    
    // Scramble chips display
    scrambleNumber(mainArea.querySelector('#chips-display'), shop?.glitchChips || 0, 400);
    
    // Add click handlers for shop items - NO SIZE CHANGE
    mainArea.querySelectorAll('.crt-shop-item:not(.disabled)').forEach(el => {
      el.addEventListener('click', () => {
        const itemId = el.dataset.itemId;
        const result = gameManager.doPurchaseItem(itemId);
        if (result.success) {
          triggerGlitch(el);
        }
      });
    });
    
    const exitBtn = mainArea.querySelector('#btn-exit-shop');
    exitBtn?.addEventListener('click', () => {
      triggerGlitch(mainArea);
      gameManager.doExitShop();
    });
    
    headerRight.textContent = `L${game.level} R${game.round}`;
    footer.textContent = `${game.moonRocks} MR // BUY_ORBS_FOR_BAG`;
  }
  
  function renderGameOver(snapshot) {
    const { game, finalScore } = snapshot;
    const finalRocks = finalScore?.finalMoonRocks || game.moonRocks;
    
    mainArea.innerHTML = `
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
    
    // Scramble final score
    scrambleNumber(mainArea.querySelector('#final-score'), finalRocks, 800);
    
    const newGameBtn = mainArea.querySelector('#btn-newgame');
    newGameBtn?.addEventListener('click', () => {
      triggerGlitch(crtContainer.querySelector('.crt-screen'));
      booted = false;
      gameManager.doNewGame();
      showBootSequence();
    });
    
    headerRight.textContent = 'OFFLINE';
    footer.textContent = '> REBOOT_TO_CONTINUE';
    
    // Heavy glitch on game over
    triggerGlitch(mainArea);
  }
  
  function render(snapshot) {
    if (!booted) return;
    
    const { game } = snapshot;
    
    switch (game.phase) {
      case Phase.ROUND_START:
        renderRoundStart(snapshot);
        break;
      case Phase.LEVEL_ACTIVE:
        renderLevelActive(snapshot);
        break;
      case Phase.LEVEL_COMPLETE:
        renderLevelComplete(snapshot);
        break;
      case Phase.SHOP:
        renderShop(snapshot);
        break;
      case Phase.GAME_OVER:
        renderGameOver(snapshot);
        break;
    }
  }
  
  // Subscribe to game state
  unsubscribe = gameManager.subscribe(render);
  
  // Start boot sequence
  showBootSequence();
  
  // Cleanup function
  return function cleanup() {
    if (unsubscribe) unsubscribe();
    if (flickerTimeline) flickerTimeline.kill();
    if (glitchTimeline) glitchTimeline.kill();
    if (noiseInterval) clearInterval(noiseInterval);
    styleEl.remove();
    crtContainer.remove();
  };
}
