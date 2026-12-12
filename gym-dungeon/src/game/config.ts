// Single tunable config for game mechanics and logging ergonomics.
// Phase 2 game logic must read every value from here.
export const GAME = {
  damage: {
    secondaryMultiplier: 0.5, // secondary muscle groups take 50% of set damage
    critMultiplier: 1.5,
    // Anti-farming: per exercise per session, damage capped at this x prescribed target volume
    exerciseCapOfTarget: 1.5,
  },
  boss: {
    resetWeekday: 1, // Monday
    resetTimeZone: 'Australia/Brisbane',
  },
  fog: {
    daysUntilFogged: 5,
  },
  loot: {
    critDropChance: 0.1,
    bossDefeatDropChance: 1,
    rarityWeights: { common: 60, uncommon: 25, rare: 10, epic: 4, legendary: 1 },
  },
} as const;

export const LOGGING = {
  weightStepKg: 2.5,
  repsStep: 1,
  restAdjustSeconds: 15,
  defaultRestSeconds: 90,
} as const;
