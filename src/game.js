// Glitch Bomb - Game Engine

import {
  LEVEL_COSTS,
  MILESTONES,
  MAX_LEVEL,
  MAX_ROUND,
  STARTING_MOON_ROCKS,
  STARTING_HEALTH,
  MAX_HEALTH,
  STARTING_MULTIPLIER,
  SHOP_PRICE_INCREASE,
  OrbType,
  Phase,
  OutcomeStatus,
  LossReason,
  BASE_BAG,
  SHOP_ITEMS,
} from './constants.js';
import { shuffle, deepCopy, clamp } from './utils.js';

// ============================================================================
// State Creation
// ============================================================================

/**
 * Create a new game state
 * @returns {Object} Initial game state
 */
export function newGame() {
  return {
    moonRocks: STARTING_MOON_ROCKS,
    round: 0,
    phase: Phase.ROUND_START,
    levelState: null,
    roundState: null,
    roundStartMoonRocks: 0,
    stats: {
      bestRoundNet: 0,
      bestLevelPoints: 0,
      roundsCompleted: 0,
    },
  };
}

/**
 * Initialize level state
 * @param {Object} state - Game state
 */
function initLevel(state) {
  // Build bag from base + purchased orbs
  const bag = [
    ...deepCopy(BASE_BAG),
    ...deepCopy(state.roundState.purchasedOrbs),
  ];

  // Create indices array and shuffle
  const bagIndex = Array.from({ length: bag.length }, (_, i) => i);
  shuffle(bagIndex);

  state.levelState = {
    points: 0,
    health: STARTING_HEALTH,
    multiplier: STARTING_MULTIPLIER,
    bombsConsumed: 0,
    bag,
    bagIndex,
  };
}

/**
 * Initialize shop prices
 * @returns {Object} Map of item id to current price
 */
function initShopPrices() {
  const prices = {};
  for (const item of SHOP_ITEMS) {
    prices[item.id] = item.baseCost;
  }
  return prices;
}

// ============================================================================
// Game Actions (Mutations)
// ============================================================================

/**
 * Start a new round
 * @param {Object} state - Game state
 * @returns {Object} Result with success/error
 */
export function startRound(state) {
  // Preconditions
  if (state.phase !== Phase.ROUND_START) {
    return { success: false, error: 'Invalid phase for starting round' };
  }
  if (state.moonRocks < LEVEL_COSTS[0]) {
    state.phase = Phase.GAME_OVER;
    return { success: false, error: 'Insufficient moon rocks' };
  }

  // Increment round
  state.round += 1;
  if (state.round > MAX_ROUND) {
    state.phase = Phase.GAME_OVER;
    return { success: false, error: 'Max rounds exceeded' };
  }

  // Deduct entry cost
  state.moonRocks -= LEVEL_COSTS[0];
  state.roundStartMoonRocks = state.moonRocks + LEVEL_COSTS[0]; // Record before deduction

  // Initialize round state
  state.roundState = {
    level: 1,
    glitchChips: 0,
    purchasedOrbs: [],
    shopPrices: initShopPrices(),
  };

  // Initialize level
  initLevel(state);
  state.phase = Phase.LEVEL_ACTIVE;

  return { success: true };
}

/**
 * Draw an orb from the bag
 * @param {Object} state - Game state
 * @returns {Object} Draw result with orb, outcome, and level state snapshot
 */
export function drawOrb(state) {
  // Preconditions
  if (state.phase !== Phase.LEVEL_ACTIVE) {
    return { success: false, error: 'Invalid phase for drawing orb' };
  }
  if (state.levelState.bagIndex.length === 0) {
    return { success: false, error: 'No orbs remaining' };
  }

  // Pop index from shuffled array
  const index = state.levelState.bagIndex.pop();
  const orb = state.levelState.bag[index];

  // Apply orb effect
  applyOrbEffect(state, orb);

  // Check outcome
  const outcome = checkOutcome(state);

  return {
    success: true,
    orb: deepCopy(orb),
    outcome,
    levelState: {
      points: state.levelState.points,
      health: state.levelState.health,
      multiplier: state.levelState.multiplier,
      bombsConsumed: state.levelState.bombsConsumed,
      orbsRemaining: state.levelState.bagIndex.length,
    },
  };
}

/**
 * Apply orb effect to game state
 * @param {Object} state - Game state
 * @param {Object} orb - The orb to apply
 */
function applyOrbEffect(state, orb) {
  const ls = state.levelState;
  const rs = state.roundState;

  switch (orb.type) {
    case OrbType.POINT:
      ls.points += Math.floor(orb.value * ls.multiplier);
      break;

    case OrbType.BOMB:
      ls.health -= orb.value;
      ls.bombsConsumed += 1;
      break;

    case OrbType.HEALTH:
      ls.health = clamp(ls.health + orb.value, 0, MAX_HEALTH);
      break;

    case OrbType.MULTIPLIER:
      ls.multiplier += orb.value;
      break;

    case OrbType.POINTS_PER_ANYORB:
      const remaining = ls.bagIndex.length;
      ls.points += Math.floor(remaining * orb.value * ls.multiplier);
      break;

    case OrbType.POINTS_PER_BOMBPULLED:
      ls.points += Math.floor(ls.bombsConsumed * orb.value * ls.multiplier);
      break;

    case OrbType.GLITCH_CHIPS:
      rs.glitchChips += orb.value;
      break;

    case OrbType.MOONROCKS:
      state.moonRocks += orb.value;
      break;
  }
}

/**
 * Check the outcome after drawing an orb
 * @param {Object} state - Game state
 * @returns {Object} Outcome object
 */
function checkOutcome(state) {
  const ls = state.levelState;
  const level = state.roundState.level;

  // Check win condition first (order matters)
  if (ls.points >= MILESTONES[level - 1]) {
    state.phase = Phase.LEVEL_COMPLETE;
    state.stats.bestLevelPoints = Math.max(state.stats.bestLevelPoints, ls.points);

    // Auto cash-out at level 7
    if (level === MAX_LEVEL) {
      return handleLevel7Complete(state);
    }

    return { status: OutcomeStatus.LEVEL_WON };
  }

  // Check lose conditions
  if (ls.health <= 0) {
    return handleRoundLoss(state, LossReason.HEALTH_DEPLETED);
  }

  if (ls.bagIndex.length === 0) {
    return handleRoundLoss(state, LossReason.BAG_EMPTY);
  }

  return { status: OutcomeStatus.CONTINUE };
}

/**
 * Handle level 7 completion (auto cash-out)
 * @param {Object} state - Game state
 * @returns {Object} Outcome object
 */
function handleLevel7Complete(state) {
  const points = state.levelState.points;
  state.moonRocks += points;

  const roundNet = state.moonRocks - state.roundStartMoonRocks;
  state.stats.bestRoundNet = Math.max(state.stats.bestRoundNet, roundNet);
  state.stats.roundsCompleted += 1;

  if (state.round >= MAX_ROUND) {
    state.phase = Phase.GAME_OVER;
  } else {
    state.phase = Phase.ROUND_START;
  }

  return {
    status: OutcomeStatus.LEVEL_WON,
    autoCashOut: true,
    moonRocksEarned: points,
  };
}

/**
 * Handle round loss
 * @param {Object} state - Game state
 * @param {string} reason - Loss reason
 * @returns {Object} Round result
 */
function handleRoundLoss(state, reason) {
  const roundNet = state.moonRocks - state.roundStartMoonRocks;
  state.stats.bestRoundNet = Math.max(state.stats.bestRoundNet, roundNet);
  state.stats.roundsCompleted += 1;

  if (state.round >= MAX_ROUND || state.moonRocks < LEVEL_COSTS[0]) {
    state.phase = Phase.GAME_OVER;
  } else {
    state.phase = Phase.ROUND_START;
  }

  return {
    status: OutcomeStatus.ROUND_LOST,
    reason,
    moonRocksLost: Math.max(0, state.roundStartMoonRocks - state.moonRocks),
  };
}

/**
 * Cash out current points
 * @param {Object} state - Game state
 * @returns {Object} Round result
 */
export function cashOut(state) {
  // Precondition
  if (state.phase !== Phase.LEVEL_COMPLETE) {
    return { success: false, error: 'Invalid phase for cash out' };
  }

  const points = state.levelState.points;
  state.moonRocks += points;

  const roundNet = state.moonRocks - state.roundStartMoonRocks;
  state.stats.bestRoundNet = Math.max(state.stats.bestRoundNet, roundNet);
  state.stats.roundsCompleted += 1;

  if (state.round >= MAX_ROUND) {
    state.phase = Phase.GAME_OVER;
  } else {
    state.phase = Phase.ROUND_START;
  }

  return {
    success: true,
    moonRocksEarned: points,
    newTotal: state.moonRocks,
  };
}

/**
 * Continue to next level
 * @param {Object} state - Game state
 * @returns {Object} Result
 */
export function continueToNextLevel(state) {
  const level = state.roundState.level;

  // Preconditions
  if (state.phase !== Phase.LEVEL_COMPLETE) {
    return { success: false, error: 'Invalid phase for continuing' };
  }
  if (level >= MAX_LEVEL) {
    return { success: false, error: 'Already at max level' };
  }

  const nextCost = LEVEL_COSTS[level]; // level is 1-indexed, so current level = next index
  if (state.moonRocks < nextCost) {
    return { success: false, error: 'Insufficient moon rocks for next level' };
  }

  // Convert points to glitch chips
  state.roundState.glitchChips += state.levelState.points;

  // Pay next level cost
  state.moonRocks -= nextCost;

  // Advance level
  state.roundState.level += 1;
  state.phase = Phase.SHOP;

  return { success: true };
}

/**
 * Purchase a shop item
 * @param {Object} state - Game state
 * @param {string} itemId - Item to purchase
 * @returns {Object} Purchase result
 */
export function purchaseItem(state, itemId) {
  // Preconditions
  if (state.phase !== Phase.SHOP) {
    return { success: false, error: 'Invalid phase for purchasing' };
  }

  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item) {
    return { success: false, error: 'Item not found' };
  }

  const price = state.roundState.shopPrices[itemId];
  if (state.roundState.glitchChips < price) {
    return { success: false, error: 'Insufficient glitch chips' };
  }

  // Deduct cost
  state.roundState.glitchChips -= price;

  // Add orb to purchased
  state.roundState.purchasedOrbs.push(deepCopy(item.orb));

  // Increase price
  state.roundState.shopPrices[itemId] = Math.ceil(price * SHOP_PRICE_INCREASE);

  return {
    success: true,
    newChips: state.roundState.glitchChips,
    newPrice: state.roundState.shopPrices[itemId],
  };
}

/**
 * Exit shop and start next level
 * @param {Object} state - Game state
 * @returns {Object} Result
 */
export function exitShop(state) {
  // Precondition
  if (state.phase !== Phase.SHOP) {
    return { success: false, error: 'Invalid phase for exiting shop' };
  }

  initLevel(state);
  state.phase = Phase.LEVEL_ACTIVE;

  return { success: true };
}
