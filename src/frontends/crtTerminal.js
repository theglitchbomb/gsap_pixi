// CRT Terminal Frontend for Glitch Bomb
// Old school CRT monitor aesthetic with green/blue phosphor glow

import gsap from 'gsap';
import { gameManager, Phase, OrbType, OutcomeStatus, MILESTONES, MAX_HEALTH, SHOP_ITEMS, ShopTier } from '../gameStateManager.js';

// CRT Color Palette - Consistent naming and usage
const COLORS = {
  // Primary colors
  primary: '#00ffaa',      // Main terminal green - used for primary actions & text
  secondary: '#0088ff',    // Blue phosphor - used for labels and secondary info
  accent: '#00ffff',       // Cyan - used for points and highlights
  
  // Status colors
  success: '#00ff66',      // Bright green - health and wins
  warning: '#ffaa00',      // Amber - multipliers and warnings
  danger: '#ff3344',       // Red - bombs and errors
  
  // Special colors
  currency: '#ff44ff',     // Magenta - glitch chips
  moonrock: '#aaccff',     // Light blue-white - moon rocks
  
  // Background
  bgDark: '#001108',       // Darkest background
  bgMid: '#001a0d',        // Mid background
  bgLight: '#0a2a1a',      // Lighter accent background
  
  // Text
  textPrimary: '#00ffaa',
  textMuted: '#00aa7788',
};

// ASCII representations for orbs - cleaner, more distinct symbols
const ORB_ASCII = {
  [OrbType.POINT]: '[ P ]',
  [OrbType.BOMB]: '[ ! ]',
  [OrbType.HEALTH]: '[ + ]',
  [OrbType.MULTIPLIER]: '[ x ]',
  [OrbType.POINTS_PER_ANYORB]: '[ # ]',
  [OrbType.POINTS_PER_BOMBPULLED]: '[ @ ]',
  [OrbType.GLITCH_CHIPS]: '[ $ ]',
  [OrbType.MOONROCKS]: '[ M ]',
};

// Orb colors - using consistent color palette
const ORB_COLORS = {
  [OrbType.POINT]: COLORS.accent,
  [OrbType.BOMB]: COLORS.danger,
  [OrbType.HEALTH]: COLORS.success,
  [OrbType.MULTIPLIER]: COLORS.warning,
  [OrbType.POINTS_PER_ANYORB]: COLORS.secondary,
  [OrbType.POINTS_PER_BOMBPULLED]: COLORS.primary,
  [OrbType.GLITCH_CHIPS]: COLORS.currency,
  [OrbType.MOONROCKS]: COLORS.moonrock,
};

// Tier colors - clear visual hierarchy
const TIER_COLORS = {
  [ShopTier.COMMON]: COLORS.primary,
  [ShopTier.RARE]: COLORS.secondary,
  [ShopTier.COSMIC]: COLORS.currency,
};

// Typography scale - consistent sizing
const FONT = {
  xs: '12px',
  sm: '14px',
  md: '18px',
  lg: '24px',
  xl: '32px',
  xxl: '42px',
};

// Spacing scale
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
  let scanLineTimeline = null;
  
  // Create styles - Mobile-first design with large touch targets
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=VT323&display=swap');
    
    /* ===== BASE CONTAINER ===== */
    .crt-container {
      font-family: 'VT323', 'Courier New', monospace;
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
      background: linear-gradient(160deg, ${COLORS.bgMid} 0%, ${COLORS.bgDark} 50%, ${COLORS.bgLight}22 100%);
      border: 2px solid ${COLORS.primary}44;
      border-radius: 8px;
      box-shadow: 
        inset 0 0 60px ${COLORS.primary}08,
        inset 0 2px 0 ${COLORS.primary}11,
        0 0 30px ${COLORS.primary}22;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    
    /* ===== CRT EFFECTS ===== */
    .crt-scanlines {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: repeating-linear-gradient(
        0deg,
        transparent 0px,
        transparent 2px,
        rgba(0, 0, 0, 0.15) 2px,
        rgba(0, 0, 0, 0.15) 4px
      );
      pointer-events: none;
      z-index: 100;
    }
    
    .crt-flicker {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: ${COLORS.primary}03;
      pointer-events: none;
      z-index: 99;
    }
    
    .crt-curvature {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%);
      pointer-events: none;
      z-index: 98;
    }
    
    /* ===== HEADER ===== */
    .crt-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: ${SPACE.sm} ${SPACE.md};
      border-bottom: 1px solid ${COLORS.primary}33;
      background: linear-gradient(180deg, ${COLORS.bgLight}44 0%, transparent 100%);
      color: ${COLORS.primary};
      font-size: ${FONT.md};
      text-shadow: 0 0 8px ${COLORS.primary};
      flex-shrink: 0;
      letter-spacing: 2px;
    }
    
    .crt-header .header-left {
      font-weight: bold;
    }
    
    .crt-header .header-right {
      color: ${COLORS.moonrock};
      text-shadow: 0 0 8px ${COLORS.moonrock};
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
      text-shadow: 0 0 6px ${COLORS.primary}, 0 0 12px ${COLORS.primary}44;
      font-size: ${FONT.lg};
      line-height: 1.4;
    }
    
    .crt-text-sm {
      font-size: ${FONT.md};
    }
    
    .crt-prompt {
      color: ${COLORS.secondary};
      text-shadow: 0 0 6px ${COLORS.secondary};
    }
    
    .crt-label {
      font-size: ${FONT.sm};
      color: ${COLORS.secondary};
      text-shadow: 0 0 4px ${COLORS.secondary};
      text-transform: uppercase;
      letter-spacing: 2px;
    }
    
    .crt-value {
      font-size: ${FONT.xl};
      color: ${COLORS.primary};
      text-shadow: 0 0 10px ${COLORS.primary};
    }
    
    /* ===== BUTTONS ===== */
    .crt-btn {
      font-family: 'VT323', 'Courier New', monospace;
      background: linear-gradient(180deg, ${COLORS.bgLight}66 0%, ${COLORS.bgDark} 100%);
      border: 2px solid ${COLORS.primary};
      border-radius: 4px;
      color: ${COLORS.primary};
      padding: ${SPACE.lg} ${SPACE.xl};
      font-size: ${FONT.lg};
      letter-spacing: 2px;
      cursor: pointer;
      text-shadow: 0 0 6px ${COLORS.primary};
      box-shadow: 
        0 0 12px ${COLORS.primary}44,
        inset 0 1px 0 ${COLORS.primary}22,
        inset 0 0 20px ${COLORS.primary}11;
      transition: all 0.15s ease;
      margin: ${SPACE.sm};
      min-height: 56px;
      min-width: 180px;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      position: relative;
      overflow: hidden;
    }
    
    .crt-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, ${COLORS.primary}22, transparent);
      transition: left 0.4s ease;
    }
    
    .crt-btn:hover::before,
    .crt-btn:focus::before {
      left: 100%;
    }
    
    .crt-btn:active {
      background: ${COLORS.primary}22;
      box-shadow: 
        0 0 20px ${COLORS.primary}66,
        inset 0 0 30px ${COLORS.primary}33;
      transform: scale(0.97);
    }
    
    .crt-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
      box-shadow: none;
    }
    
    .crt-btn:disabled::before {
      display: none;
    }
    
    .crt-btn-primary {
      border-color: ${COLORS.accent};
      color: ${COLORS.accent};
      text-shadow: 0 0 8px ${COLORS.accent};
      box-shadow: 
        0 0 15px ${COLORS.accent}44,
        inset 0 0 25px ${COLORS.accent}11;
    }
    
    .crt-btn-primary:active {
      background: ${COLORS.accent}22;
      box-shadow: 0 0 25px ${COLORS.accent}66;
    }
    
    .crt-btn-success {
      border-color: ${COLORS.success};
      color: ${COLORS.success};
      text-shadow: 0 0 8px ${COLORS.success};
      box-shadow: 
        0 0 15px ${COLORS.success}44,
        inset 0 0 25px ${COLORS.success}11;
    }
    
    .crt-btn-success:active {
      background: ${COLORS.success}22;
    }
    
    .crt-btn-danger {
      border-color: ${COLORS.danger};
      color: ${COLORS.danger};
      text-shadow: 0 0 8px ${COLORS.danger};
      box-shadow: 
        0 0 15px ${COLORS.danger}44,
        inset 0 0 25px ${COLORS.danger}11;
    }
    
    .crt-btn-danger:active {
      background: ${COLORS.danger}22;
    }
    
    .crt-btn-secondary {
      border-color: ${COLORS.secondary};
      color: ${COLORS.secondary};
      text-shadow: 0 0 8px ${COLORS.secondary};
      box-shadow: 
        0 0 15px ${COLORS.secondary}44,
        inset 0 0 25px ${COLORS.secondary}11;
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
      background: ${COLORS.bgDark}88;
      border: 1px solid ${COLORS.primary}22;
      border-radius: 4px;
      position: relative;
    }
    
    .crt-stat::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, ${COLORS.primary}44, transparent);
    }
    
    .crt-stat-label {
      font-size: ${FONT.sm};
      color: ${COLORS.secondary};
      text-shadow: 0 0 4px ${COLORS.secondary};
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: ${SPACE.xs};
    }
    
    .crt-stat-value {
      font-size: ${FONT.xl};
      color: ${COLORS.primary};
      text-shadow: 0 0 10px ${COLORS.primary};
    }
    
    /* ===== HEALTH DISPLAY ===== */
    .crt-health {
      display: flex;
      justify-content: center;
      gap: ${SPACE.sm};
      font-size: ${FONT.lg};
      flex-wrap: wrap;
    }
    
    .crt-heart {
      color: ${COLORS.success};
      text-shadow: 0 0 10px ${COLORS.success};
      transition: all 0.2s ease;
    }
    
    .crt-heart-empty {
      color: ${COLORS.success}33;
      text-shadow: none;
    }
    
    /* ===== PROGRESS BAR ===== */
    .crt-progress {
      width: 100%;
      max-width: 100%;
      height: 24px;
      background: ${COLORS.bgDark};
      border: 1px solid ${COLORS.primary}44;
      border-radius: 2px;
      position: relative;
      margin: ${SPACE.md} 0;
      overflow: hidden;
    }
    
    .crt-progress-bar {
      height: 100%;
      background: linear-gradient(90deg, ${COLORS.primary}cc, ${COLORS.accent});
      box-shadow: 0 0 12px ${COLORS.primary}88;
      transition: width 0.3s ease;
      position: relative;
    }
    
    .crt-progress-bar::after {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      width: 4px;
      height: 100%;
      background: ${COLORS.accent};
      box-shadow: 0 0 8px ${COLORS.accent};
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
      letter-spacing: 1px;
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
    
    /* ===== SHOP ===== */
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
      background: ${COLORS.bgDark}88;
      border: 1px solid ${COLORS.primary}33;
      border-radius: 4px;
      padding: ${SPACE.md} ${SPACE.sm};
      text-align: center;
      cursor: pointer;
      touch-action: manipulation;
      min-height: 90px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      -webkit-tap-highlight-color: transparent;
      transition: all 0.15s ease;
    }
    
    .crt-shop-item:hover:not(.disabled) {
      border-color: ${COLORS.primary}88;
      background: ${COLORS.primary}11;
    }
    
    .crt-shop-item:active:not(.disabled) {
      background: ${COLORS.primary}22;
      transform: scale(0.98);
    }
    
    .crt-shop-item.disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
    
    .crt-shop-item-orb {
      font-size: ${FONT.lg};
      margin-bottom: ${SPACE.xs};
    }
    
    .crt-shop-item-desc {
      font-size: ${FONT.sm};
      margin-bottom: ${SPACE.xs};
    }
    
    .crt-shop-item-price {
      font-size: ${FONT.md};
      color: ${COLORS.currency};
      text-shadow: 0 0 6px ${COLORS.currency};
      padding: ${SPACE.xs} ${SPACE.sm};
      background: ${COLORS.currency}11;
      border-radius: 2px;
    }
    
    /* ===== TITLES ===== */
    .crt-title {
      font-size: ${FONT.xl};
      margin-bottom: ${SPACE.md};
      text-align: center;
      letter-spacing: 4px;
      text-transform: uppercase;
    }
    
    .crt-title-lg {
      font-size: ${FONT.xxl};
    }
    
    .crt-subtitle {
      font-size: ${FONT.md};
      margin-bottom: ${SPACE.lg};
      text-align: center;
      color: ${COLORS.secondary};
      text-shadow: 0 0 6px ${COLORS.secondary};
      letter-spacing: 1px;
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
      text-shadow: 0 0 6px ${COLORS.primary};
      white-space: pre-wrap;
      text-align: left;
      width: 100%;
      max-width: 100%;
      padding: 0 ${SPACE.md};
      line-height: 1.6;
    }
    
    .crt-cursor {
      animation: blink 0.7s infinite;
    }
    
    @keyframes blink {
      0%, 50% { opacity: 1; }
      51%, 100% { opacity: 0; }
    }
    
    /* ===== ALERTS ===== */
    .crt-warning {
      color: ${COLORS.danger};
      text-shadow: 0 0 12px ${COLORS.danger};
      animation: warningPulse 0.5s infinite;
    }
    
    @keyframes warningPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.6; }
    }
    
    /* ===== FOOTER ===== */
    .crt-footer {
      padding: ${SPACE.sm} ${SPACE.md};
      border-top: 1px solid ${COLORS.primary}22;
      font-size: ${FONT.sm};
      color: ${COLORS.textMuted};
      text-align: center;
      flex-shrink: 0;
      letter-spacing: 1px;
      background: linear-gradient(0deg, ${COLORS.bgLight}22 0%, transparent 100%);
    }
    
    .crt-skip-hint {
      font-size: ${FONT.md};
      color: ${COLORS.textMuted};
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
    
    .crt-top-btn {
      font-family: 'VT323', 'Courier New', monospace;
      background: ${COLORS.bgDark}cc;
      border: 1px solid ${COLORS.danger}66;
      border-radius: 4px;
      color: ${COLORS.danger};
      padding: ${SPACE.sm} ${SPACE.md};
      font-size: ${FONT.sm};
      cursor: pointer;
      text-shadow: 0 0 6px ${COLORS.danger};
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 65px;
      letter-spacing: 1px;
      transition: all 0.15s ease;
    }
    
    .crt-top-btn:active {
      background: ${COLORS.danger}22;
      border-color: ${COLORS.danger};
    }
    
    .crt-score-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 1px solid ${COLORS.accent}44;
      border-radius: 4px;
      padding: ${SPACE.sm} ${SPACE.md};
      background: ${COLORS.bgDark}88;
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
      text-shadow: 0 0 15px ${COLORS.accent};
      line-height: 1;
    }
    
    .crt-score-goal {
      font-size: ${FONT.sm};
      color: ${COLORS.secondary};
      text-shadow: 0 0 4px ${COLORS.secondary};
      letter-spacing: 1px;
    }
    
    .crt-mult-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 2px solid ${COLORS.warning};
      border-radius: 4px;
      padding: ${SPACE.sm} ${SPACE.md};
      min-width: 65px;
      background: ${COLORS.warning}11;
    }
    
    .crt-mult-value {
      font-size: ${FONT.xl};
      color: ${COLORS.warning};
      text-shadow: 0 0 12px ${COLORS.warning};
      line-height: 1;
    }
    
    .crt-mult-label {
      font-size: ${FONT.xs};
      color: ${COLORS.warning}aa;
      letter-spacing: 1px;
    }
    
    .crt-recent-row {
      display: flex;
      align-items: center;
      gap: ${SPACE.md};
      width: 100%;
      padding: ${SPACE.sm} ${SPACE.md};
      background: ${COLORS.bgDark}66;
      border: 1px solid ${COLORS.primary}22;
      border-radius: 4px;
      margin-bottom: ${SPACE.md};
      overflow-x: auto;
    }
    
    .crt-recent-label {
      font-size: ${FONT.sm};
      color: ${COLORS.secondary};
      text-shadow: 0 0 4px ${COLORS.secondary};
      flex-shrink: 0;
      letter-spacing: 1px;
    }
    
    .crt-recent-orbs {
      display: flex;
      gap: ${SPACE.sm};
      flex-wrap: nowrap;
    }
    
    .crt-recent-orb {
      font-size: ${FONT.md};
      flex-shrink: 0;
      padding: 2px 4px;
      background: ${COLORS.bgDark}88;
      border-radius: 2px;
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
    
    .crt-pull-btn {
      font-family: 'VT323', 'Courier New', monospace;
      width: 180px;
      height: 180px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, ${COLORS.bgLight} 0%, ${COLORS.bgDark} 60%, ${COLORS.bgDark} 100%);
      border: 3px solid ${COLORS.primary};
      color: ${COLORS.primary};
      font-size: ${FONT.xl};
      cursor: pointer;
      text-shadow: 0 0 12px ${COLORS.primary};
      box-shadow: 
        0 0 25px ${COLORS.primary}44,
        inset 0 0 40px ${COLORS.primary}15,
        0 6px 20px rgba(0,0,0,0.4);
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: ${SPACE.sm};
      transition: all 0.15s ease;
      position: relative;
    }
    
    .crt-pull-btn::before {
      content: '';
      position: absolute;
      top: 6px;
      left: 6px;
      right: 6px;
      bottom: 6px;
      border-radius: 50%;
      border: 1px solid ${COLORS.primary}33;
    }
    
    .crt-pull-btn:active {
      transform: scale(0.95);
      box-shadow: 
        0 0 40px ${COLORS.primary}66,
        inset 0 0 50px ${COLORS.primary}25,
        0 2px 10px rgba(0,0,0,0.3);
    }
    
    .crt-pull-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
    
    .crt-pull-text {
      font-size: ${FONT.xl};
      font-weight: bold;
      letter-spacing: 2px;
    }
    
    .crt-pull-stats {
      font-size: ${FONT.md};
      display: flex;
      gap: ${SPACE.md};
    }
    
    .crt-pull-orb-count {
      color: ${COLORS.accent};
      text-shadow: 0 0 6px ${COLORS.accent};
    }
    
    .crt-pull-health {
      color: ${COLORS.success};
      text-shadow: 0 0 6px ${COLORS.success};
    }
    
    /* ===== LAST ORB DISPLAY ===== */
    .crt-last-orb {
      font-size: ${FONT.xl};
      margin: ${SPACE.md} 0;
      min-height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: ${SPACE.sm} ${SPACE.lg};
      background: ${COLORS.bgDark}88;
      border-radius: 4px;
      border: 1px solid ${COLORS.primary}22;
    }
    
    .crt-last-orb-empty {
      color: ${COLORS.textMuted};
      font-size: ${FONT.sm};
    }
    
    /* ===== BAG CONTENTS ===== */
    .crt-bag-contents {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: ${SPACE.sm};
      width: 100%;
      padding: ${SPACE.md};
      background: ${COLORS.bgDark}66;
      border: 1px solid ${COLORS.primary}22;
      border-radius: 4px;
      margin-top: ${SPACE.md};
    }
    
    .crt-bag-item {
      font-size: ${FONT.sm};
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 2px 6px;
      background: ${COLORS.bgDark};
      border-radius: 2px;
    }
    
    .crt-bag-count {
      font-size: ${FONT.sm};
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
      text-shadow: 0 0 20px ${COLORS.danger};
      letter-spacing: 4px;
      margin-bottom: ${SPACE.lg};
      animation: warningPulse 1s infinite;
    }
    
    .crt-final-stats {
      background: ${COLORS.bgDark}88;
      border: 1px solid ${COLORS.primary}33;
      border-radius: 4px;
      padding: ${SPACE.lg};
      margin: ${SPACE.lg} 0;
      text-align: left;
    }
    
    .crt-final-stat-row {
      display: flex;
      justify-content: space-between;
      padding: ${SPACE.sm} 0;
      border-bottom: 1px solid ${COLORS.primary}22;
      font-size: ${FONT.md};
    }
    
    .crt-final-stat-row:last-child {
      border-bottom: none;
    }
    
    .crt-final-stat-label {
      color: ${COLORS.secondary};
    }
    
    .crt-final-stat-value {
      color: ${COLORS.primary};
      text-shadow: 0 0 6px ${COLORS.primary};
    }
    
    .crt-final-score {
      font-size: ${FONT.xxl};
      color: ${COLORS.moonrock};
      text-shadow: 0 0 20px ${COLORS.moonrock};
      margin: ${SPACE.md} 0;
    }
    
    /* ===== LEVEL COMPLETE ===== */
    .crt-level-complete-title {
      font-size: ${FONT.xl};
      color: ${COLORS.success};
      text-shadow: 0 0 15px ${COLORS.success};
      letter-spacing: 3px;
      margin-bottom: ${SPACE.lg};
    }
    
    .crt-level-points {
      font-size: ${FONT.xxl};
      color: ${COLORS.accent};
      text-shadow: 0 0 15px ${COLORS.accent};
    }
    
    .crt-decision-info {
      font-size: ${FONT.md};
      margin: ${SPACE.lg} 0;
      padding: ${SPACE.md};
      background: ${COLORS.bgDark}66;
      border-radius: 4px;
      border: 1px solid ${COLORS.primary}22;
    }
    
    .crt-decision-row {
      display: flex;
      justify-content: space-between;
      padding: ${SPACE.sm} 0;
    }
  `;
  
  container.appendChild(styleEl);
  
  // Create main structure
  const crtContainer = document.createElement('div');
  crtContainer.className = 'crt-container';
  crtContainer.innerHTML = `
    <div class="crt-screen">
      <div class="crt-scanlines"></div>
      <div class="crt-flicker"></div>
      <div class="crt-curvature"></div>
      <div class="crt-header">
        <span class="header-left">GLITCH BOMB</span>
        <span class="header-right">1000 MR</span>
      </div>
      <div class="crt-content">
        <div class="crt-main"></div>
      </div>
      <div class="crt-footer">SYSTEM ONLINE</div>
    </div>
  `;
  container.appendChild(crtContainer);
  
  const mainArea = crtContainer.querySelector('.crt-main');
  const headerRight = crtContainer.querySelector('.header-right');
  const footer = crtContainer.querySelector('.crt-footer');
  const flickerEl = crtContainer.querySelector('.crt-flicker');
  
  // Start CRT effects
  startCRTEffects(flickerEl);
  
  // Boot sequence
  let booted = false;
  let bootAbortController = null;
  
  function startCRTEffects(flickerEl) {
    // Random flicker effect
    flickerTimeline = gsap.timeline({ repeat: -1 });
    flickerTimeline.to(flickerEl, {
      opacity: 0.05,
      duration: 0.05,
      ease: 'steps(1)',
    });
    flickerTimeline.to(flickerEl, {
      opacity: 0.02,
      duration: 0.1,
      ease: 'steps(1)',
    });
    flickerTimeline.to(flickerEl, {
      opacity: 0,
      duration: 2 + Math.random() * 3,
      ease: 'none',
    });
    flickerTimeline.to(flickerEl, {
      opacity: 0.08,
      duration: 0.02,
      ease: 'steps(1)',
    });
    flickerTimeline.to(flickerEl, {
      opacity: 0,
      duration: 0.5 + Math.random() * 2,
      ease: 'none',
    });
  }
  
  function typeLine(element, text, speed = 20) {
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
      '> INITIALIZING SYSTEM...',
      '> LOADING GLITCH_BOMB.EXE',
      '> MEMORY CHECK.......... OK',
      '> QUANTUM CORE.......... ONLINE',
      '> ORB MATRIX............ CALIBRATED',
      '> MOON ROCK RESERVES.... LOADED',
      '',
      '> SYSTEM READY_',
    ];
    
    try {
      for (const line of lines) {
        if (signal.aborted) return;
        await typeLine(bootText, line, 12);
        if (signal.aborted) return;
        bootText.textContent += '\n';
        await new Promise((r, reject) => {
          const timeout = setTimeout(r, 80);
          signal.addEventListener('abort', () => {
            clearTimeout(timeout);
            reject(new Error('aborted'));
          }, { once: true });
        });
      }
      
      if (signal.aborted) return;
      await new Promise((r, reject) => {
        const timeout = setTimeout(r, 400);
        signal.addEventListener('abort', () => {
          clearTimeout(timeout);
          reject(new Error('aborted'));
        }, { once: true });
      });
      
      booted = true;
      crtContainer.removeEventListener('click', clickHandler);
      render(gameManager.getSnapshot());
    } catch (e) {
      // Aborted - skip handled elsewhere
      crtContainer.removeEventListener('click', clickHandler);
    }
  }
  
  function renderHealth(health, max) {
    let html = '';
    for (let i = 0; i < max; i++) {
      if (i < health) {
        html += '<span class="crt-heart">[+]</span>';
      } else {
        html += '<span class="crt-heart crt-heart-empty">[+]</span>';
      }
    }
    return html;
  }
  
  function getOrbDescription(orb) {
    switch (orb.type) {
      case OrbType.POINT: return `+${orb.value} PTS`;
      case OrbType.BOMB: return `-${orb.value} HP`;
      case OrbType.HEALTH: return `+${orb.value} HP`;
      case OrbType.MULTIPLIER: return `+${orb.value}x MULT`;
      case OrbType.POINTS_PER_ANYORB: return `+${orb.value}/ORB`;
      case OrbType.POINTS_PER_BOMBPULLED: return `+${orb.value}/BOMB`;
      case OrbType.GLITCH_CHIPS: return `+${orb.value} CHIPS`;
      case OrbType.MOONROCKS: return `+${orb.value} ROCKS`;
      default: return '';
    }
  }
  
  function renderRoundStart(snapshot) {
    const { game, actions } = snapshot;
    const nextRound = game.round + 1;
    
    mainArea.innerHTML = `
      <div class="crt-title crt-title-lg crt-text">GLITCH BOMB</div>
      <div class="crt-subtitle">QUANTUM ORB EXTRACTION</div>
      
      <div class="crt-stats">
        <div class="crt-stat">
          <div class="crt-stat-label">MOON ROCKS</div>
          <div class="crt-stat-value" style="color: ${COLORS.moonrock}; text-shadow: 0 0 10px ${COLORS.moonrock};">${game.moonRocks}</div>
        </div>
        <div class="crt-stat">
          <div class="crt-stat-label">ROUND</div>
          <div class="crt-stat-value">${nextRound} / 5</div>
        </div>
      </div>
      
      <div class="crt-decision-info">
        <div class="crt-decision-row">
          <span class="crt-label">ENTRY COST</span>
          <span style="color: ${COLORS.moonrock}; text-shadow: 0 0 6px ${COLORS.moonrock};">10 ROCKS</span>
        </div>
      </div>
      
      <div class="crt-actions">
        <button class="crt-btn crt-btn-primary" id="btn-start" ${!actions.startRound ? 'disabled' : ''}>
          INITIATE ROUND
        </button>
      </div>
    `;
    
    const startBtn = mainArea.querySelector('#btn-start');
    startBtn?.addEventListener('click', () => {
      if (actions.startRound) {
        gsap.to(startBtn, { 
          scale: 0.95,
          duration: 0.1, 
          yoyo: true, 
          repeat: 1,
          ease: 'power2.out'
        });
        gameManager.doStartRound();
      }
    });
    
    headerRight.textContent = `${game.moonRocks} MR`;
    footer.textContent = actions.startRound ? 'TAP TO BEGIN' : 'INSUFFICIENT ROCKS';
  }
  
  function renderLevelActive(snapshot) {
    const { game, level, actions, lastDrawnOrb, lastOutcome, drawnOrbsHistory } = snapshot;
    
    // Build recent orbs display (last 5)
    const recentOrbs = (drawnOrbsHistory || []).slice(-5);
    const recentOrbsHtml = recentOrbs.length > 0 
      ? recentOrbs.map(orb => {
          const color = ORB_COLORS[orb.type];
          const ascii = ORB_ASCII[orb.type];
          return `<span class="crt-recent-orb" style="color: ${color}; text-shadow: 0 0 8px ${color};">${ascii}</span>`;
        }).join('')
      : `<span style="color: ${COLORS.textMuted};">NO ORBS DRAWN</span>`;
    
    // Build last drawn orb display
    let lastOrbHtml = '';
    if (lastDrawnOrb) {
      const color = ORB_COLORS[lastDrawnOrb.type];
      const ascii = ORB_ASCII[lastDrawnOrb.type];
      const desc = getOrbDescription(lastDrawnOrb);
      const extraClass = lastDrawnOrb.type === OrbType.BOMB ? 'crt-warning' : '';
      lastOrbHtml = `<span style="color: ${color}; text-shadow: 0 0 12px ${color};" class="${extraClass}">${ascii} ${desc}</span>`;
    } else {
      lastOrbHtml = `<span class="crt-last-orb-empty">DRAW TO BEGIN</span>`;
    }
    
    // Build bag contents display
    const bagContents = level?.bagContents || {};
    const bagItemsHtml = Object.entries(bagContents)
      .filter(([_, count]) => count > 0)
      .map(([type, count]) => {
        const color = ORB_COLORS[type];
        const ascii = ORB_ASCII[type];
        return `<span class="crt-bag-item"><span style="color: ${color}; text-shadow: 0 0 4px ${color};">${ascii}</span><span class="crt-bag-count">x${count}</span></span>`;
      }).join('');
    
    mainArea.innerHTML = `
      <!-- Top Row: Forfeit | Score/Goal | Multiplier -->
      <div class="crt-level-top">
        <button class="crt-top-btn" id="btn-cashout-early">
          FORFEIT
        </button>
        
        <div class="crt-score-panel">
          <div class="crt-score-main">${level?.points || 0}</div>
          <div class="crt-score-goal">GOAL: ${level?.milestone || 0}</div>
        </div>
        
        <div class="crt-mult-box">
          <div class="crt-mult-value">${(level?.multiplier || 1).toFixed(1)}x</div>
          <div class="crt-mult-label">MULT</div>
        </div>
      </div>
      
      <!-- Recent Orbs Row -->
      <div class="crt-recent-row">
        <span class="crt-recent-label">HISTORY</span>
        <div class="crt-recent-orbs">
          ${recentOrbsHtml}
        </div>
      </div>
      
      <!-- Last Drawn Orb Display -->
      <div class="crt-last-orb">
        ${lastOrbHtml}
      </div>
      
      <!-- Central Pull Button Area -->
      <div class="crt-pull-area">
        <button class="crt-pull-btn" id="btn-draw" ${!actions.drawOrb ? 'disabled' : ''}>
          <span class="crt-pull-text">PULL</span>
          <span class="crt-pull-stats">
            <span class="crt-pull-orb-count">${level?.orbsRemaining || 0} ORBS</span>
            <span class="crt-pull-health">${level?.health || 0} HP</span>
          </span>
        </button>
      </div>
      
      <!-- Bag Contents -->
      <div class="crt-bag-contents">
        ${bagItemsHtml || `<span style="color: ${COLORS.textMuted};">EMPTY BAG</span>`}
      </div>
    `;
    
    // Forfeit button handler
    const cashoutBtn = mainArea.querySelector('#btn-cashout-early');
    cashoutBtn?.addEventListener('click', () => {
      gsap.to(cashoutBtn, {
        background: COLORS.danger + '33',
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          gameManager.doForfeitLevel();
        }
      });
    });
    
    // Draw orb button handler
    const drawBtn = mainArea.querySelector('#btn-draw');
    drawBtn?.addEventListener('click', () => {
      if (actions.drawOrb) {
        gsap.to(drawBtn, { 
          scale: 0.93, 
          duration: 0.1, 
          yoyo: true, 
          repeat: 1,
          ease: 'power2.out'
        });
        gameManager.doDrawOrb();
      }
    });
    
    headerRight.textContent = `L${game.level} R${game.round}`;
    footer.textContent = `${game.moonRocks} MR | ${game.glitchChips || 0} CHIPS`;
    
    // Animate last orb reveal
    if (lastDrawnOrb) {
      const orbEl = mainArea.querySelector('.crt-last-orb span');
      if (orbEl) {
        gsap.fromTo(orbEl, 
          { opacity: 0, scale: 1.3, y: -15 },
          { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: 'back.out(1.5)' }
        );
      }
    }
  }
  
  function renderLevelComplete(snapshot) {
    const { game, level, actions } = snapshot;
    const points = level?.points || game.points || 0;
    const isMaxLevel = game.level >= 7;
    
    mainArea.innerHTML = `
      <div class="crt-level-complete-title">
        ${isMaxLevel ? 'ROUND COMPLETE' : 'LEVEL COMPLETE'}
      </div>
      
      <div class="crt-level-points">${points} PTS</div>
      
      <div class="crt-stats">
        <div class="crt-stat">
          <div class="crt-stat-label">HEALTH LEFT</div>
          <div class="crt-stat-value" style="color: ${COLORS.success}; text-shadow: 0 0 10px ${COLORS.success};">${level?.health || 0}</div>
        </div>
        <div class="crt-stat">
          <div class="crt-stat-label">MULTIPLIER</div>
          <div class="crt-stat-value" style="color: ${COLORS.warning}; text-shadow: 0 0 10px ${COLORS.warning};">${(level?.multiplier || 1).toFixed(1)}x</div>
        </div>
      </div>
      
      ${!isMaxLevel ? `
        <div class="crt-decision-info">
          <div class="crt-decision-row">
            <span class="crt-label">CASH OUT</span>
            <span style="color: ${COLORS.moonrock}; text-shadow: 0 0 6px ${COLORS.moonrock};">+${points} ROCKS</span>
          </div>
          <div class="crt-decision-row">
            <span class="crt-label">CONTINUE</span>
            <span style="color: ${COLORS.currency}; text-shadow: 0 0 6px ${COLORS.currency};">+${points} CHIPS</span>
          </div>
          <div class="crt-decision-row">
            <span class="crt-label">NEXT LVL COST</span>
            <span style="color: ${COLORS.moonrock}; text-shadow: 0 0 6px ${COLORS.moonrock};">${game.nextLevelCost} ROCKS</span>
          </div>
        </div>
      ` : `
        <div class="crt-decision-info">
          <div class="crt-decision-row">
            <span class="crt-label">TOTAL EARNED</span>
            <span style="color: ${COLORS.moonrock}; text-shadow: 0 0 6px ${COLORS.moonrock};">+${points} ROCKS</span>
          </div>
        </div>
      `}
      
      <div class="crt-actions">
        ${!isMaxLevel ? `
          <button class="crt-btn crt-btn-secondary" id="btn-continue" ${!actions.continueLevel ? 'disabled' : ''}>
            CONTINUE TO L${game.level + 1}
          </button>
        ` : ''}
        <button class="crt-btn crt-btn-success" id="btn-cashout">
          ${isMaxLevel ? 'COLLECT REWARDS' : 'CASH OUT'}
        </button>
      </div>
    `;
    
    const continueBtn = mainArea.querySelector('#btn-continue');
    const cashoutBtn = mainArea.querySelector('#btn-cashout');
    
    continueBtn?.addEventListener('click', () => {
      if (actions.continueLevel) {
        gsap.to(continueBtn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
        gameManager.doContinueToNextLevel();
      }
    });
    
    cashoutBtn?.addEventListener('click', () => {
      gsap.to(cashoutBtn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
      gameManager.doCashOut();
    });
    
    headerRight.textContent = `${game.moonRocks} MR`;
    footer.textContent = isMaxLevel ? 'MAXIMUM LEVEL REACHED' : 'CHOOSE YOUR PATH';
    
    // Victory animation
    const titleEl = mainArea.querySelector('.crt-level-complete-title');
    if (titleEl) {
      gsap.fromTo(titleEl,
        { opacity: 0, y: -15, scale: 0.9 },
        { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.5)' }
      );
    }
    
    const pointsEl = mainArea.querySelector('.crt-level-points');
    if (pointsEl) {
      gsap.fromTo(pointsEl,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 0.5, delay: 0.15, ease: 'elastic.out(1, 0.5)' }
      );
    }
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
      itemsHtml += `<div class="crt-shop-tier-header" style="grid-column: 1 / -1; color: ${tierColor}; text-shadow: 0 0 6px ${tierColor}; font-size: ${FONT.sm}; letter-spacing: 2px; padding: ${SPACE.sm} 0; border-bottom: 1px solid ${tierColor}44; margin-top: ${SPACE.sm};">${tierNames[tier]}</div>`;
      
      tierItems.forEach(item => {
        const orbAscii = ORB_ASCII[item.orb.type];
        const orbColor = ORB_COLORS[item.orb.type];
        const desc = getOrbDescription(item.orb);
        const price = item.currentPrice || item.currentCost;
        const disabled = !item.affordable ? 'disabled' : '';
        
        itemsHtml += `
          <div class="crt-shop-item ${disabled}" data-item-id="${item.id}" style="border-color: ${tierColor}44;">
            <div class="crt-shop-item-orb" style="color: ${orbColor}; text-shadow: 0 0 8px ${orbColor};">
              ${orbAscii}
            </div>
            <div class="crt-shop-item-desc" style="color: ${orbColor};">
              ${desc}
            </div>
            <div class="crt-shop-item-price">${price} CHIPS</div>
          </div>
        `;
      });
    });
    
    mainArea.innerHTML = `
      <div class="crt-title crt-text">ORB SHOP</div>
      
      <div style="text-align: center; margin-bottom: ${SPACE.md};">
        <span class="crt-label">AVAILABLE CHIPS</span>
        <div style="font-size: ${FONT.xl}; color: ${COLORS.currency}; text-shadow: 0 0 12px ${COLORS.currency}; margin-top: ${SPACE.xs};">
          ${shop?.glitchChips || 0}
        </div>
      </div>
      
      <div class="crt-shop-grid">
        ${itemsHtml}
      </div>
      
      <div class="crt-actions">
        <button class="crt-btn crt-btn-primary" id="btn-exit-shop">
          START LEVEL ${game.level}
        </button>
      </div>
    `;
    
    // Add click handlers for shop items
    mainArea.querySelectorAll('.crt-shop-item:not(.disabled)').forEach(el => {
      el.addEventListener('click', () => {
        const itemId = el.dataset.itemId;
        const result = gameManager.doPurchaseItem(itemId);
        if (result.success) {
          gsap.fromTo(el, 
            { backgroundColor: COLORS.primary + '33', scale: 0.95 },
            { backgroundColor: 'transparent', scale: 1, duration: 0.25, ease: 'power2.out' }
          );
        }
      });
    });
    
    const exitBtn = mainArea.querySelector('#btn-exit-shop');
    exitBtn?.addEventListener('click', () => {
      gsap.to(exitBtn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
      gameManager.doExitShop();
    });
    
    headerRight.textContent = `L${game.level} R${game.round}`;
    footer.textContent = `${game.moonRocks} MR | BUY ORBS FOR YOUR BAG`;
  }
  
  function renderGameOver(snapshot) {
    const { game, finalScore } = snapshot;
    const finalRocks = finalScore?.finalMoonRocks || game.moonRocks;
    
    mainArea.innerHTML = `
      <div class="crt-game-over">
        <div class="crt-game-over-title">SYSTEM TERMINATED</div>
        
        <div style="margin-bottom: ${SPACE.md};">
          <span class="crt-label">FINAL MOON ROCKS</span>
          <div class="crt-final-score">${finalRocks}</div>
        </div>
        
        <div class="crt-final-stats">
          <div class="crt-final-stat-row">
            <span class="crt-final-stat-label">ROUNDS COMPLETED</span>
            <span class="crt-final-stat-value">${finalScore?.roundsCompleted || 0} / 5</span>
          </div>
          <div class="crt-final-stat-row">
            <span class="crt-final-stat-label">BEST ROUND NET</span>
            <span class="crt-final-stat-value">${finalScore?.bestRoundNet || 0}</span>
          </div>
          <div class="crt-final-stat-row">
            <span class="crt-final-stat-label">BEST LEVEL SCORE</span>
            <span class="crt-final-stat-value">${finalScore?.bestLevelPoints || 0}</span>
          </div>
        </div>
        
        <div class="crt-actions">
          <button class="crt-btn crt-btn-primary" id="btn-newgame">
            REBOOT SYSTEM
          </button>
        </div>
      </div>
    `;
    
    const newGameBtn = mainArea.querySelector('#btn-newgame');
    newGameBtn?.addEventListener('click', () => {
      gsap.to(newGameBtn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
      booted = false;
      gameManager.doNewGame();
      showBootSequence();
    });
    
    headerRight.textContent = 'OFFLINE';
    footer.textContent = 'REBOOT TO CONTINUE';
    
    // Game over animations
    const titleEl = mainArea.querySelector('.crt-game-over-title');
    if (titleEl) {
      gsap.fromTo(titleEl,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
      );
    }
    
    const scoreEl = mainArea.querySelector('.crt-final-score');
    if (scoreEl) {
      gsap.fromTo(scoreEl,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, delay: 0.2, ease: 'back.out(1.5)' }
      );
    }
    
    const statsEl = mainArea.querySelector('.crt-final-stats');
    if (statsEl) {
      gsap.fromTo(statsEl,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, delay: 0.4, ease: 'power2.out' }
      );
    }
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
    if (scanLineTimeline) scanLineTimeline.kill();
    styleEl.remove();
    crtContainer.remove();
  };
}
