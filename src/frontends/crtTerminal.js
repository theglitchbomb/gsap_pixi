// CRT Terminal Frontend for Glitch Bomb
// Old school CRT monitor aesthetic with green/blue phosphor glow

import gsap from 'gsap';
import { gameManager, Phase, OrbType, OutcomeStatus, MILESTONES, MAX_HEALTH, SHOP_ITEMS, ShopTier } from '../gameStateManager.js';

// CRT Color Palette
const COLORS = {
  terminalGreen: '#00ffaa',
  bluePhosphor: '#0088ff',
  darkGreenBg: '#001a0a',
  darkBlue: '#0a1a2e',
  brightGreen: '#00ff00',
  warning: '#ff3333',
  yellow: '#ffff00',
  magenta: '#ff00ff',
  white: '#ffffff',
  cyan: '#00ffff',
};

// ASCII representations for orbs
const ORB_ASCII = {
  [OrbType.POINT]: '[*]',
  [OrbType.BOMB]: '[X]',
  [OrbType.HEALTH]: '[+]',
  [OrbType.MULTIPLIER]: '[x]',
  [OrbType.POINTS_PER_ANYORB]: '[#]',
  [OrbType.POINTS_PER_BOMBPULLED]: '[@]',
  [OrbType.GLITCH_CHIPS]: '[$]',
  [OrbType.MOONROCKS]: '[O]',
};

// Orb colors for terminal style
const ORB_COLORS = {
  [OrbType.POINT]: COLORS.cyan,
  [OrbType.BOMB]: COLORS.warning,
  [OrbType.HEALTH]: COLORS.brightGreen,
  [OrbType.MULTIPLIER]: COLORS.yellow,
  [OrbType.POINTS_PER_ANYORB]: COLORS.bluePhosphor,
  [OrbType.POINTS_PER_BOMBPULLED]: COLORS.terminalGreen,
  [OrbType.GLITCH_CHIPS]: COLORS.magenta,
  [OrbType.MOONROCKS]: COLORS.white,
};

// Tier colors
const TIER_COLORS = {
  [ShopTier.COMMON]: COLORS.terminalGreen,
  [ShopTier.RARE]: COLORS.bluePhosphor,
  [ShopTier.COSMIC]: COLORS.magenta,
};

export function createCRTTerminalUI(container) {
  let unsubscribe = null;
  let flickerTimeline = null;
  let scanLineTimeline = null;
  
  // Create styles - Mobile-first design with large touch targets
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=VT323&display=swap');
    
    .crt-container {
      font-family: 'VT323', 'Courier New', monospace;
      width: 100%;
      height: 100vh;
      height: 100dvh;
      max-height: 100vh;
      max-height: 100dvh;
      overflow: hidden;
      background: ${COLORS.darkGreenBg};
      position: relative;
      display: flex;
      flex-direction: column;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }
    
    .crt-screen {
      flex: 1;
      position: relative;
      margin: 4px;
      padding: 16px;
      background: linear-gradient(135deg, ${COLORS.darkGreenBg} 0%, ${COLORS.darkBlue} 100%);
      border: 3px solid ${COLORS.terminalGreen}33;
      border-radius: 12px;
      box-shadow: 
        inset 0 0 50px rgba(0, 255, 170, 0.1),
        0 0 20px rgba(0, 255, 170, 0.3);
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    
    .crt-scanlines {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.12) 0px,
        rgba(0, 0, 0, 0.12) 1px,
        transparent 1px,
        transparent 4px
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
      background: rgba(0, 255, 170, 0.02);
      pointer-events: none;
      z-index: 99;
    }
    
    .crt-curvature {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.4) 100%);
      pointer-events: none;
      z-index: 98;
    }
    
    .crt-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 12px;
      border-bottom: 2px solid ${COLORS.terminalGreen}44;
      color: ${COLORS.terminalGreen};
      font-size: 20px;
      text-shadow: 0 0 5px ${COLORS.terminalGreen}, 0 0 10px ${COLORS.terminalGreen}88;
      flex-shrink: 0;
    }
    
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
      padding: 16px;
      min-height: 0;
      overflow-y: auto;
    }
    
    .crt-text {
      color: ${COLORS.terminalGreen};
      text-shadow: 0 0 5px ${COLORS.terminalGreen}, 0 0 10px ${COLORS.terminalGreen}66;
      font-size: 24px;
      line-height: 1.4;
    }
    
    .crt-prompt {
      color: ${COLORS.bluePhosphor};
      text-shadow: 0 0 5px ${COLORS.bluePhosphor}, 0 0 10px ${COLORS.bluePhosphor}66;
    }
    
    .crt-btn {
      font-family: 'VT323', 'Courier New', monospace;
      background: transparent;
      border: 3px solid ${COLORS.terminalGreen};
      color: ${COLORS.terminalGreen};
      padding: 18px 32px;
      font-size: 28px;
      cursor: pointer;
      text-shadow: 0 0 5px ${COLORS.terminalGreen};
      box-shadow: 0 0 15px ${COLORS.terminalGreen}44, inset 0 0 15px ${COLORS.terminalGreen}22;
      transition: all 0.1s;
      margin: 8px;
      min-height: 64px;
      min-width: 200px;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
    }
    
    .crt-btn:active {
      background: ${COLORS.terminalGreen}33;
      box-shadow: 0 0 25px ${COLORS.terminalGreen}aa, inset 0 0 25px ${COLORS.terminalGreen}55;
      transform: scale(0.98);
    }
    
    .crt-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    
    .crt-btn-danger {
      border-color: ${COLORS.warning};
      color: ${COLORS.warning};
      text-shadow: 0 0 5px ${COLORS.warning};
      box-shadow: 0 0 15px ${COLORS.warning}44, inset 0 0 15px ${COLORS.warning}22;
    }
    
    .crt-btn-blue {
      border-color: ${COLORS.bluePhosphor};
      color: ${COLORS.bluePhosphor};
      text-shadow: 0 0 5px ${COLORS.bluePhosphor};
      box-shadow: 0 0 15px ${COLORS.bluePhosphor}44, inset 0 0 15px ${COLORS.bluePhosphor}22;
    }
    
    .crt-stats {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      width: 100%;
      max-width: 100%;
      margin-bottom: 20px;
    }
    
    .crt-stat {
      text-align: center;
      padding: 12px 8px;
      border: 2px solid ${COLORS.terminalGreen}33;
      border-radius: 8px;
    }
    
    .crt-stat-label {
      font-size: 18px;
      color: ${COLORS.bluePhosphor};
      text-shadow: 0 0 3px ${COLORS.bluePhosphor};
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    
    .crt-stat-value {
      font-size: 36px;
      color: ${COLORS.terminalGreen};
      text-shadow: 0 0 10px ${COLORS.terminalGreen};
    }
    
    .crt-health {
      display: flex;
      justify-content: center;
      gap: 8px;
      font-size: 28px;
      flex-wrap: wrap;
    }
    
    .crt-heart {
      color: ${COLORS.brightGreen};
      text-shadow: 0 0 8px ${COLORS.brightGreen};
    }
    
    .crt-heart-empty {
      color: ${COLORS.terminalGreen}44;
    }
    
    .crt-progress {
      width: 100%;
      max-width: 100%;
      height: 32px;
      border: 2px solid ${COLORS.terminalGreen}66;
      border-radius: 4px;
      position: relative;
      margin: 12px 0;
    }
    
    .crt-progress-bar {
      height: 100%;
      background: ${COLORS.terminalGreen};
      box-shadow: 0 0 15px ${COLORS.terminalGreen};
      transition: width 0.3s;
      border-radius: 2px;
    }
    
    .crt-progress-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 20px;
      color: ${COLORS.darkGreenBg};
      mix-blend-mode: difference;
      font-weight: bold;
    }
    
    .crt-orb-display {
      font-size: 48px;
      margin: 20px 0;
      min-height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .crt-shop-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
      width: 100%;
      max-width: 100%;
      overflow-y: auto;
      max-height: 50vh;
      padding: 8px;
    }
    
    .crt-shop-item {
      border: 2px solid ${COLORS.terminalGreen}44;
      border-radius: 8px;
      padding: 16px 12px;
      text-align: center;
      font-size: 18px;
      cursor: pointer;
      touch-action: manipulation;
      min-height: 100px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      -webkit-tap-highlight-color: transparent;
    }
    
    .crt-shop-item:active:not(.disabled) {
      background: ${COLORS.terminalGreen}33;
      transform: scale(0.98);
    }
    
    .crt-shop-item.disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    
    .crt-shop-item-orb {
      font-size: 32px;
      margin-bottom: 8px;
    }
    
    .crt-shop-item-price {
      font-size: 22px;
      color: ${COLORS.magenta};
      text-shadow: 0 0 5px ${COLORS.magenta};
      margin-top: 4px;
    }
    
    .crt-title {
      font-size: 36px;
      margin-bottom: 12px;
      text-align: center;
    }
    
    .crt-subtitle {
      font-size: 22px;
      margin-bottom: 20px;
      text-align: center;
      color: ${COLORS.bluePhosphor};
      text-shadow: 0 0 5px ${COLORS.bluePhosphor};
    }
    
    .crt-actions {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
      margin-top: 16px;
      width: 100%;
    }
    
    .crt-actions-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      width: 100%;
    }
    
    .crt-boot-text {
      font-size: 20px;
      color: ${COLORS.terminalGreen};
      text-shadow: 0 0 5px ${COLORS.terminalGreen};
      white-space: pre-wrap;
      text-align: left;
      width: 100%;
      max-width: 100%;
      padding: 0 16px;
    }
    
    .crt-cursor {
      animation: blink 0.7s infinite;
    }
    
    @keyframes blink {
      0%, 50% { opacity: 1; }
      51%, 100% { opacity: 0; }
    }
    
    .crt-warning {
      color: ${COLORS.warning};
      text-shadow: 0 0 10px ${COLORS.warning};
      animation: warningPulse 0.5s infinite;
    }
    
    @keyframes warningPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    
    .crt-footer {
      padding: 10px 12px;
      border-top: 2px solid ${COLORS.terminalGreen}44;
      font-size: 18px;
      color: ${COLORS.terminalGreen}aa;
      text-align: center;
      flex-shrink: 0;
    }
    
    .crt-skip-hint {
      font-size: 20px;
      color: ${COLORS.terminalGreen}66;
    }
    
    /* Level Active - New Layout Styles */
    .crt-level-top {
      display: flex;
      justify-content: space-between;
      align-items: stretch;
      gap: 8px;
      width: 100%;
      margin-bottom: 16px;
    }
    
    .crt-top-btn {
      font-family: 'VT323', 'Courier New', monospace;
      background: transparent;
      border: 2px solid ${COLORS.terminalGreen};
      color: ${COLORS.terminalGreen};
      padding: 12px 16px;
      font-size: 20px;
      cursor: pointer;
      text-shadow: 0 0 5px ${COLORS.terminalGreen};
      box-shadow: 0 0 10px ${COLORS.terminalGreen}33;
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 80px;
    }
    
    .crt-top-btn:active {
      background: ${COLORS.terminalGreen}22;
    }
    
    .crt-score-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 2px solid ${COLORS.terminalGreen}44;
      padding: 8px 16px;
      background: ${COLORS.darkGreenBg}88;
    }
    
    .crt-score-main {
      font-size: 48px;
      color: ${COLORS.terminalGreen};
      text-shadow: 0 0 15px ${COLORS.terminalGreen};
      line-height: 1;
    }
    
    .crt-score-goal {
      font-size: 18px;
      color: ${COLORS.bluePhosphor};
      text-shadow: 0 0 5px ${COLORS.bluePhosphor};
    }
    
    .crt-mult-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border: 3px solid ${COLORS.yellow};
      padding: 8px 16px;
      min-width: 70px;
      background: ${COLORS.darkGreenBg}88;
    }
    
    .crt-mult-value {
      font-size: 36px;
      color: ${COLORS.yellow};
      text-shadow: 0 0 10px ${COLORS.yellow};
      line-height: 1;
    }
    
    .crt-mult-label {
      font-size: 14px;
      color: ${COLORS.yellow}aa;
    }
    
    .crt-recent-row {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding: 8px 12px;
      border: 1px solid ${COLORS.terminalGreen}33;
      margin-bottom: 16px;
      overflow-x: auto;
    }
    
    .crt-recent-label {
      font-size: 16px;
      color: ${COLORS.bluePhosphor};
      text-shadow: 0 0 3px ${COLORS.bluePhosphor};
      flex-shrink: 0;
    }
    
    .crt-recent-orbs {
      display: flex;
      gap: 8px;
      flex-wrap: nowrap;
    }
    
    .crt-recent-orb {
      font-size: 24px;
      flex-shrink: 0;
    }
    
    .crt-pull-area {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
    }
    
    .crt-pull-btn {
      font-family: 'VT323', 'Courier New', monospace;
      width: 200px;
      height: 200px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, ${COLORS.darkBlue}, ${COLORS.darkGreenBg});
      border: 4px solid ${COLORS.terminalGreen};
      color: ${COLORS.terminalGreen};
      font-size: 32px;
      cursor: pointer;
      text-shadow: 0 0 10px ${COLORS.terminalGreen};
      box-shadow: 
        0 0 30px ${COLORS.terminalGreen}44,
        inset 0 0 30px ${COLORS.terminalGreen}22,
        0 8px 20px rgba(0,0,0,0.5);
      touch-action: manipulation;
      -webkit-tap-highlight-color: transparent;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: transform 0.1s, box-shadow 0.1s;
    }
    
    .crt-pull-btn:active {
      transform: scale(0.95);
      box-shadow: 
        0 0 40px ${COLORS.terminalGreen}66,
        inset 0 0 40px ${COLORS.terminalGreen}33,
        0 4px 10px rgba(0,0,0,0.3);
    }
    
    .crt-pull-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    
    .crt-pull-text {
      font-size: 36px;
      font-weight: bold;
    }
    
    .crt-pull-stats {
      font-size: 20px;
      display: flex;
      gap: 12px;
    }
    
    .crt-pull-orb-count {
      color: ${COLORS.cyan};
      text-shadow: 0 0 5px ${COLORS.cyan};
    }
    
    .crt-pull-health {
      color: ${COLORS.brightGreen};
      text-shadow: 0 0 5px ${COLORS.brightGreen};
    }
    
    .crt-last-orb {
      font-size: 42px;
      margin: 16px 0;
      min-height: 50px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .crt-bag-contents {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      width: 100%;
      padding: 12px;
      border: 1px solid ${COLORS.terminalGreen}33;
      margin-top: 16px;
    }
    
    .crt-bag-item {
      font-size: 20px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    
    .crt-bag-count {
      font-size: 18px;
      color: ${COLORS.terminalGreen}aa;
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
        <span class="header-left">GLITCH_BOMB v1.0</span>
        <span class="header-right"></span>
      </div>
      <div class="crt-content">
        <div class="crt-main"></div>
      </div>
      <div class="crt-footer">SYS.READY</div>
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
    
    mainArea.innerHTML = '<div class="crt-boot-text"></div><div class="crt-skip-hint" style="position: absolute; bottom: 30px; left: 0; right: 0; text-align: center;">[ TAP TO SKIP ]</div>';
    const bootText = mainArea.querySelector('.crt-boot-text');
    
    // Add click listener to skip
    const clickHandler = () => skipBoot();
    crtContainer.addEventListener('click', clickHandler, { once: true });
    
    const lines = [
      '> INITIALIZING SYSTEM...',
      '> LOADING GLITCH_BOMB.EXE',
      '> MEMORY CHECK: OK',
      '> QUANTUM CORE: ONLINE',
      '> ORB MATRIX: CALIBRATED',
      '',
      '> READY_',
    ];
    
    try {
      for (const line of lines) {
        if (signal.aborted) return;
        await typeLine(bootText, line, 15);
        if (signal.aborted) return;
        bootText.textContent += '\n';
        await new Promise((r, reject) => {
          const timeout = setTimeout(r, 100);
          signal.addEventListener('abort', () => {
            clearTimeout(timeout);
            reject(new Error('aborted'));
          }, { once: true });
        });
      }
      
      if (signal.aborted) return;
      await new Promise((r, reject) => {
        const timeout = setTimeout(r, 500);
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
    
    mainArea.innerHTML = `
      <div class="crt-title crt-text">GLITCH BOMB</div>
      <div class="crt-subtitle">> QUANTUM ORB EXTRACTION</div>
      
      <div class="crt-stats">
        <div class="crt-stat">
          <div class="crt-stat-label">MOON ROCKS</div>
          <div class="crt-stat-value">${game.moonRocks}</div>
        </div>
        <div class="crt-stat">
          <div class="crt-stat-label">ROUND</div>
          <div class="crt-stat-value">${game.round}/5</div>
        </div>
      </div>
      
      <div class="crt-text" style="margin: 20px 0; text-align: center;">
        <span class="crt-prompt">> </span>ENTRY COST: 10 ROCKS
      </div>
      
      <div class="crt-actions">
        <button class="crt-btn" id="btn-start" ${!actions.startRound ? 'disabled' : ''}>
          START ROUND
        </button>
      </div>
    `;
    
    const startBtn = mainArea.querySelector('#btn-start');
    startBtn?.addEventListener('click', () => {
      if (actions.startRound) {
        gsap.to(startBtn, { 
          opacity: 0.5, 
          duration: 0.1, 
          yoyo: true, 
          repeat: 1 
        });
        gameManager.doStartRound();
      }
    });
    
    headerRight.textContent = `${game.moonRocks}`;
    footer.textContent = actions.startRound ? 'TAP START TO BEGIN' : 'NEED MORE ROCKS';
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
      : '<span style="color: ${COLORS.terminalGreen}44;">---</span>';
    
    // Build last drawn orb display
    let lastOrbHtml = '';
    if (lastDrawnOrb) {
      const color = ORB_COLORS[lastDrawnOrb.type];
      const ascii = ORB_ASCII[lastDrawnOrb.type];
      const desc = getOrbDescription(lastDrawnOrb);
      const extraClass = lastDrawnOrb.type === OrbType.BOMB ? 'crt-warning' : '';
      lastOrbHtml = `<span style="color: ${color}; text-shadow: 0 0 15px ${color};" class="${extraClass}">${ascii} ${desc}</span>`;
    }
    
    // Build bag contents display
    const bagContents = level?.bagContents || {};
    const bagItemsHtml = Object.entries(bagContents)
      .filter(([_, count]) => count > 0)
      .map(([type, count]) => {
        const color = ORB_COLORS[type];
        const ascii = ORB_ASCII[type];
        return `<span class="crt-bag-item"><span style="color: ${color}; text-shadow: 0 0 5px ${color};">${ascii}</span><span class="crt-bag-count">x${count}</span></span>`;
      }).join('');
    
    mainArea.innerHTML = `
      <!-- Top Row: Cash Out | Score/Goal | Multiplier -->
      <div class="crt-level-top">
        <button class="crt-top-btn" id="btn-cashout-early">
          CASH<br>OUT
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
        <span class="crt-recent-label">RECENT:</span>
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
          <span class="crt-pull-text">PULL<br>ORB</span>
          <span class="crt-pull-stats">
            <span class="crt-pull-orb-count">*${level?.orbsRemaining || 0}</span>
            <span class="crt-pull-health">+${level?.health || 0}</span>
          </span>
        </button>
      </div>
      
      <!-- Bag Contents -->
      <div class="crt-bag-contents">
        ${bagItemsHtml || '<span style="color: ' + COLORS.terminalGreen + '66;">BAG EMPTY</span>'}
      </div>
    `;
    
    // Cash out early button handler - forfeit current level and return to round start
    const cashoutBtn = mainArea.querySelector('#btn-cashout-early');
    cashoutBtn?.addEventListener('click', () => {
      // Flash warning effect then trigger forfeit
      gsap.to(cashoutBtn, {
        backgroundColor: COLORS.warning + '33',
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        onComplete: () => {
          // Forfeit: end round without gaining points
          // This will trigger round loss handling
          gameManager.doForfeitLevel();
        }
      });
    });
    
    // Draw orb button handler
    const drawBtn = mainArea.querySelector('#btn-draw');
    drawBtn?.addEventListener('click', () => {
      if (actions.drawOrb) {
        gsap.to(drawBtn, { 
          scale: 0.92, 
          duration: 0.08, 
          yoyo: true, 
          repeat: 1,
          ease: 'power2.out'
        });
        gameManager.doDrawOrb();
      }
    });
    
    headerRight.textContent = `L${game.level} R${game.round}`;
    footer.textContent = `ROCKS: ${game.moonRocks} | CHIPS: ${game.glitchChips || 0}`;
    
    // Animate last orb reveal
    if (lastDrawnOrb) {
      const orbEl = mainArea.querySelector('.crt-last-orb span');
      if (orbEl) {
        gsap.fromTo(orbEl, 
          { opacity: 0, scale: 1.5, y: -20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'back.out(1.7)' }
        );
      }
    }
  }
  
  function renderLevelComplete(snapshot) {
    const { game, level, actions } = snapshot;
    
    mainArea.innerHTML = `
      <div class="crt-title crt-text" style="color: ${COLORS.brightGreen};">
        LEVEL COMPLETE
      </div>
      
      <div class="crt-stats">
        <div class="crt-stat">
          <div class="crt-stat-label">POINTS</div>
          <div class="crt-stat-value">${level?.points || game.points || 0}</div>
        </div>
        <div class="crt-stat">
          <div class="crt-stat-label">HEALTH</div>
          <div class="crt-stat-value">${level?.health || 0}</div>
        </div>
      </div>
      
      <div class="crt-text" style="margin: 20px 0; text-align: center;">
        <span class="crt-prompt">> </span>LEVEL ${game.level + 1}?<br>
        <span style="font-size: 22px;">COST: ${game.nextLevelCost} ROCKS</span>
      </div>
      
      <div class="crt-actions">
        <button class="crt-btn crt-btn-blue" id="btn-continue" ${!actions.continueLevel ? 'disabled' : ''}>
          CONTINUE
        </button>
        <button class="crt-btn" id="btn-cashout">
          CASH OUT
        </button>
      </div>
    `;
    
    const continueBtn = mainArea.querySelector('#btn-continue');
    const cashoutBtn = mainArea.querySelector('#btn-cashout');
    
    continueBtn?.addEventListener('click', () => {
      if (actions.continueLevel) {
        gameManager.doContinueToNextLevel();
      }
    });
    
    cashoutBtn?.addEventListener('click', () => {
      gameManager.doCashOut();
    });
    
    headerRight.textContent = `${game.moonRocks}`;
    footer.textContent = 'CHOOSE ACTION';
    
    // Victory animation
    gsap.fromTo(mainArea.querySelector('.crt-title'),
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }
    );
  }
  
  function renderShop(snapshot) {
    const { game, shop, actions } = snapshot;
    
    const itemsHtml = (shop?.items || []).map(item => {
      const color = TIER_COLORS[item.tier];
      const orbAscii = ORB_ASCII[item.orb.type];
      const orbColor = ORB_COLORS[item.orb.type];
      const desc = getOrbDescription(item.orb);
      const price = item.currentPrice || item.currentCost;
      const disabled = !item.affordable ? 'disabled' : '';
      
      return `
        <div class="crt-shop-item ${disabled}" data-item-id="${item.id}" style="border-color: ${color}66;">
          <div class="crt-shop-item-orb" style="color: ${orbColor}; text-shadow: 0 0 8px ${orbColor};">
            ${orbAscii}
          </div>
          <div style="color: ${color}; text-shadow: 0 0 5px ${color}; font-size: 16px;">
            ${desc}
          </div>
          <div class="crt-shop-item-price">${price} $</div>
        </div>
      `;
    }).join('');
    
    mainArea.innerHTML = `
      <div class="crt-title crt-text" style="font-size: 32px;">
        SHOP
      </div>
      
      <div class="crt-text" style="text-align: center; margin-bottom: 16px; font-size: 26px;">
        <span style="color: ${COLORS.magenta}; text-shadow: 0 0 8px ${COLORS.magenta};">
          CHIPS: ${shop?.glitchChips || 0}
        </span>
      </div>
      
      <div class="crt-shop-grid">
        ${itemsHtml}
      </div>
      
      <div class="crt-actions" style="margin-top: 16px;">
        <button class="crt-btn" id="btn-exit-shop">
          EXIT SHOP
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
            { backgroundColor: COLORS.terminalGreen + '44' },
            { backgroundColor: 'transparent', duration: 0.3 }
          );
        }
      });
    });
    
    const exitBtn = mainArea.querySelector('#btn-exit-shop');
    exitBtn?.addEventListener('click', () => {
      gameManager.doExitShop();
    });
    
    headerRight.textContent = `L${game.level} R${game.round}`;
    footer.textContent = `ROCKS: ${game.moonRocks} | BUY ORBS`;
  }
  
  function renderGameOver(snapshot) {
    const { game, finalScore } = snapshot;
    
    mainArea.innerHTML = `
      <div class="crt-title crt-text" style="color: ${COLORS.warning};">
        GAME OVER
      </div>
      
      <div class="crt-boot-text" style="text-align: center; margin: 24px 0; font-size: 24px;">
> FINAL REPORT
==================
MOON ROCKS: ${finalScore?.finalMoonRocks || game.moonRocks}
BEST ROUND: ${finalScore?.bestRoundNet || 0}
BEST LEVEL: ${finalScore?.bestLevelPoints || 0}
ROUNDS: ${finalScore?.roundsCompleted || 0}/5
==================
      </div>
      
      <div class="crt-actions">
        <button class="crt-btn crt-btn-blue" id="btn-newgame">
          NEW GAME
        </button>
      </div>
    `;
    
    const newGameBtn = mainArea.querySelector('#btn-newgame');
    newGameBtn?.addEventListener('click', () => {
      booted = false;
      gameManager.doNewGame();
      showBootSequence();
    });
    
    headerRight.textContent = 'END';
    footer.textContent = 'TAP NEW GAME TO RETRY';
    
    // Game over animation
    gsap.fromTo(mainArea.querySelector('.crt-title'),
      { opacity: 0 },
      { opacity: 1, duration: 0.5, repeat: 2, yoyo: true, ease: 'steps(1)' }
    );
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
