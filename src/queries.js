// Glitch Bomb - Query Functions (Read-only)

import {
  LEVEL_COSTS,
  MILESTONES,
  MAX_LEVEL,
  MAX_ROUND,
  Phase,
  SHOP_ITEMS,
} from './constants.js';

/**
 * Get a snapshot of the current game state for display
 * @param {Object} state - Game state
 * @returns {Object} Game snapshot
 */
export function getGameState(state) {
  const snapshot = {
    moonRocks: state.moonRocks,
    round: state.round,
    level: state.roundState?.level ?? 0,
    phase: state.phase,
    glitchChips: state.roundState?.glitchChips ?? 0,
    purchasedOrbCount: state.roundState?.purchasedOrbs?.length ?? 0,
  };

  // Add level-specific info when level is active
  if (state.levelState && state.phase === Phase.LEVEL_ACTIVE) {
    snapshot.points = state.levelState.points;
    snapshot.health = state.levelState.health;
    snapshot.multiplier = state.levelState.multiplier;
    snapshot.milestone = MILESTONES[state.roundState.level - 1];
    snapshot.orbsRemaining = state.levelState.bagIndex.length;
  }

  // Add level complete info
  if (state.levelState && state.phase === Phase.LEVEL_COMPLETE) {
    snapshot.points = state.levelState.points;
    snapshot.health = state.levelState.health;
    snapshot.multiplier = state.levelState.multiplier;
    snapshot.milestone = MILESTONES[state.roundState.level - 1];
  }

  // Derived fields
  snapshot.canContinue = canAffordNextLevel(state);
  snapshot.nextLevelCost = getNextLevelCost(state);

  return snapshot;
}

/**
 * Get current level state snapshot
 * @param {Object} state - Game state
 * @returns {Object|null} Level state snapshot or null
 */
export function getLevelState(state) {
  if (!state.levelState) return null;

  // Count orbs remaining in bag by type
  const bagContents = {};
  for (const idx of state.levelState.bagIndex) {
    const orb = state.levelState.bag[idx];
    if (!bagContents[orb.type]) {
      bagContents[orb.type] = 0;
    }
    bagContents[orb.type]++;
  }

  return {
    points: state.levelState.points,
    health: state.levelState.health,
    multiplier: state.levelState.multiplier,
    bombsConsumed: state.levelState.bombsConsumed,
    orbsRemaining: state.levelState.bagIndex.length,
    totalOrbs: state.levelState.bag.length,
    milestone: state.roundState ? MILESTONES[state.roundState.level - 1] : 0,
    progress: state.roundState
      ? state.levelState.points / MILESTONES[state.roundState.level - 1]
      : 0,
    bagContents,
  };
}

/**
 * Get shop state for display
 * @param {Object} state - Game state
 * @returns {Object} Shop state
 */
export function getShopState(state) {
  if (!state.roundState) {
    return { glitchChips: 0, items: [] };
  }

  return {
    glitchChips: state.roundState.glitchChips,
    items: SHOP_ITEMS.map((item) => ({
      id: item.id,
      orb: item.orb,
      tier: item.tier,
      currentPrice: state.roundState.shopPrices[item.id],
      affordable: state.roundState.glitchChips >= state.roundState.shopPrices[item.id],
    })),
  };
}

/**
 * Get available actions for current state
 * @param {Object} state - Game state
 * @returns {Object} Available actions
 */
export function getAvailableActions(state) {
  const actions = {
    startRound: false,
    drawOrb: false,
    cashOut: false,
    continueLevel: false,
    purchaseItem: false,
    exitShop: false,
  };

  switch (state.phase) {
    case Phase.ROUND_START:
      actions.startRound = state.moonRocks >= LEVEL_COSTS[0];
      break;

    case Phase.LEVEL_ACTIVE:
      actions.drawOrb = state.levelState?.bagIndex?.length > 0;
      break;

    case Phase.LEVEL_COMPLETE:
      actions.cashOut = true;
      if (state.roundState.level < MAX_LEVEL) {
        actions.continueLevel = canAffordNextLevel(state);
      }
      break;

    case Phase.SHOP:
      actions.purchaseItem = true;
      actions.exitShop = true;
      break;
  }

  return actions;
}

/**
 * Check if player can afford next level
 * @param {Object} state - Game state
 * @returns {boolean}
 */
export function canAffordNextLevel(state) {
  if (!state.roundState) return false;
  if (state.roundState.level >= MAX_LEVEL) return false;

  const nextCost = LEVEL_COSTS[state.roundState.level];
  return state.moonRocks >= nextCost;
}

/**
 * Get the cost of the next level
 * @param {Object} state - Game state
 * @returns {number|null}
 */
export function getNextLevelCost(state) {
  if (!state.roundState) return null;
  if (state.roundState.level >= MAX_LEVEL) return null;

  return LEVEL_COSTS[state.roundState.level];
}

/**
 * Check if game is over
 * @param {Object} state - Game state
 * @returns {boolean}
 */
export function isGameOver(state) {
  return state.phase === Phase.GAME_OVER;
}

/**
 * Get final score for leaderboard
 * @param {Object} state - Game state
 * @returns {Object} Score result
 */
export function getFinalScore(state) {
  return {
    finalMoonRocks: state.moonRocks,
    bestRoundNet: state.stats.bestRoundNet,
    bestLevelPoints: state.stats.bestLevelPoints,
    roundsCompleted: state.stats.roundsCompleted,
    isEligible: state.stats.roundsCompleted === MAX_ROUND,
  };
}

/**
 * Compare two scores for leaderboard ranking
 * @param {Object} a - First score
 * @param {Object} b - Second score
 * @returns {number} Comparison result (negative if a ranks higher)
 */
export function compareScores(a, b) {
  if (a.finalMoonRocks !== b.finalMoonRocks) {
    return b.finalMoonRocks - a.finalMoonRocks;
  }
  if (a.bestRoundNet !== b.bestRoundNet) {
    return b.bestRoundNet - a.bestRoundNet;
  }
  return b.bestLevelPoints - a.bestLevelPoints;
}

/**
 * Get round progress information
 * @param {Object} state - Game state
 * @returns {Object} Round info
 */
export function getRoundInfo(state) {
  return {
    currentRound: state.round,
    maxRounds: MAX_ROUND,
    currentLevel: state.roundState?.level ?? 0,
    maxLevel: MAX_LEVEL,
    roundStartMoonRocks: state.roundStartMoonRocks,
    currentMoonRocks: state.moonRocks,
    netChange: state.moonRocks - state.roundStartMoonRocks,
  };
}
