// Shared Game State Manager
// Singleton pattern to ensure all frontend variants share the same game state

import {
  newGame,
  startRound,
  drawOrb,
  cashOut,
  continueToNextLevel,
  purchaseItem,
  exitShop,
  getGameState,
  getLevelState,
  getShopState,
  getAvailableActions,
  isGameOver,
  getFinalScore,
  getRoundInfo,
  Phase,
  OrbType,
  OutcomeStatus,
  MILESTONES,
  MAX_HEALTH,
  SHOP_ITEMS,
  ShopTier,
} from './index.js';

class GameStateManager {
  constructor() {
    this.state = newGame();
    this.subscribers = new Set();
    this.lastDrawnOrb = null;
    this.lastOutcome = null;
  }

  // Subscribe to state changes
  subscribe(callback) {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  }

  // Notify all subscribers
  notify() {
    const snapshot = this.getSnapshot();
    this.subscribers.forEach(cb => cb(snapshot));
  }

  // Get current state snapshot
  getSnapshot() {
    return {
      game: getGameState(this.state),
      level: getLevelState(this.state),
      shop: getShopState(this.state),
      actions: getAvailableActions(this.state),
      roundInfo: getRoundInfo(this.state),
      isGameOver: isGameOver(this.state),
      finalScore: isGameOver(this.state) ? getFinalScore(this.state) : null,
      lastDrawnOrb: this.lastDrawnOrb,
      lastOutcome: this.lastOutcome,
    };
  }

  // Game actions
  doStartRound() {
    const result = startRound(this.state);
    this.lastDrawnOrb = null;
    this.lastOutcome = null;
    this.notify();
    return result;
  }

  doDrawOrb() {
    const result = drawOrb(this.state);
    if (result.success) {
      this.lastDrawnOrb = result.orb;
      this.lastOutcome = result.outcome;
    }
    this.notify();
    return result;
  }

  doCashOut() {
    const result = cashOut(this.state);
    this.lastDrawnOrb = null;
    this.lastOutcome = null;
    this.notify();
    return result;
  }

  doContinueToNextLevel() {
    const result = continueToNextLevel(this.state);
    this.lastDrawnOrb = null;
    this.lastOutcome = null;
    this.notify();
    return result;
  }

  doPurchaseItem(itemId) {
    const result = purchaseItem(this.state, itemId);
    this.notify();
    return result;
  }

  doExitShop() {
    const result = exitShop(this.state);
    this.lastDrawnOrb = null;
    this.lastOutcome = null;
    this.notify();
    return result;
  }

  doNewGame() {
    this.state = newGame();
    this.lastDrawnOrb = null;
    this.lastOutcome = null;
    this.notify();
  }
}

// Singleton instance
export const gameManager = new GameStateManager();

// Re-export constants for convenience
export { Phase, OrbType, OutcomeStatus, MILESTONES, MAX_HEALTH, SHOP_ITEMS, ShopTier };
