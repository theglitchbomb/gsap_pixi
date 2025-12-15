// Glitch Bomb - Public API

// Constants
export {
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
  ShopTier,
  Phase,
  OutcomeStatus,
  LossReason,
  BASE_BAG,
  SHOP_ITEMS,
} from './constants.js';

// Game Actions (mutations)
export {
  newGame,
  startRound,
  drawOrb,
  cashOut,
  continueToNextLevel,
  purchaseItem,
  exitShop,
} from './game.js';

// Queries (read-only)
export {
  getGameState,
  getLevelState,
  getShopState,
  getAvailableActions,
  canAffordNextLevel,
  getNextLevelCost,
  isGameOver,
  getFinalScore,
  compareScores,
  getRoundInfo,
} from './queries.js';

// Utilities
export { shuffle, deepCopy, clamp } from './utils.js';
