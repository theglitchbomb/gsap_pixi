# Glitch Bomb - Core Mechanics Specification

## Constants

### Level Configuration
```
LEVEL_COSTS     = [10, 1, 2, 4, 6, 9, 13]     // index 0 = level 1
MILESTONES      = [12, 18, 28, 44, 70, 100, 150]
MAX_LEVEL       = 7
MAX_ROUND       = 5
```

### Player Defaults
```
STARTING_MOON_ROCKS = 1000
STARTING_HEALTH     = 5
MAX_HEALTH          = 5
STARTING_MULTIPLIER = 1.0
```

### Economy
```
SHOP_PRICE_INCREASE = 1.2    // 20% increase per purchase
```

---

## Data Structures

### Orb
```
Orb {
  type: enum { point, bomb, health, multiplier, 
               points_per_anyorb, points_per_bombpulled, 
               glitch_chips, moonrocks }
  value: number
}
```

### ShopItem
```
ShopItem {
  id: string
  orb: Orb
  base_cost: number
  tier: enum { common, rare, cosmic }
}
```

### LevelState
```
LevelState {
  points: number
  health: number
  multiplier: number
  bombs_consumed: number
  bag: Orb[]
  bag_index: number[]     // indices of remaining orbs
}
```

### RoundState
```
RoundState {
  level: number           // 1-7
  glitch_chips: number
  purchased_orbs: Orb[]   // accumulates across levels
  shop_prices: map<string, number>  // item_id -> current_price
}
```

### GameState
```
GameState {
  moon_rocks: number
  round: number           // 1-5
  phase: enum { round_start, level_active, level_complete, 
                shop, round_end, game_over }
  level_state: LevelState
  round_state: RoundState
  stats: GameStats
}
```

### GameStats (for leaderboard)
```
GameStats {
  best_round_net: number
  best_level_points: number
  rounds_completed: number
}
```

---

## Base Orb Bag

```
BASE_BAG = [
  { type: bomb, value: 1 },
  { type: bomb, value: 1 },
  { type: bomb, value: 2 },
  { type: bomb, value: 3 },
  { type: point, value: 5 },
  { type: point, value: 5 },
  { type: point, value: 5 },
  { type: health, value: 1 },
  { type: points_per_anyorb, value: 1 },
  { type: points_per_bombpulled, value: 4 },
  { type: multiplier, value: 1.0 }
]
```

---

## Shop Catalog

```
SHOP_ITEMS = [
  // Common
  { id: "c1", orb: { point, 5 },                  base_cost: 5,  tier: common },
  { id: "c2", orb: { point, 7 },                  base_cost: 8,  tier: common },
  { id: "c3", orb: { glitch_chips, 15 },          base_cost: 5,  tier: common },
  { id: "c4", orb: { moonrocks, 15 },             base_cost: 8,  tier: common },
  { id: "c5", orb: { points_per_bombpulled, 4 },  base_cost: 6,  tier: common },
  { id: "c6", orb: { health, 1 },                 base_cost: 9,  tier: common },
  { id: "c7", orb: { multiplier, 0.5 },           base_cost: 9,  tier: common },
  
  // Rare
  { id: "r1", orb: { point, 8 },                  base_cost: 11, tier: rare },
  { id: "r2", orb: { point, 9 },                  base_cost: 13, tier: rare },
  { id: "r3", orb: { multiplier, 1.0 },           base_cost: 14, tier: rare },
  { id: "r4", orb: { multiplier, 1.5 },           base_cost: 16, tier: rare },
  
  // Cosmic
  { id: "x1", orb: { health, 3 },                 base_cost: 21, tier: cosmic },
  { id: "x2", orb: { moonrocks, 40 },             base_cost: 23, tier: cosmic }
]
```

---

## Core Procedures

### Game Lifecycle

#### new_game() -> GameState
```
- set moon_rocks = STARTING_MOON_ROCKS
- set round = 0
- set phase = round_start
- init stats { best_round_net: 0, best_level_points: 0, rounds_completed: 0 }
- return state
```

#### start_round(state) -> Result
```
- precondition: phase == round_start
- precondition: moon_rocks >= LEVEL_COSTS[0]
- increment round
- if round > MAX_ROUND: set phase = game_over, return
- deduct moon_rocks by LEVEL_COSTS[0]
- init round_state:
    - level = 1
    - glitch_chips = 0
    - purchased_orbs = []
    - shop_prices = { for each item: item.id -> item.base_cost }
- record round_start_moon_rocks for net calculation
- call init_level(state)
- set phase = level_active
```

#### init_level(state)
```
- build bag = copy(BASE_BAG) + copy(round_state.purchased_orbs)
- init level_state:
    - points = 0
    - health = STARTING_HEALTH
    - multiplier = STARTING_MULTIPLIER
    - bombs_consumed = 0
    - bag = built bag
    - bag_index = [0..bag.length-1]
- shuffle bag_index
```

### Drawing Orbs

#### draw_orb(state) -> DrawResult
```
- precondition: phase == level_active
- precondition: bag_index.length > 0

- pop random index from bag_index
- orb = bag[index]
- apply_orb_effect(state, orb)

- return {
    orb: orb,
    outcome: check_outcome(state),
    level_state: snapshot of current level_state
  }
```

#### apply_orb_effect(state, orb)
```
match orb.type:
  
  point:
    points += floor(orb.value * multiplier)
  
  bomb:
    health -= orb.value
    bombs_consumed += 1
  
  health:
    health = min(health + orb.value, MAX_HEALTH)
  
  multiplier:
    multiplier += orb.value
  
  points_per_anyorb:
    remaining = bag_index.length
    points += floor(remaining * orb.value * multiplier)
  
  points_per_bombpulled:
    points += floor(bombs_consumed * orb.value * multiplier)
  
  glitch_chips:
    round_state.glitch_chips += orb.value
  
  moonrocks:
    moon_rocks += orb.value
```

#### check_outcome(state) -> Outcome
```
// check order matters: win before lose
if points >= MILESTONES[level - 1]:
  set phase = level_complete
  update stats.best_level_points = max(stats.best_level_points, points)
  return { status: level_won }

if health <= 0:
  return { status: round_lost, reason: health_depleted }

if bag_index.length == 0:
  return { status: round_lost, reason: bag_empty }

return { status: continue }
```

### Level Completion Actions

#### get_available_actions(state) -> Actions
```
- precondition: phase == level_complete

actions = { cash_out: true }

if level < MAX_LEVEL:
  next_cost = LEVEL_COSTS[level]  // level is 1-indexed, so level = next index
  if moon_rocks >= next_cost:
    actions.continue = true
  else:
    actions.continue = false

return actions
```

#### cash_out(state) -> RoundResult
```
- precondition: phase == level_complete

- moon_rocks += points
- calculate round_net = (moon_rocks - round_start_moon_rocks)
- update stats.best_round_net = max(stats.best_round_net, round_net)
- set phase = round_start (or game_over if round == MAX_ROUND)
- increment stats.rounds_completed
- return { moon_rocks_earned: points, new_total: moon_rocks }
```

#### continue_to_next_level(state) -> Result
```
- precondition: phase == level_complete
- precondition: level < MAX_LEVEL
- precondition: moon_rocks >= LEVEL_COSTS[level]

- round_state.glitch_chips += points  // convert points to chips
- moon_rocks -= LEVEL_COSTS[level]    // pay next level cost
- round_state.level += 1
- set phase = shop
```

### Shop Operations

#### get_shop_state(state) -> ShopState
```
return {
  glitch_chips: round_state.glitch_chips,
  items: [
    for each item in SHOP_ITEMS:
      {
        id: item.id,
        orb: item.orb,
        tier: item.tier,
        current_price: round_state.shop_prices[item.id],
        affordable: round_state.glitch_chips >= round_state.shop_prices[item.id]
      }
  ]
}
```

#### purchase_item(state, item_id) -> Result
```
- precondition: phase == shop
- item = find SHOP_ITEMS by item_id
- price = round_state.shop_prices[item_id]
- precondition: round_state.glitch_chips >= price

- round_state.glitch_chips -= price
- round_state.purchased_orbs.push(copy(item.orb))
- round_state.shop_prices[item_id] = ceil(price * SHOP_PRICE_INCREASE)

- return { 
    success: true, 
    new_chips: round_state.glitch_chips,
    new_price: round_state.shop_prices[item_id]
  }
```

#### exit_shop(state) -> Result
```
- precondition: phase == shop
- call init_level(state)
- set phase = level_active
```

### Round Loss

#### handle_round_loss(state, reason) -> RoundResult
```
- calculate round_net = (moon_rocks - round_start_moon_rocks)
- update stats.best_round_net = max(stats.best_round_net, round_net)
- increment stats.rounds_completed

if round >= MAX_ROUND OR moon_rocks < LEVEL_COSTS[0]:
  set phase = game_over
else:
  set phase = round_start

return { 
  lost: true, 
  reason: reason,
  moon_rocks_lost: round_start_moon_rocks - moon_rocks
}
```

### Level 7 Completion

#### handle_level_7_complete(state)
```
// auto cash-out, no player choice
- moon_rocks += points
- calculate round_net
- update stats
- increment stats.rounds_completed

if round >= MAX_ROUND:
  set phase = game_over
else:
  set phase = round_start
```

---

## API Interface

### Commands (mutate state)
```
new_game()                    -> GameState
start_round(state)            -> Result<void>
draw_orb(state)               -> Result<DrawResult>
cash_out(state)               -> Result<RoundResult>
continue_to_next_level(state) -> Result<void>
purchase_item(state, item_id) -> Result<PurchaseResult>
exit_shop(state)              -> Result<void>
```

### Queries (read-only)
```
get_game_state(state)         -> GameSnapshot
get_level_state(state)        -> LevelSnapshot
get_shop_state(state)         -> ShopState
get_available_actions(state)  -> Actions
can_afford_next_level(state)  -> boolean
is_game_over(state)           -> boolean
get_final_score(state)        -> ScoreResult
```

### GameSnapshot (frontend display)
```
GameSnapshot {
  moon_rocks: number
  round: number
  level: number
  phase: string
  
  // level-specific (when level_active)
  points: number
  health: number
  multiplier: number
  milestone: number
  orbs_remaining: number
  
  // round-specific
  glitch_chips: number
  purchased_orb_count: number
  
  // derived
  can_continue: boolean
  next_level_cost: number | null
}
```

---

## State Machine

```
[round_start] --start_round--> [level_active]

[level_active] --draw_orb(win)--> [level_complete]
[level_active] --draw_orb(lose)--> [round_start | game_over]

[level_complete] --cash_out--> [round_start | game_over]
[level_complete] --continue--> [shop]
[level_complete] --level_7_auto--> [round_start | game_over]

[shop] --exit_shop--> [level_active]

[round_start] --start_round(round>5)--> [game_over]
[round_start] --insufficient_funds--> [game_over]
```

---

## Validation Rules

### Invariants
```
- 0 <= health <= MAX_HEALTH
- multiplier >= 1.0
- points >= 0
- moon_rocks >= 0
- glitch_chips >= 0
- 1 <= round <= MAX_ROUND
- 1 <= level <= MAX_LEVEL
- bag_index contains valid indices into bag
- shop_prices[id] >= SHOP_ITEMS[id].base_cost
```

### Precondition Checks
```
- draw_orb: phase == level_active, bag_index.length > 0
- cash_out: phase == level_complete
- continue_to_next_level: phase == level_complete, level < 7, can afford
- purchase_item: phase == shop, item exists, can afford
- exit_shop: phase == shop
- start_round: phase == round_start, can afford entry (10 MR)
```

---

## Random Number Requirements

```
- shuffle(array): Fisher-Yates shuffle for bag_index initialization
- All randomness isolated to bag_index shuffle at level start
- No randomness during orb draws (index selection is sequential from shuffled array)
```

---

## Leaderboard Eligibility

```
is_eligible(state):
  return stats.rounds_completed == MAX_ROUND

get_score(state):
  return {
    final_moon_rocks: moon_rocks,
    best_round_net: stats.best_round_net,
    best_level_points: stats.best_level_points
  }

compare_scores(a, b):
  if a.final_moon_rocks != b.final_moon_rocks:
    return b.final_moon_rocks - a.final_moon_rocks
  if a.best_round_net != b.best_round_net:
    return b.best_round_net - a.best_round_net
  return b.best_level_points - a.best_level_points
```
