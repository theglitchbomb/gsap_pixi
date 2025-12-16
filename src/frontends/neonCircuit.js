// Neon Circuit Theme - Glitch Bomb Frontend
// Electric blue neon with circuit board patterns, pulsing glows, electric discharge effects

import gsap from 'gsap';
import { gameManager, Phase, OrbType, OutcomeStatus, MILESTONES, MAX_HEALTH, SHOP_ITEMS, ShopTier } from '../gameStateManager.js';

// Theme colors
const COLORS = {
  cyan: '#00f0ff',
  blue: '#0066ff',
  darkBg: '#1a1a2e',
  darkerBg: '#0a0a14',
  magenta: '#ff00ff',
  red: '#ff0040',
  green: '#00ff88',
  gold: '#ffcc00',
  purple: '#aa00ff',
  silver: '#c0c0c0',
  white: '#ffffff',
};

// Orb type to color mapping
const ORB_COLORS = {
  [OrbType.POINT]: COLORS.cyan,
  [OrbType.BOMB]: COLORS.red,
  [OrbType.HEALTH]: COLORS.green,
  [OrbType.MULTIPLIER]: COLORS.gold,
  [OrbType.GLITCH_CHIPS]: COLORS.purple,
  [OrbType.MOONROCKS]: COLORS.silver,
  [OrbType.POINTS_PER_ANYORB]: COLORS.cyan,
  [OrbType.POINTS_PER_BOMBPULLED]: COLORS.magenta,
};

// Tier colors
const TIER_COLORS = {
  [ShopTier.COMMON]: COLORS.cyan,
  [ShopTier.RARE]: COLORS.magenta,
  [ShopTier.COSMIC]: COLORS.gold,
};

function createStyles() {
  const style = document.createElement('style');
  style.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap');

    .neon-circuit-container {
      font-family: 'Orbitron', 'Courier New', monospace;
      background: ${COLORS.darkerBg};
      color: ${COLORS.cyan};
      width: 100%;
      height: 100vh;
      max-height: 100vh;
      overflow: hidden;
      position: relative;
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
    }

    .neon-circuit-container * {
      box-sizing: border-box;
    }

    /* Scanline overlay */
    .nc-scanlines {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: repeating-linear-gradient(
        0deg,
        transparent,
        transparent 2px,
        rgba(0, 240, 255, 0.03) 2px,
        rgba(0, 240, 255, 0.03) 4px
      );
      pointer-events: none;
      z-index: 100;
    }

    /* Circuit trace background pattern */
    .nc-circuit-bg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-image: 
        linear-gradient(${COLORS.blue}22 1px, transparent 1px),
        linear-gradient(90deg, ${COLORS.blue}22 1px, transparent 1px);
      background-size: 30px 30px;
      pointer-events: none;
      opacity: 0.3;
    }

    /* Header */
    .nc-header {
      padding: 8px 12px;
      background: linear-gradient(180deg, ${COLORS.darkBg} 0%, transparent 100%);
      border-bottom: 2px solid ${COLORS.cyan};
      box-shadow: 0 0 20px ${COLORS.cyan}44;
      position: relative;
      z-index: 10;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .nc-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 2px;
      text-shadow: 0 0 10px ${COLORS.cyan}, 0 0 20px ${COLORS.cyan}88;
    }

    .nc-round-level {
      font-size: 11px;
      color: ${COLORS.magenta};
      text-shadow: 0 0 8px ${COLORS.magenta};
    }

    /* Main content area */
    .nc-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 12px;
      position: relative;
      z-index: 10;
      overflow: hidden;
    }

    /* Stats bar */
    .nc-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 12px;
    }

    .nc-stat {
      background: ${COLORS.darkBg}cc;
      border: 1px solid ${COLORS.blue}88;
      border-radius: 4px;
      padding: 6px 8px;
      text-align: center;
    }

    .nc-stat-label {
      font-size: 8px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: ${COLORS.blue};
      margin-bottom: 2px;
    }

    .nc-stat-value {
      font-size: 16px;
      font-weight: 700;
      text-shadow: 0 0 8px currentColor;
    }

    /* Health display */
    .nc-health {
      display: flex;
      justify-content: center;
      gap: 6px;
      margin-bottom: 12px;
    }

    .nc-heart {
      width: 24px;
      height: 24px;
      position: relative;
    }

    .nc-heart::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 18px;
      height: 18px;
      background: ${COLORS.green};
      clip-path: polygon(50% 0%, 100% 35%, 100% 70%, 50% 100%, 0% 70%, 0% 35%);
      box-shadow: 0 0 10px ${COLORS.green};
    }

    .nc-heart.empty::before {
      background: ${COLORS.darkBg};
      border: 1px solid ${COLORS.green}44;
      box-shadow: none;
    }

    /* Progress bar */
    .nc-progress-container {
      margin-bottom: 12px;
    }

    .nc-progress-label {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
      margin-bottom: 4px;
      color: ${COLORS.cyan};
    }

    .nc-progress-bar {
      height: 12px;
      background: ${COLORS.darkBg};
      border: 1px solid ${COLORS.cyan}66;
      border-radius: 6px;
      overflow: hidden;
      position: relative;
    }

    .nc-progress-fill {
      height: 100%;
      background: linear-gradient(90deg, ${COLORS.blue}, ${COLORS.cyan});
      box-shadow: 0 0 10px ${COLORS.cyan};
      transition: width 0.3s ease;
      position: relative;
    }

    .nc-progress-fill::after {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      width: 4px;
      height: 100%;
      background: ${COLORS.white};
      opacity: 0.8;
    }

    /* Center display area */
    .nc-center {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
    }

    /* Orb display */
    .nc-orb-display {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, ${COLORS.darkBg}, ${COLORS.darkerBg});
      border: 3px solid ${COLORS.cyan};
      box-shadow: 
        0 0 30px ${COLORS.cyan}66,
        inset 0 0 30px ${COLORS.cyan}22;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      margin-bottom: 16px;
    }

    .nc-orb-inner {
      font-size: 14px;
      text-align: center;
      padding: 10px;
    }

    .nc-orb-type {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }

    .nc-orb-value {
      font-size: 28px;
      font-weight: 700;
      text-shadow: 0 0 15px currentColor;
    }

    /* Electric discharge effect */
    .nc-discharge {
      position: absolute;
      width: 160px;
      height: 160px;
      pointer-events: none;
    }

    .nc-discharge-line {
      position: absolute;
      background: ${COLORS.cyan};
      box-shadow: 0 0 10px ${COLORS.cyan};
      opacity: 0;
    }

    /* Buttons */
    .nc-btn {
      font-family: 'Orbitron', monospace;
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 2px;
      padding: 14px 28px;
      border: 2px solid ${COLORS.cyan};
      background: ${COLORS.darkBg}ee;
      color: ${COLORS.cyan};
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: all 0.2s ease;
      margin: 6px;
      min-width: 200px;
    }

    .nc-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, ${COLORS.cyan}33, transparent);
      transition: left 0.5s ease;
    }

    .nc-btn:hover::before {
      left: 100%;
    }

    .nc-btn:hover {
      box-shadow: 0 0 20px ${COLORS.cyan}88, inset 0 0 20px ${COLORS.cyan}22;
      text-shadow: 0 0 10px ${COLORS.cyan};
    }

    .nc-btn:active {
      transform: scale(0.98);
    }

    .nc-btn-primary {
      background: linear-gradient(180deg, ${COLORS.blue}44, ${COLORS.darkBg});
      box-shadow: 0 0 15px ${COLORS.cyan}44;
    }

    .nc-btn-danger {
      border-color: ${COLORS.red};
      color: ${COLORS.red};
    }

    .nc-btn-danger:hover {
      box-shadow: 0 0 20px ${COLORS.red}88;
    }

    .nc-btn-success {
      border-color: ${COLORS.green};
      color: ${COLORS.green};
    }

    .nc-btn-success:hover {
      box-shadow: 0 0 20px ${COLORS.green}88;
    }

    .nc-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .nc-btn:disabled:hover {
      box-shadow: none;
    }

    .nc-btn:disabled::before {
      display: none;
    }

    /* Shop */
    .nc-shop {
      width: 100%;
      max-height: 100%;
      overflow-y: auto;
      padding-bottom: 60px;
    }

    .nc-shop-header {
      text-align: center;
      margin-bottom: 12px;
    }

    .nc-shop-title {
      font-size: 18px;
      font-weight: 700;
      text-shadow: 0 0 15px ${COLORS.magenta};
      color: ${COLORS.magenta};
      margin-bottom: 4px;
    }

    .nc-shop-currency {
      font-size: 12px;
      color: ${COLORS.purple};
    }

    .nc-shop-tier {
      margin-bottom: 12px;
    }

    .nc-tier-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 2px;
      padding: 4px 8px;
      margin-bottom: 6px;
      border-left: 3px solid;
    }

    .nc-shop-items {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px;
    }

    .nc-shop-item {
      background: ${COLORS.darkBg}cc;
      border: 1px solid;
      border-radius: 4px;
      padding: 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .nc-shop-item:hover {
      transform: translateY(-2px);
    }

    .nc-shop-item.disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .nc-shop-item-name {
      font-size: 10px;
      text-transform: uppercase;
      margin-bottom: 2px;
    }

    .nc-shop-item-value {
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 4px;
    }

    .nc-shop-item-cost {
      font-size: 10px;
      padding: 2px 6px;
      background: ${COLORS.darkerBg};
      border-radius: 2px;
    }

    .nc-shop-exit {
      position: fixed;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 20;
    }

    /* Game Over */
    .nc-game-over {
      text-align: center;
    }

    .nc-game-over-title {
      font-size: 24px;
      font-weight: 700;
      text-shadow: 0 0 20px ${COLORS.red};
      color: ${COLORS.red};
      margin-bottom: 16px;
      animation: nc-flicker 0.5s infinite;
    }

    .nc-final-score {
      font-size: 36px;
      font-weight: 700;
      color: ${COLORS.gold};
      text-shadow: 0 0 20px ${COLORS.gold};
      margin-bottom: 8px;
    }

    .nc-final-label {
      font-size: 12px;
      color: ${COLORS.cyan};
      margin-bottom: 24px;
    }

    /* Level Complete */
    .nc-level-complete {
      text-align: center;
    }

    .nc-level-complete-title {
      font-size: 18px;
      font-weight: 700;
      color: ${COLORS.green};
      text-shadow: 0 0 15px ${COLORS.green};
      margin-bottom: 12px;
    }

    .nc-points-earned {
      font-size: 32px;
      font-weight: 700;
      color: ${COLORS.cyan};
      text-shadow: 0 0 15px ${COLORS.cyan};
      margin-bottom: 4px;
    }

    .nc-points-label {
      font-size: 10px;
      color: ${COLORS.blue};
      margin-bottom: 16px;
    }

    .nc-decision-buttons {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    /* Round Start */
    .nc-round-start {
      text-align: center;
    }

    .nc-round-start-title {
      font-size: 20px;
      font-weight: 700;
      color: ${COLORS.cyan};
      text-shadow: 0 0 15px ${COLORS.cyan};
      margin-bottom: 16px;
    }

    .nc-moon-rocks {
      font-size: 28px;
      font-weight: 700;
      color: ${COLORS.silver};
      text-shadow: 0 0 15px ${COLORS.silver};
      margin-bottom: 8px;
    }

    .nc-moon-rocks-label {
      font-size: 10px;
      color: ${COLORS.blue};
      margin-bottom: 20px;
    }

    .nc-cost-info {
      font-size: 11px;
      color: ${COLORS.magenta};
      margin-bottom: 16px;
    }

    /* Info row */
    .nc-info-row {
      display: flex;
      justify-content: space-around;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid ${COLORS.blue}44;
    }

    .nc-info-item {
      text-align: center;
    }

    .nc-info-label {
      font-size: 8px;
      text-transform: uppercase;
      color: ${COLORS.blue};
    }

    .nc-info-value {
      font-size: 14px;
      font-weight: 700;
    }

    /* Animations */
    @keyframes nc-flicker {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.8; }
    }

    @keyframes nc-pulse {
      0%, 100% { box-shadow: 0 0 15px ${COLORS.cyan}44; }
      50% { box-shadow: 0 0 30px ${COLORS.cyan}88; }
    }

    .nc-pulse {
      animation: nc-pulse 2s infinite;
    }

    /* Orb remaining indicator */
    .nc-orbs-remaining {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      font-size: 12px;
      color: ${COLORS.cyan};
      margin-top: 8px;
    }

    .nc-orb-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: ${COLORS.cyan};
      box-shadow: 0 0 4px ${COLORS.cyan};
    }

    /* Message display */
    .nc-message {
      font-size: 12px;
      text-align: center;
      padding: 8px;
      margin-bottom: 8px;
      border-radius: 4px;
      background: ${COLORS.darkBg}cc;
      border: 1px solid ${COLORS.cyan}44;
    }

    .nc-message-win {
      border-color: ${COLORS.green};
      color: ${COLORS.green};
    }

    .nc-message-lose {
      border-color: ${COLORS.red};
      color: ${COLORS.red};
    }
  `;
  return style;
}

function getOrbDisplayName(type) {
  const names = {
    [OrbType.POINT]: 'POINTS',
    [OrbType.BOMB]: 'BOMB',
    [OrbType.HEALTH]: 'HEALTH',
    [OrbType.MULTIPLIER]: 'MULT',
    [OrbType.GLITCH_CHIPS]: 'CHIPS',
    [OrbType.MOONROCKS]: 'ROCKS',
    [OrbType.POINTS_PER_ANYORB]: 'PTS/ORB',
    [OrbType.POINTS_PER_BOMBPULLED]: 'PTS/BOMB',
  };
  return names[type] || type.toUpperCase();
}

function formatOrbValue(orb) {
  if (orb.type === OrbType.BOMB) return `-${orb.value}`;
  if (orb.type === OrbType.MULTIPLIER) return `+${orb.value}x`;
  if (orb.type === OrbType.HEALTH) return `+${orb.value}`;
  return `+${orb.value}`;
}

export function createNeonCircuitUI(container) {
  // Create main container
  const wrapper = document.createElement('div');
  wrapper.className = 'neon-circuit-container';

  // Add styles
  const styles = createStyles();
  wrapper.appendChild(styles);

  // Circuit background
  const circuitBg = document.createElement('div');
  circuitBg.className = 'nc-circuit-bg';
  wrapper.appendChild(circuitBg);

  // Scanlines overlay
  const scanlines = document.createElement('div');
  scanlines.className = 'nc-scanlines';
  wrapper.appendChild(scanlines);

  // Header
  const header = document.createElement('div');
  header.className = 'nc-header';
  header.innerHTML = `
    <div class="nc-title">GLITCH BOMB</div>
    <div class="nc-round-level" id="nc-round-level">R1 L1</div>
  `;
  wrapper.appendChild(header);

  // Main content area
  const main = document.createElement('div');
  main.className = 'nc-main';
  main.id = 'nc-main';
  wrapper.appendChild(main);

  container.appendChild(wrapper);

  // Animation timeline for orb effects
  let orbTimeline = null;

  // Render functions for each phase
  function renderRoundStart(snapshot) {
    const { game, roundInfo } = snapshot;
    main.innerHTML = `
      <div class="nc-center">
        <div class="nc-round-start">
          <div class="nc-round-start-title">ROUND ${roundInfo.currentRound + 1} READY</div>
          <div class="nc-moon-rocks">${game.moonRocks}</div>
          <div class="nc-moon-rocks-label">MOON ROCKS</div>
          <div class="nc-cost-info">ENTRY COST: 10 MR</div>
          <button class="nc-btn nc-btn-primary nc-pulse" id="nc-start-round">
            INITIATE ROUND
          </button>
        </div>
      </div>
    `;

    const btn = document.getElementById('nc-start-round');
    btn.addEventListener('click', () => {
      gameManager.doStartRound();
    });

    // Pulse animation
    gsap.to(btn, {
      boxShadow: `0 0 30px ${COLORS.cyan}88`,
      duration: 1,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  function renderLevelActive(snapshot) {
    const { level, game, roundInfo, lastDrawnOrb, lastOutcome } = snapshot;
    const milestone = level?.milestone || MILESTONES[roundInfo.currentLevel - 1] || 12;
    const progress = level ? Math.min((level.points / milestone) * 100, 100) : 0;

    main.innerHTML = `
      <div class="nc-stats">
        <div class="nc-stat">
          <div class="nc-stat-label">POINTS</div>
          <div class="nc-stat-value" style="color: ${COLORS.cyan}" id="nc-points">${level.points}</div>
        </div>
        <div class="nc-stat">
          <div class="nc-stat-label">MULT</div>
          <div class="nc-stat-value" style="color: ${COLORS.gold}">${level.multiplier.toFixed(1)}x</div>
        </div>
        <div class="nc-stat">
          <div class="nc-stat-label">ROCKS</div>
          <div class="nc-stat-value" style="color: ${COLORS.silver}">${game.moonRocks}</div>
        </div>
      </div>

      <div class="nc-health" id="nc-health">
        ${Array(MAX_HEALTH).fill(0).map((_, i) => 
          `<div class="nc-heart ${i < level.health ? '' : 'empty'}"></div>`
        ).join('')}
      </div>

      <div class="nc-progress-container">
        <div class="nc-progress-label">
          <span>PROGRESS</span>
          <span>${level.points} / ${milestone}</span>
        </div>
        <div class="nc-progress-bar">
          <div class="nc-progress-fill" style="width: ${progress}%"></div>
        </div>
      </div>

      <div class="nc-center">
        <div class="nc-orb-display" id="nc-orb-display">
          <div class="nc-discharge" id="nc-discharge"></div>
          <div class="nc-orb-inner" id="nc-orb-inner">
            ${lastDrawnOrb ? `
              <div class="nc-orb-type" style="color: ${ORB_COLORS[lastDrawnOrb.type]}">${getOrbDisplayName(lastDrawnOrb.type)}</div>
              <div class="nc-orb-value" style="color: ${ORB_COLORS[lastDrawnOrb.type]}">${formatOrbValue(lastDrawnOrb)}</div>
            ` : `
              <div style="font-size: 11px; color: ${COLORS.blue}">TAP TO<br>DRAW</div>
            `}
          </div>
        </div>
        
        <div class="nc-orbs-remaining">
          <span>ORBS: ${level?.orbsRemaining || 0}</span>
        </div>

        <button class="nc-btn nc-btn-primary" id="nc-draw-btn">
          DRAW ORB
        </button>
      </div>

      <div class="nc-info-row">
        <div class="nc-info-item">
          <div class="nc-info-label">CHIPS</div>
          <div class="nc-info-value" style="color: ${COLORS.purple}">${game.glitchChips}</div>
        </div>
        <div class="nc-info-item">
          <div class="nc-info-label">BOMBS HIT</div>
          <div class="nc-info-value" style="color: ${COLORS.red}">${level.bombsConsumed}</div>
        </div>
      </div>
    `;

    const drawBtn = document.getElementById('nc-draw-btn');
    const orbDisplay = document.getElementById('nc-orb-display');

    drawBtn.addEventListener('click', () => {
      const result = gameManager.doDrawOrb();
      if (result.success) {
        animateOrbDraw(result.orb, orbDisplay);
      }
    });

    // Animate last drawn orb if present
    if (lastDrawnOrb) {
      animateOrbAppear(lastDrawnOrb, orbDisplay);
    }
  }

  function animateOrbDraw(orb, orbDisplay) {
    const color = ORB_COLORS[orb.type] || COLORS.cyan;
    
    // Kill existing timeline
    if (orbTimeline) orbTimeline.kill();
    
    orbTimeline = gsap.timeline();
    
    // Electric discharge effect
    createDischargeEffect(orbDisplay, color);
    
    // Pulse the orb display
    orbTimeline.fromTo(orbDisplay, 
      { scale: 0.9, borderColor: color },
      { 
        scale: 1.05, 
        duration: 0.15, 
        ease: 'power2.out',
        boxShadow: `0 0 40px ${color}88, inset 0 0 40px ${color}44`
      }
    ).to(orbDisplay, {
      scale: 1,
      duration: 0.2,
      ease: 'elastic.out(1, 0.5)',
    });
  }

  function animateOrbAppear(orb, orbDisplay) {
    const color = ORB_COLORS[orb.type] || COLORS.cyan;
    
    gsap.to(orbDisplay, {
      borderColor: color,
      boxShadow: `0 0 30px ${color}66, inset 0 0 30px ${color}22`,
      duration: 0.3,
    });

    // Special animation for bombs
    if (orb.type === OrbType.BOMB) {
      gsap.to(orbDisplay, {
        x: '+=5',
        duration: 0.05,
        repeat: 5,
        yoyo: true,
        ease: 'none',
      });
    }
  }

  function createDischargeEffect(orbDisplay, color) {
    const discharge = document.getElementById('nc-discharge');
    if (!discharge) return;
    
    discharge.innerHTML = '';
    
    // Create random electric lines
    for (let i = 0; i < 6; i++) {
      const line = document.createElement('div');
      line.className = 'nc-discharge-line';
      line.style.cssText = `
        width: ${20 + Math.random() * 40}px;
        height: 2px;
        left: 50%;
        top: 50%;
        transform-origin: left center;
        transform: rotate(${i * 60 + Math.random() * 30}deg);
        background: ${color};
        box-shadow: 0 0 10px ${color};
      `;
      discharge.appendChild(line);
      
      gsap.fromTo(line,
        { opacity: 0, scaleX: 0 },
        { 
          opacity: 1, 
          scaleX: 1, 
          duration: 0.1,
          delay: i * 0.02,
          onComplete: () => {
            gsap.to(line, { opacity: 0, duration: 0.2 });
          }
        }
      );
    }
  }

  function renderLevelComplete(snapshot) {
    const { level, game, roundInfo, actions } = snapshot;
    const isLastLevel = roundInfo.currentLevel >= 7;

    main.innerHTML = `
      <div class="nc-center">
        <div class="nc-level-complete">
          <div class="nc-level-complete-title">LEVEL ${roundInfo.currentLevel} COMPLETE</div>
          <div class="nc-points-earned" id="nc-points-earned">${level.points}</div>
          <div class="nc-points-label">POINTS EARNED</div>
          
          <div class="nc-decision-buttons">
            ${!isLastLevel ? `
              <button class="nc-btn nc-btn-success" id="nc-cash-out">
                CASH OUT<br><span style="font-size: 10px">+${level?.points || game.points || 0} MOON ROCKS</span>
              </button>
              <button class="nc-btn" id="nc-continue" ${!actions.continueLevel ? 'disabled' : ''}>
                CONTINUE<br><span style="font-size: 10px">+${level?.points || game.points || 0} CHIPS</span>
              </button>
            ` : `
              <button class="nc-btn nc-btn-success" id="nc-cash-out">
                COMPLETE ROUND<br><span style="font-size: 10px">+${level?.points || game.points || 0} MOON ROCKS</span>
              </button>
            `}
          </div>
        </div>
      </div>
    `;

    // Animate points counting up
    const pointsEl = document.getElementById('nc-points-earned');
    if (pointsEl) {
      gsap.from(pointsEl, {
        innerText: 0,
        duration: 1,
        snap: { innerText: 1 },
        ease: 'power2.out',
      });
    }

    // Victory glow effect
    if (pointsEl) {
      gsap.to(pointsEl, {
        textShadow: `0 0 30px ${COLORS.cyan}`,
        duration: 0.5,
        repeat: -1,
        yoyo: true,
      });
    }

    document.getElementById('nc-cash-out')?.addEventListener('click', () => {
      gameManager.doCashOut();
    });

    document.getElementById('nc-continue')?.addEventListener('click', () => {
      gameManager.doContinueToNextLevel();
    });
  }

  function renderShop(snapshot) {
    const { shop, game } = snapshot;
    
    const tierGroups = {
      [ShopTier.COMMON]: [],
      [ShopTier.RARE]: [],
      [ShopTier.COSMIC]: [],
    };

    (shop?.items || []).forEach(item => {
      if (tierGroups[item.tier]) {
        tierGroups[item.tier].push(item);
      }
    });

    main.innerHTML = `
      <div class="nc-shop">
        <div class="nc-shop-header">
          <div class="nc-shop-title">CIRCUIT SHOP</div>
          <div class="nc-shop-currency">GLITCH CHIPS: ${shop?.glitchChips || 0}</div>
        </div>

        ${Object.entries(tierGroups).map(([tier, items]) => {
          if (items.length === 0) return '';
          const tierColor = TIER_COLORS[tier];
          return `
            <div class="nc-shop-tier">
              <div class="nc-tier-label" style="border-color: ${tierColor}; color: ${tierColor}">
                ${tier.toUpperCase()}
              </div>
              <div class="nc-shop-items">
                ${items.map(item => {
                  const canAfford = (shop?.glitchChips || 0) >= (item.currentPrice || item.currentCost);
                  return `
                    <div class="nc-shop-item ${!canAfford ? 'disabled' : ''}" 
                         style="border-color: ${tierColor}${canAfford ? '' : '44'}"
                         data-item-id="${item.id}"
                         ${!canAfford ? '' : 'data-purchasable="true"'}>
                      <div class="nc-shop-item-name" style="color: ${ORB_COLORS[item.orb.type] || tierColor}">
                        ${getOrbDisplayName(item.orb.type)}
                      </div>
                      <div class="nc-shop-item-value" style="color: ${ORB_COLORS[item.orb.type] || tierColor}">
                        ${formatOrbValue(item.orb)}
                      </div>
                      <div class="nc-shop-item-cost" style="color: ${COLORS.purple}">
                        ${item.currentPrice || item.currentCost} CHIPS
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}

        <div class="nc-shop-exit">
          <button class="nc-btn" id="nc-exit-shop">
            EXIT SHOP
          </button>
        </div>
      </div>
    `;

    // Add click handlers for purchasable items
    document.querySelectorAll('[data-purchasable="true"]').forEach(el => {
      el.addEventListener('click', () => {
        const itemId = el.dataset.itemId;
        const result = gameManager.doPurchaseItem(itemId);
        if (result.success) {
          // Flash effect on purchase
          gsap.fromTo(el, 
            { backgroundColor: COLORS.cyan + '44' },
            { backgroundColor: 'transparent', duration: 0.3 }
          );
        }
      });
    });

    document.getElementById('nc-exit-shop')?.addEventListener('click', () => {
      gameManager.doExitShop();
    });

    // Animate items appearing
    gsap.from('.nc-shop-item', {
      y: 20,
      opacity: 0,
      duration: 0.3,
      stagger: 0.05,
      ease: 'power2.out',
    });
  }

  function renderGameOver(snapshot) {
    const { finalScore, game } = snapshot;
    const score = finalScore?.finalMoonRocks ?? game?.moonRocks ?? 0;
    
    main.innerHTML = `
      <div class="nc-center">
        <div class="nc-game-over">
          <div class="nc-game-over-title">SYSTEM OFFLINE</div>
          <div class="nc-final-score" id="nc-final-score">${score}</div>
          <div class="nc-final-label">FINAL MOON ROCKS</div>
          <button class="nc-btn nc-btn-primary" id="nc-new-game">
            REBOOT SYSTEM
          </button>
        </div>
      </div>
    `;

    // Glitch effect on title
    const title = document.querySelector('.nc-game-over-title');
    gsap.to(title, {
      skewX: 2,
      duration: 0.1,
      repeat: -1,
      yoyo: true,
      ease: 'none',
    });

    // Count up animation
    const scoreEl = document.getElementById('nc-final-score');
    gsap.from(scoreEl, {
      innerText: 0,
      duration: 2,
      snap: { innerText: 1 },
      ease: 'power2.out',
    });

    document.getElementById('nc-new-game')?.addEventListener('click', () => {
      gameManager.doNewGame();
    });
  }

  function render(snapshot) {
    const { game, roundInfo } = snapshot;
    
    // Update header
    const roundLevelEl = document.getElementById('nc-round-level');
    if (roundLevelEl) {
      roundLevelEl.textContent = `R${roundInfo.currentRound} L${roundInfo.currentLevel}`;
    }

    // Render based on phase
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
      case Phase.ROUND_END:
        if (snapshot.isGameOver) {
          renderGameOver(snapshot);
        } else {
          renderRoundStart(snapshot);
        }
        break;
      default:
        renderRoundStart(snapshot);
    }
  }

  // Subscribe to state changes
  const unsubscribe = gameManager.subscribe(render);

  // Initial render
  render(gameManager.getSnapshot());

  // Animate circuit background
  gsap.to(circuitBg, {
    backgroundPosition: '30px 30px',
    duration: 10,
    repeat: -1,
    ease: 'none',
  });

  // Return cleanup function
  return function cleanup() {
    unsubscribe();
    if (orbTimeline) orbTimeline.kill();
    gsap.killTweensOf('*');
    wrapper.remove();
  };
}
