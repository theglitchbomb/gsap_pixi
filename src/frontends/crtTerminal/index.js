// CRT Terminal Frontend for Glitch Bomb
// Old school CRT monitor aesthetic with heavy glitch effects, phosphor glow, noise, and terminal vibes
// 
// This is the main orchestrator that wires together:
// - Effects (flicker, interference, noise, glitch)
// - Components (orbs, buttons, stats)
// - Screens (boot, round start, level active, level complete, shop, game over)

import './styles.css';
import { gameManager, Phase } from '../../gameStateManager.js';
import { createCRTContainerHTML } from './utils.js';
import { 
  createFlickerEffect, 
  createInterferenceEffect, 
  createNoiseEffect,
  triggerGlitch 
} from './effects/index.js';
import {
  renderBootScreen,
  renderRoundStartScreen,
  renderLevelActiveScreen,
  renderLevelCompleteScreen,
  renderShopScreen,
  renderGameOverScreen,
} from './screens/index.js';

/**
 * Create the CRT Terminal UI
 * @param {HTMLElement} container - Container element to render into
 * @returns {Function} Cleanup function
 */
export function createCRTTerminalUI(container) {
  // State
  let unsubscribe = null;
  let effects = [];
  let booted = false;
  let bootAbortController = null;
  
  // Create main structure
  const crtContainer = document.createElement('div');
  crtContainer.className = 'crt-container';
  crtContainer.innerHTML = createCRTContainerHTML();
  container.appendChild(crtContainer);
  
  // Get element references
  const elements = {
    mainArea: crtContainer.querySelector('.crt-main'),
    headerRight: crtContainer.querySelector('.header-right'),
    footer: crtContainer.querySelector('.crt-footer'),
    flickerEl: crtContainer.querySelector('.crt-flicker'),
    glitchEl: crtContainer.querySelector('.crt-glitch'),
    interferenceEl: crtContainer.querySelector('.crt-interference'),
    noiseEl: crtContainer.querySelector('.crt-noise'),
    screen: crtContainer.querySelector('.crt-screen'),
  };
  
  // Initialize effects
  effects = [
    createFlickerEffect(elements.flickerEl),
    createInterferenceEffect(elements.interferenceEl),
    createNoiseEffect(elements.noiseEl),
  ];
  effects.forEach(e => e.start());
  
  /**
   * Skip the boot sequence
   */
  function skipBoot() {
    if (booted) return;
    if (bootAbortController) {
      bootAbortController.abort();
    }
    booted = true;
    render(gameManager.getSnapshot());
  }
  
  /**
   * Show the boot sequence animation
   */
  async function showBootSequence() {
    bootAbortController = new AbortController();
    const signal = bootAbortController.signal;
    
    const bootScreen = renderBootScreen();
    elements.mainArea.innerHTML = bootScreen.html;
    
    // Add click listener to skip
    const clickHandler = () => skipBoot();
    crtContainer.addEventListener('click', clickHandler, { once: true });
    
    await bootScreen.runSequence(elements.mainArea, {
      signal,
      onGlitch: triggerGlitch,
      onComplete: () => {
        booted = true;
        crtContainer.removeEventListener('click', clickHandler);
        render(gameManager.getSnapshot());
      },
    });
    
    // Clean up click handler if sequence completed normally
    crtContainer.removeEventListener('click', clickHandler);
  }
  
  /**
   * Render the current game state
   * @param {Object} snapshot - Game state snapshot
   */
  function render(snapshot) {
    if (!booted) return;
    
    const { game } = snapshot;
    let screen;
    
    // Select and render the appropriate screen
    switch (game.phase) {
      case Phase.ROUND_START:
        screen = renderRoundStartScreen(snapshot);
        break;
      case Phase.LEVEL_ACTIVE:
        screen = renderLevelActiveScreen(snapshot);
        break;
      case Phase.LEVEL_COMPLETE:
        screen = renderLevelCompleteScreen(snapshot);
        break;
      case Phase.SHOP:
        screen = renderShopScreen(snapshot);
        break;
      case Phase.GAME_OVER:
        screen = renderGameOverScreen(snapshot);
        break;
      default:
        return;
    }
    
    // Update main content
    elements.mainArea.innerHTML = screen.html;
    
    // Attach event listeners with callbacks
    const callbacks = {
      // Round Start callbacks
      onStartRound: () => gameManager.doStartRound(),
      
      // Level Active callbacks
      onDrawOrb: () => gameManager.doDrawOrb(),
      onForfeit: () => gameManager.doForfeitLevel(),
      
      // Level Complete callbacks
      onCashOut: () => gameManager.doCashOut(),
      onContinue: () => gameManager.doContinueToNextLevel(),
      
      // Shop callbacks
      onPurchase: (id) => gameManager.doPurchaseItem(id),
      onExitShop: () => gameManager.doExitShop(),
      
      // Game Over callbacks
      onNewGame: () => {
        booted = false;
        gameManager.doNewGame();
        showBootSequence();
      },
      
      // Shared callbacks
      onGlitch: triggerGlitch,
      getScreenElement: () => elements.screen,
    };
    
    screen.attachListeners(elements.mainArea, callbacks);
    
    // Update header and footer chrome
    const chrome = screen.updateChrome();
    elements.headerRight.textContent = chrome.headerRight;
    elements.footer.textContent = chrome.footer;
  }
  
  // Subscribe to game state changes
  unsubscribe = gameManager.subscribe(render);
  
  // Start boot sequence
  showBootSequence();
  
  // Return cleanup function
  return function cleanup() {
    if (unsubscribe) unsubscribe();
    effects.forEach(e => e.destroy());
    crtContainer.remove();
  };
}
