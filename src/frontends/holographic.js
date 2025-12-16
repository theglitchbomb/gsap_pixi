// Holographic UI Frontend for Glitch Bomb
// Futuristic hologram projection aesthetic with transparent layers, rainbow refraction, floating elements

import gsap from 'gsap';
import { gameManager, Phase, OrbType, OutcomeStatus, MILESTONES, MAX_HEALTH, SHOP_ITEMS, ShopTier } from '../gameStateManager.js';

// Holographic color palette
const COLORS = {
  holoBlue: '#00d4ff',
  magenta: '#ff00ff',
  holoGreen: '#00ff88',
  voidBlack: '#0a0a1a',
  holoGold: '#ffd700',
  holoRed: '#ff3366',
  holoPurple: '#aa44ff',
  holoSilver: '#c0c0c0',
  panelBg: 'rgba(10, 10, 26, 0.7)',
  panelBorder: 'rgba(0, 212, 255, 0.4)',
};

// Orb type color mapping
const ORB_COLORS = {
  [OrbType.POINT]: COLORS.holoBlue,
  [OrbType.BOMB]: COLORS.holoRed,
  [OrbType.HEALTH]: COLORS.holoGreen,
  [OrbType.MULTIPLIER]: COLORS.holoGold,
  [OrbType.GLITCH_CHIPS]: COLORS.holoPurple,
  [OrbType.MOONROCKS]: COLORS.holoSilver,
  [OrbType.POINTS_PER_ANYORB]: COLORS.holoBlue,
  [OrbType.POINTS_PER_BOMBPULLED]: COLORS.magenta,
};

// Generate base CSS styles
function getStyles() {
  return `
    @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700&display=swap');

    .holo-container {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100vh;
      max-height: 100vh;
      overflow: hidden;
      background: ${COLORS.voidBlack};
      font-family: 'Orbitron', 'Segoe UI', sans-serif;
      color: ${COLORS.holoBlue};
      display: flex;
      flex-direction: column;
      user-select: none;
    }

    .holo-bg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: 
        linear-gradient(0deg, transparent 24%, rgba(0, 212, 255, 0.03) 25%, rgba(0, 212, 255, 0.03) 26%, transparent 27%, transparent 74%, rgba(0, 212, 255, 0.03) 75%, rgba(0, 212, 255, 0.03) 76%, transparent 77%),
        linear-gradient(90deg, transparent 24%, rgba(0, 212, 255, 0.03) 25%, rgba(0, 212, 255, 0.03) 26%, transparent 27%, transparent 74%, rgba(0, 212, 255, 0.03) 75%, rgba(0, 212, 255, 0.03) 76%, transparent 77%);
      background-size: 50px 50px;
      pointer-events: none;
    }

    .holo-scanlines {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: repeating-linear-gradient(
        0deg,
        transparent,
        transparent 2px,
        rgba(0, 212, 255, 0.02) 2px,
        rgba(0, 212, 255, 0.02) 4px
      );
      pointer-events: none;
      z-index: 100;
    }

    .holo-content {
      position: relative;
      z-index: 1;
      flex: 1;
      display: flex;
      flex-direction: column;
      padding: 8px;
      gap: 8px;
      max-height: 100vh;
      overflow: hidden;
    }

    .holo-panel {
      background: ${COLORS.panelBg};
      border: 1px solid ${COLORS.panelBorder};
      border-radius: 8px;
      padding: 10px;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      position: relative;
      box-shadow: 
        0 0 20px rgba(0, 212, 255, 0.1),
        inset 0 0 20px rgba(0, 212, 255, 0.05);
    }

    .holo-panel::before {
      content: '';
      position: absolute;
      top: -1px;
      left: -1px;
      right: -1px;
      bottom: -1px;
      border-radius: 8px;
      background: linear-gradient(135deg, 
        rgba(0, 212, 255, 0.3), 
        rgba(255, 0, 255, 0.1), 
        rgba(0, 255, 136, 0.1),
        rgba(0, 212, 255, 0.3)
      );
      z-index: -1;
      opacity: 0.5;
    }

    .holo-title {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 2px;
      margin-bottom: 8px;
      text-shadow: 
        0 0 10px ${COLORS.holoBlue},
        2px 0 0 rgba(255, 0, 255, 0.3),
        -2px 0 0 rgba(0, 255, 136, 0.3);
    }

    .holo-text {
      font-size: 12px;
      text-shadow: 0 0 5px currentColor;
    }

    .holo-value {
      font-size: 18px;
      font-weight: 700;
      text-shadow: 
        0 0 10px currentColor,
        1px 0 0 rgba(255, 0, 255, 0.5),
        -1px 0 0 rgba(0, 255, 136, 0.5);
    }

    .holo-btn {
      background: linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(255, 0, 255, 0.1));
      border: 1px solid ${COLORS.holoBlue};
      border-radius: 6px;
      color: ${COLORS.holoBlue};
      font-family: 'Orbitron', sans-serif;
      font-size: 12px;
      font-weight: 700;
      padding: 12px 16px;
      cursor: pointer;
      text-transform: uppercase;
      letter-spacing: 1px;
      transition: all 0.2s;
      text-shadow: 0 0 10px ${COLORS.holoBlue};
      box-shadow: 
        0 0 15px rgba(0, 212, 255, 0.3),
        inset 0 0 15px rgba(0, 212, 255, 0.1);
      position: relative;
      overflow: hidden;
    }

    .holo-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
      transition: left 0.5s;
    }

    .holo-btn:hover::before {
      left: 100%;
    }

    .holo-btn:active {
      transform: scale(0.98);
      box-shadow: 
        0 0 25px rgba(0, 212, 255, 0.5),
        inset 0 0 25px rgba(0, 212, 255, 0.2);
    }

    .holo-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .holo-btn--primary {
      background: linear-gradient(135deg, rgba(0, 212, 255, 0.4), rgba(255, 0, 255, 0.2));
      font-size: 14px;
      padding: 14px 20px;
    }

    .holo-btn--danger {
      border-color: ${COLORS.holoRed};
      color: ${COLORS.holoRed};
      text-shadow: 0 0 10px ${COLORS.holoRed};
      box-shadow: 
        0 0 15px rgba(255, 51, 102, 0.3),
        inset 0 0 15px rgba(255, 51, 102, 0.1);
    }

    .holo-btn--success {
      border-color: ${COLORS.holoGreen};
      color: ${COLORS.holoGreen};
      text-shadow: 0 0 10px ${COLORS.holoGreen};
      box-shadow: 
        0 0 15px rgba(0, 255, 136, 0.3),
        inset 0 0 15px rgba(0, 255, 136, 0.1);
    }

    .holo-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-shrink: 0;
    }

    .holo-stats {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .holo-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 50px;
    }

    .holo-stat__label {
      font-size: 8px;
      text-transform: uppercase;
      letter-spacing: 1px;
      opacity: 0.7;
    }

    .holo-stat__value {
      font-size: 16px;
      font-weight: 700;
    }

    .holo-hearts {
      display: flex;
      gap: 4px;
    }

    .holo-heart {
      width: 18px;
      height: 18px;
      position: relative;
    }

    .holo-heart::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-45deg);
      width: 10px;
      height: 10px;
      background: ${COLORS.holoGreen};
      box-shadow: 0 0 10px ${COLORS.holoGreen};
    }

    .holo-heart::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-45deg);
      width: 10px;
      height: 10px;
      background: transparent;
      border-radius: 50% 50% 0 0;
    }

    .holo-heart--empty::before {
      background: rgba(0, 255, 136, 0.2);
      box-shadow: none;
    }

    .holo-progress {
      height: 8px;
      background: rgba(0, 212, 255, 0.1);
      border-radius: 4px;
      overflow: hidden;
      border: 1px solid rgba(0, 212, 255, 0.3);
    }

    .holo-progress__bar {
      height: 100%;
      background: linear-gradient(90deg, ${COLORS.holoBlue}, ${COLORS.magenta}, ${COLORS.holoGreen});
      border-radius: 4px;
      transition: width 0.3s ease;
      box-shadow: 0 0 10px ${COLORS.holoBlue};
    }

    .holo-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-height: 0;
      overflow: hidden;
    }

    .holo-orb-display {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 120px;
      position: relative;
    }

    .holo-orb {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: 700;
      position: relative;
      background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.3), transparent 60%);
    }

    .holo-orb::before {
      content: '';
      position: absolute;
      top: -4px;
      left: -4px;
      right: -4px;
      bottom: -4px;
      border-radius: 50%;
      border: 2px solid currentColor;
      opacity: 0.5;
      animation: holo-pulse 2s ease-in-out infinite;
    }

    .holo-orb::after {
      content: '';
      position: absolute;
      top: -8px;
      left: -8px;
      right: -8px;
      bottom: -8px;
      border-radius: 50%;
      border: 1px solid currentColor;
      opacity: 0.2;
      animation: holo-pulse 2s ease-in-out infinite 0.5s;
    }

    @keyframes holo-pulse {
      0%, 100% { transform: scale(1); opacity: 0.5; }
      50% { transform: scale(1.1); opacity: 0.2; }
    }

    .holo-orb-label {
      margin-top: 8px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .holo-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex-shrink: 0;
    }

    .holo-actions--row {
      flex-direction: row;
    }

    .holo-actions--row .holo-btn {
      flex: 1;
    }

    .holo-shop {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
      overflow: hidden;
    }

    .holo-shop__items {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-right: 4px;
    }

    .holo-shop__items::-webkit-scrollbar {
      width: 4px;
    }

    .holo-shop__items::-webkit-scrollbar-track {
      background: rgba(0, 212, 255, 0.1);
      border-radius: 2px;
    }

    .holo-shop__items::-webkit-scrollbar-thumb {
      background: ${COLORS.holoBlue};
      border-radius: 2px;
    }

    .holo-shop__tier {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 2px;
      padding: 4px 0;
      border-bottom: 1px solid rgba(0, 212, 255, 0.2);
      margin-top: 4px;
    }

    .holo-shop__tier--common { color: ${COLORS.holoBlue}; }
    .holo-shop__tier--rare { color: ${COLORS.magenta}; }
    .holo-shop__tier--cosmic { color: ${COLORS.holoGold}; }

    .holo-shop-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px;
      background: rgba(0, 212, 255, 0.05);
      border: 1px solid rgba(0, 212, 255, 0.2);
      border-radius: 6px;
    }

    .holo-shop-item__icon {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 700;
      flex-shrink: 0;
      box-shadow: 0 0 10px currentColor;
    }

    .holo-shop-item__info {
      flex: 1;
      min-width: 0;
    }

    .holo-shop-item__name {
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .holo-shop-item__desc {
      font-size: 9px;
      opacity: 0.7;
    }

    .holo-shop-item__buy {
      padding: 6px 10px;
      font-size: 10px;
    }

    .holo-game-over {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 16px;
      flex: 1;
    }

    .holo-game-over__title {
      font-size: 24px;
      font-weight: 700;
      text-transform: uppercase;
      text-shadow: 
        0 0 20px ${COLORS.magenta},
        3px 0 0 rgba(0, 255, 136, 0.5),
        -3px 0 0 rgba(0, 212, 255, 0.5);
      animation: holo-glitch 3s ease-in-out infinite;
    }

    @keyframes holo-glitch {
      0%, 100% { transform: translate(0); }
      2% { transform: translate(-2px, 1px); }
      4% { transform: translate(2px, -1px); }
      6% { transform: translate(0); }
    }

    .holo-game-over__score {
      font-size: 36px;
      font-weight: 700;
      color: ${COLORS.holoGold};
      text-shadow: 0 0 30px ${COLORS.holoGold};
    }

    .holo-game-over__label {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 2px;
      opacity: 0.7;
    }

    .holo-round-start {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 16px;
      flex: 1;
    }

    .holo-round-start__round {
      font-size: 20px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .holo-level-complete {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      flex: 1;
    }

    .holo-level-complete__title {
      font-size: 18px;
      font-weight: 700;
      color: ${COLORS.holoGreen};
      text-shadow: 0 0 15px ${COLORS.holoGreen};
    }

    .holo-level-complete__points {
      font-size: 28px;
      font-weight: 700;
    }

    .holo-hexagon {
      position: absolute;
      width: 60px;
      height: 35px;
      opacity: 0.1;
      pointer-events: none;
    }

    .holo-hexagon::before,
    .holo-hexagon::after {
      content: '';
      position: absolute;
      width: 0;
      border-left: 30px solid transparent;
      border-right: 30px solid transparent;
    }

    .holo-hexagon::before {
      bottom: 100%;
      border-bottom: 17px solid ${COLORS.holoBlue};
    }

    .holo-hexagon::after {
      top: 100%;
      border-top: 17px solid ${COLORS.holoBlue};
    }

    .holo-floating {
      animation: holo-float 4s ease-in-out infinite;
    }

    @keyframes holo-float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }
  `;
}

// Helper to create element with class
function createElement(tag, className, textContent) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (textContent) el.textContent = textContent;
  return el;
}

// Format orb type for display
function formatOrbType(type) {
  const names = {
    [OrbType.POINT]: 'Points',
    [OrbType.BOMB]: 'Bomb',
    [OrbType.HEALTH]: 'Health',
    [OrbType.MULTIPLIER]: 'Multiplier',
    [OrbType.GLITCH_CHIPS]: 'Chips',
    [OrbType.MOONROCKS]: 'Moon Rocks',
    [OrbType.POINTS_PER_ANYORB]: 'Pts/Orb',
    [OrbType.POINTS_PER_BOMBPULLED]: 'Pts/Bomb',
  };
  return names[type] || type;
}

// Format orb value for display
function formatOrbValue(orb) {
  if (orb.type === OrbType.MULTIPLIER) {
    return `+${orb.value}x`;
  }
  if (orb.type === OrbType.HEALTH) {
    return `+${orb.value} HP`;
  }
  if (orb.type === OrbType.BOMB) {
    return `-${orb.value}`;
  }
  return `+${orb.value}`;
}

// Get orb icon symbol
function getOrbIcon(type) {
  const icons = {
    [OrbType.POINT]: 'P',
    [OrbType.BOMB]: 'B',
    [OrbType.HEALTH]: '+',
    [OrbType.MULTIPLIER]: 'x',
    [OrbType.GLITCH_CHIPS]: 'C',
    [OrbType.MOONROCKS]: 'M',
    [OrbType.POINTS_PER_ANYORB]: 'O',
    [OrbType.POINTS_PER_BOMBPULLED]: 'D',
  };
  return icons[type] || '?';
}

export function createHolographicUI(container) {
  // Inject styles
  const styleEl = document.createElement('style');
  styleEl.textContent = getStyles();
  document.head.appendChild(styleEl);

  // Create main container
  const wrapper = createElement('div', 'holo-container');
  
  // Background effects
  const bg = createElement('div', 'holo-bg');
  const scanlines = createElement('div', 'holo-scanlines');
  wrapper.appendChild(bg);
  wrapper.appendChild(scanlines);

  // Add some floating hexagons for decoration
  for (let i = 0; i < 5; i++) {
    const hex = createElement('div', 'holo-hexagon');
    hex.style.left = `${Math.random() * 80 + 10}%`;
    hex.style.top = `${Math.random() * 80 + 10}%`;
    hex.style.animationDelay = `${Math.random() * 2}s`;
    wrapper.appendChild(hex);
  }

  // Content wrapper
  const content = createElement('div', 'holo-content');
  wrapper.appendChild(content);

  // State tracking for animations
  let currentPhase = null;
  let orbElements = [];

  // Render function
  function render(state) {
    content.innerHTML = '';
    const { game, level, shop, actions, roundInfo, isGameOver: gameOver, finalScore, lastDrawnOrb } = state;

    // Apply glitch effect on phase change
    if (currentPhase !== game.phase) {
      applyGlitchTransition(wrapper);
      currentPhase = game.phase;
    }

    // Always show header with moon rocks
    const header = renderHeader(game, roundInfo);
    content.appendChild(header);

    // Phase-specific content
    switch (game.phase) {
      case Phase.ROUND_START:
        content.appendChild(renderRoundStart(game, roundInfo, actions));
        break;
      case Phase.LEVEL_ACTIVE:
        content.appendChild(renderLevelActive(game, level, actions, lastDrawnOrb));
        break;
      case Phase.LEVEL_COMPLETE:
        content.appendChild(renderLevelComplete(game, level, actions));
        break;
      case Phase.SHOP:
        content.appendChild(renderShop(shop, game, actions));
        break;
      case Phase.GAME_OVER:
      case Phase.ROUND_END:
        if (gameOver) {
          content.appendChild(renderGameOver(finalScore, actions));
        } else {
          // Waiting for next round
          content.appendChild(renderRoundStart(game, roundInfo, actions));
        }
        break;
    }

    // Apply floating animation to panels
    requestAnimationFrame(() => {
      const panels = content.querySelectorAll('.holo-panel');
      panels.forEach((panel, i) => {
        gsap.fromTo(panel, 
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.3, delay: i * 0.05 }
        );
      });
    });
  }

  function renderHeader(game, roundInfo) {
    const header = createElement('div', 'holo-panel holo-header holo-floating');
    
    const stats = createElement('div', 'holo-stats');
    
    // Moon Rocks
    const moonRocksStat = createElement('div', 'holo-stat');
    const mrLabel = createElement('span', 'holo-stat__label', 'Moon Rocks');
    const mrValue = createElement('span', 'holo-stat__value', game.moonRocks.toLocaleString());
    mrValue.style.color = COLORS.holoSilver;
    moonRocksStat.appendChild(mrLabel);
    moonRocksStat.appendChild(mrValue);
    stats.appendChild(moonRocksStat);

    // Round
    const roundStat = createElement('div', 'holo-stat');
    const roundLabel = createElement('span', 'holo-stat__label', 'Round');
    const roundValue = createElement('span', 'holo-stat__value', `${roundInfo.currentRound}/5`);
    roundStat.appendChild(roundLabel);
    roundStat.appendChild(roundValue);
    stats.appendChild(roundStat);

    // Level (if in active phase)
    if (game.phase === Phase.LEVEL_ACTIVE || game.phase === Phase.LEVEL_COMPLETE) {
      const levelStat = createElement('div', 'holo-stat');
      const levelLabel = createElement('span', 'holo-stat__label', 'Level');
      const levelValue = createElement('span', 'holo-stat__value', `${roundInfo.currentLevel}/7`);
      levelStat.appendChild(levelLabel);
      levelStat.appendChild(levelValue);
      stats.appendChild(levelStat);
    }

    header.appendChild(stats);

    // Glitch Chips (if applicable)
    if (game.phase === Phase.SHOP || game.phase === Phase.LEVEL_ACTIVE || game.phase === Phase.LEVEL_COMPLETE) {
      const chipsStat = createElement('div', 'holo-stat');
      const chipsLabel = createElement('span', 'holo-stat__label', 'Chips');
      const chipsValue = createElement('span', 'holo-stat__value', game.glitchChips.toString());
      chipsValue.style.color = COLORS.holoPurple;
      chipsStat.appendChild(chipsLabel);
      chipsStat.appendChild(chipsValue);
      header.appendChild(chipsStat);
    }

    return header;
  }

  function renderRoundStart(game, roundInfo, actions) {
    const section = createElement('div', 'holo-main');
    
    const center = createElement('div', 'holo-round-start');
    
    const title = createElement('div', 'holo-title', 'Glitch Bomb');
    title.style.fontSize = '24px';
    title.style.marginBottom = '16px';
    center.appendChild(title);

    const roundText = createElement('div', 'holo-round-start__round');
    roundText.textContent = `Round ${roundInfo.currentRound}`;
    roundText.style.color = COLORS.holoBlue;
    center.appendChild(roundText);

    const costText = createElement('div', 'holo-text');
    costText.textContent = `Entry Cost: 10 Moon Rocks`;
    costText.style.marginTop = '8px';
    center.appendChild(costText);

    section.appendChild(center);

    // Start button
    const actionsDiv = createElement('div', 'holo-actions');
    const startBtn = createElement('button', 'holo-btn holo-btn--primary', 'Start Round');
    startBtn.disabled = !actions.startRound;
    startBtn.onclick = () => {
      applyButtonPulse(startBtn);
      gameManager.doStartRound();
    };
    actionsDiv.appendChild(startBtn);
    section.appendChild(actionsDiv);

    return section;
  }

  function renderLevelActive(game, level, actions, lastDrawnOrb) {
    const section = createElement('div', 'holo-main');

    // Health and multiplier row
    const statusPanel = createElement('div', 'holo-panel');
    
    const statusRow = createElement('div', 'holo-stats');
    statusRow.style.justifyContent = 'space-between';
    statusRow.style.width = '100%';

    // Hearts
    const heartsDiv = createElement('div', 'holo-hearts');
    for (let i = 0; i < MAX_HEALTH; i++) {
      const heart = createElement('div', `holo-heart ${i < level.health ? '' : 'holo-heart--empty'}`);
      heartsDiv.appendChild(heart);
    }
    statusRow.appendChild(heartsDiv);

    // Multiplier
    const multDiv = createElement('div', 'holo-stat');
    const multLabel = createElement('span', 'holo-stat__label', 'Mult');
    const multValue = createElement('span', 'holo-stat__value', `${level.multiplier.toFixed(1)}x`);
    multValue.style.color = COLORS.holoGold;
    multDiv.appendChild(multLabel);
    multDiv.appendChild(multValue);
    statusRow.appendChild(multDiv);

    // Orbs remaining
    const orbsDiv = createElement('div', 'holo-stat');
    const orbsLabel = createElement('span', 'holo-stat__label', 'Orbs');
    const orbsValue = createElement('span', 'holo-stat__value', level.orbsRemaining.toString());
    orbsDiv.appendChild(orbsLabel);
    orbsDiv.appendChild(orbsValue);
    statusRow.appendChild(orbsDiv);

    statusPanel.appendChild(statusRow);
    section.appendChild(statusPanel);

    // Points progress
    const progressPanel = createElement('div', 'holo-panel');
    const milestone = MILESTONES[game.level - 1] || MILESTONES[0];
    
    const pointsRow = createElement('div', 'holo-stats');
    pointsRow.style.justifyContent = 'space-between';
    pointsRow.style.marginBottom = '8px';
    
    const pointsLabel = createElement('span', 'holo-text', 'Points');
    const pointsValue = createElement('span', 'holo-value', `${level.points} / ${milestone}`);
    pointsRow.appendChild(pointsLabel);
    pointsRow.appendChild(pointsValue);
    progressPanel.appendChild(pointsRow);

    const progress = createElement('div', 'holo-progress');
    const progressBar = createElement('div', 'holo-progress__bar');
    const percent = Math.min(100, (level.points / milestone) * 100);
    progressBar.style.width = `${percent}%`;
    progress.appendChild(progressBar);
    progressPanel.appendChild(progress);

    section.appendChild(progressPanel);

    // Orb display area
    const orbDisplay = createElement('div', 'holo-panel holo-orb-display holo-floating');
    
    if (lastDrawnOrb) {
      const orb = renderOrb(lastDrawnOrb);
      orbDisplay.appendChild(orb);
      
      const label = createElement('div', 'holo-orb-label');
      label.textContent = `${formatOrbType(lastDrawnOrb.type)} ${formatOrbValue(lastDrawnOrb)}`;
      label.style.color = ORB_COLORS[lastDrawnOrb.type] || COLORS.holoBlue;
      orbDisplay.appendChild(label);

      // Animate orb appearance
      requestAnimationFrame(() => {
        gsap.fromTo(orb, 
          { scale: 0, rotation: -180 },
          { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(1.7)' }
        );
      });
    } else {
      const placeholder = createElement('div', 'holo-text', 'Draw an orb');
      placeholder.style.opacity = '0.5';
      orbDisplay.appendChild(placeholder);
    }

    section.appendChild(orbDisplay);

    // Draw button
    const actionsDiv = createElement('div', 'holo-actions');
    const drawBtn = createElement('button', 'holo-btn holo-btn--primary', 'Draw Orb');
    drawBtn.disabled = !actions.drawOrb;
    drawBtn.onclick = () => {
      applyButtonPulse(drawBtn);
      gameManager.doDrawOrb();
    };
    actionsDiv.appendChild(drawBtn);
    section.appendChild(actionsDiv);

    return section;
  }

  function renderOrb(orb) {
    const orbEl = createElement('div', 'holo-orb');
    const color = ORB_COLORS[orb.type] || COLORS.holoBlue;
    orbEl.style.color = color;
    orbEl.style.border = `2px solid ${color}`;
    orbEl.style.boxShadow = `0 0 30px ${color}, inset 0 0 20px ${color}`;
    orbEl.textContent = getOrbIcon(orb.type);

    // Special effect for bombs
    if (orb.type === OrbType.BOMB) {
      orbEl.style.animation = 'holo-glitch 0.5s ease-in-out infinite';
    }

    return orbEl;
  }

  function renderLevelComplete(game, level, actions) {
    const section = createElement('div', 'holo-main');
    
    const center = createElement('div', 'holo-level-complete');
    
    const title = createElement('div', 'holo-level-complete__title', 'Level Complete!');
    center.appendChild(title);

    const points = createElement('div', 'holo-level-complete__points');
    points.textContent = `${level.points} Points`;
    points.style.color = COLORS.holoBlue;
    center.appendChild(points);

    const info = createElement('div', 'holo-text');
    if (actions.continueLevel) {
      info.innerHTML = `Cash Out: <span style="color: ${COLORS.holoSilver}">+${level?.points || 0} MR</span><br>Continue: <span style="color: ${COLORS.holoPurple}">+${level?.points || 0} Chips</span>`;
    } else {
      info.innerHTML = `Auto Cash Out: <span style="color: ${COLORS.holoSilver}">+${level?.points || 0} MR</span>`;
    }
    center.appendChild(info);

    section.appendChild(center);

    // Action buttons
    const actionsDiv = createElement('div', 'holo-actions holo-actions--row');
    
    const cashOutBtn = createElement('button', 'holo-btn holo-btn--success', 'Cash Out');
    cashOutBtn.disabled = !actions.cashOut;
    cashOutBtn.onclick = () => {
      applyButtonPulse(cashOutBtn);
      gameManager.doCashOut();
    };
    actionsDiv.appendChild(cashOutBtn);

    if (actions.continueLevel) {
      const continueBtn = createElement('button', 'holo-btn holo-btn--primary', 'Continue');
      continueBtn.onclick = () => {
        applyButtonPulse(continueBtn);
        gameManager.doContinueToNextLevel();
      };
      actionsDiv.appendChild(continueBtn);
    }

    section.appendChild(actionsDiv);

    return section;
  }

  function renderShop(shop, game, actions) {
    const section = createElement('div', 'holo-shop');

    const header = createElement('div', 'holo-panel');
    const title = createElement('div', 'holo-title', 'Holoshop');
    header.appendChild(title);
    
    const chipsInfo = createElement('div', 'holo-text');
    chipsInfo.innerHTML = `Glitch Chips: <span style="color: ${COLORS.holoPurple}; font-weight: bold;">${shop?.glitchChips || 0}</span>`;
    header.appendChild(chipsInfo);
    section.appendChild(header);

    // Shop items grouped by tier
    const itemsContainer = createElement('div', 'holo-shop__items');
    
    const tiers = [
      { tier: ShopTier.COMMON, name: 'Common', color: COLORS.holoBlue },
      { tier: ShopTier.RARE, name: 'Rare', color: COLORS.magenta },
      { tier: ShopTier.COSMIC, name: 'Cosmic', color: COLORS.holoGold },
    ];

    tiers.forEach(({ tier, name, color }) => {
      const tierItems = (shop?.items || []).filter(item => item.tier === tier);
      if (tierItems.length === 0) return;

      const tierHeader = createElement('div', `holo-shop__tier holo-shop__tier--${tier}`);
      tierHeader.textContent = name;
      itemsContainer.appendChild(tierHeader);

      tierItems.forEach(item => {
        const itemEl = renderShopItem(item, shop?.glitchChips || 0, actions);
        itemsContainer.appendChild(itemEl);
      });
    });

    section.appendChild(itemsContainer);

    // Exit shop button
    const actionsDiv = createElement('div', 'holo-actions');
    const exitBtn = createElement('button', 'holo-btn', 'Exit Shop');
    exitBtn.onclick = () => {
      applyButtonPulse(exitBtn);
      gameManager.doExitShop();
    };
    actionsDiv.appendChild(exitBtn);
    section.appendChild(actionsDiv);

    return section;
  }

  function renderShopItem(item, chips, actions) {
    const itemEl = createElement('div', 'holo-shop-item');
    
    const color = ORB_COLORS[item.orb.type] || COLORS.holoBlue;
    const price = item.currentPrice || item.currentCost;
    
    // Icon
    const icon = createElement('div', 'holo-shop-item__icon');
    icon.style.color = color;
    icon.style.border = `1px solid ${color}`;
    icon.textContent = getOrbIcon(item.orb.type);
    itemEl.appendChild(icon);

    // Info
    const info = createElement('div', 'holo-shop-item__info');
    const name = createElement('div', 'holo-shop-item__name');
    name.textContent = `${formatOrbType(item.orb.type)} ${formatOrbValue(item.orb)}`;
    name.style.color = color;
    info.appendChild(name);
    
    const desc = createElement('div', 'holo-shop-item__desc');
    desc.textContent = item.tier.charAt(0).toUpperCase() + item.tier.slice(1);
    info.appendChild(desc);
    itemEl.appendChild(info);

    // Buy button
    const buyBtn = createElement('button', 'holo-shop-item__buy holo-btn');
    buyBtn.textContent = `${price}`;
    buyBtn.disabled = chips < price;
    buyBtn.onclick = (e) => {
      e.stopPropagation();
      applyButtonPulse(buyBtn);
      gameManager.doPurchaseItem(item.id);
    };
    itemEl.appendChild(buyBtn);

    return itemEl;
  }

  function renderGameOver(finalScore, actions) {
    const section = createElement('div', 'holo-main');
    
    const center = createElement('div', 'holo-game-over');
    
    const title = createElement('div', 'holo-game-over__title', 'Game Over');
    center.appendChild(title);

    const scoreLabel = createElement('div', 'holo-game-over__label', 'Final Score');
    center.appendChild(scoreLabel);

    const score = createElement('div', 'holo-game-over__score');
    const scoreValue = finalScore?.finalMoonRocks ?? 0;
    score.textContent = scoreValue.toLocaleString();
    center.appendChild(score);

    const mrLabel = createElement('div', 'holo-text', 'Moon Rocks');
    mrLabel.style.marginTop = '-8px';
    center.appendChild(mrLabel);

    section.appendChild(center);

    // New game button
    const actionsDiv = createElement('div', 'holo-actions');
    const newGameBtn = createElement('button', 'holo-btn holo-btn--primary', 'New Game');
    newGameBtn.onclick = () => {
      applyButtonPulse(newGameBtn);
      gameManager.doNewGame();
    };
    actionsDiv.appendChild(newGameBtn);
    section.appendChild(actionsDiv);

    return section;
  }

  // GSAP Animation helpers
  function applyButtonPulse(btn) {
    gsap.fromTo(btn, 
      { scale: 1 },
      { 
        scale: 0.95, 
        duration: 0.1, 
        yoyo: true, 
        repeat: 1,
        ease: 'power2.inOut'
      }
    );
  }

  function applyGlitchTransition(element) {
    const tl = gsap.timeline();
    tl.to(element, {
      duration: 0.05,
      x: -3,
      filter: 'hue-rotate(90deg)',
      ease: 'steps(1)'
    })
    .to(element, {
      duration: 0.05,
      x: 3,
      filter: 'hue-rotate(-90deg)',
      ease: 'steps(1)'
    })
    .to(element, {
      duration: 0.05,
      x: -2,
      filter: 'hue-rotate(45deg)',
      ease: 'steps(1)'
    })
    .to(element, {
      duration: 0.05,
      x: 0,
      filter: 'none',
      ease: 'steps(1)'
    });
  }

  // Add floating animation to background hexagons
  function animateBackground() {
    const hexagons = wrapper.querySelectorAll('.holo-hexagon');
    hexagons.forEach((hex, i) => {
      gsap.to(hex, {
        y: -20,
        duration: 3 + i * 0.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: i * 0.3
      });
      gsap.to(hex, {
        opacity: 0.15,
        duration: 2 + i * 0.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: i * 0.2
      });
    });
  }

  // Mount to container
  container.appendChild(wrapper);
  animateBackground();

  // Subscribe to game state
  const unsubscribe = gameManager.subscribe(render);

  // Initial render
  render(gameManager.getSnapshot());

  // Return cleanup function
  return function cleanup() {
    unsubscribe();
    styleEl.remove();
    wrapper.remove();
    gsap.killTweensOf('*');
  };
}
