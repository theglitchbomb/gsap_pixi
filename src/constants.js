// Glitch Bomb - Game Constants

// Level Configuration
export const LEVEL_COSTS = [10, 1, 2, 4, 6, 9, 13]; // index 0 = level 1
export const MILESTONES = [12, 18, 28, 44, 70, 100, 150];
export const MAX_LEVEL = 7;
export const MAX_ROUND = 5;

// Player Defaults
export const STARTING_MOON_ROCKS = 1000;
export const STARTING_HEALTH = 5;
export const MAX_HEALTH = 5;
export const STARTING_MULTIPLIER = 1.0;

// Economy
export const SHOP_PRICE_INCREASE = 1.2; // 20% increase per purchase

// Orb Types
export const OrbType = {
  POINT: 'point',
  BOMB: 'bomb',
  HEALTH: 'health',
  MULTIPLIER: 'multiplier',
  POINTS_PER_ANYORB: 'points_per_anyorb',
  POINTS_PER_BOMBPULLED: 'points_per_bombpulled',
  GLITCH_CHIPS: 'glitch_chips',
  MOONROCKS: 'moonrocks',
};

// Shop Tiers
export const ShopTier = {
  COMMON: 'common',
  RARE: 'rare',
  COSMIC: 'cosmic',
};

// Game Phases
export const Phase = {
  ROUND_START: 'round_start',
  LEVEL_ACTIVE: 'level_active',
  LEVEL_COMPLETE: 'level_complete',
  SHOP: 'shop',
  ROUND_END: 'round_end',
  GAME_OVER: 'game_over',
};

// Outcome Statuses
export const OutcomeStatus = {
  CONTINUE: 'continue',
  LEVEL_WON: 'level_won',
  ROUND_LOST: 'round_lost',
};

// Loss Reasons
export const LossReason = {
  HEALTH_DEPLETED: 'health_depleted',
  BAG_EMPTY: 'bag_empty',
};

// Base Orb Bag
export const BASE_BAG = [
  { type: OrbType.BOMB, value: 1 },
  { type: OrbType.BOMB, value: 1 },
  { type: OrbType.BOMB, value: 2 },
  { type: OrbType.BOMB, value: 3 },
  { type: OrbType.POINT, value: 5 },
  { type: OrbType.POINT, value: 5 },
  { type: OrbType.POINT, value: 5 },
  { type: OrbType.HEALTH, value: 1 },
  { type: OrbType.POINTS_PER_ANYORB, value: 1 },
  { type: OrbType.POINTS_PER_BOMBPULLED, value: 4 },
  { type: OrbType.MULTIPLIER, value: 1.0 },
];

// Shop Catalog
export const SHOP_ITEMS = [
  // Common
  { id: 'c1', orb: { type: OrbType.POINT, value: 5 }, baseCost: 5, tier: ShopTier.COMMON },
  { id: 'c2', orb: { type: OrbType.POINT, value: 7 }, baseCost: 8, tier: ShopTier.COMMON },
  { id: 'c3', orb: { type: OrbType.GLITCH_CHIPS, value: 15 }, baseCost: 5, tier: ShopTier.COMMON },
  { id: 'c4', orb: { type: OrbType.MOONROCKS, value: 15 }, baseCost: 8, tier: ShopTier.COMMON },
  { id: 'c5', orb: { type: OrbType.POINTS_PER_BOMBPULLED, value: 4 }, baseCost: 6, tier: ShopTier.COMMON },
  { id: 'c6', orb: { type: OrbType.HEALTH, value: 1 }, baseCost: 9, tier: ShopTier.COMMON },
  { id: 'c7', orb: { type: OrbType.MULTIPLIER, value: 0.5 }, baseCost: 9, tier: ShopTier.COMMON },

  // Rare
  { id: 'r1', orb: { type: OrbType.POINT, value: 8 }, baseCost: 11, tier: ShopTier.RARE },
  { id: 'r2', orb: { type: OrbType.POINT, value: 9 }, baseCost: 13, tier: ShopTier.RARE },
  { id: 'r3', orb: { type: OrbType.MULTIPLIER, value: 1.0 }, baseCost: 14, tier: ShopTier.RARE },
  { id: 'r4', orb: { type: OrbType.MULTIPLIER, value: 1.5 }, baseCost: 16, tier: ShopTier.RARE },

  // Cosmic
  { id: 'x1', orb: { type: OrbType.HEALTH, value: 3 }, baseCost: 21, tier: ShopTier.COSMIC },
  { id: 'x2', orb: { type: OrbType.MOONROCKS, value: 40 }, baseCost: 23, tier: ShopTier.COSMIC },
];
