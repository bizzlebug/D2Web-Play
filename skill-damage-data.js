/* Installed Diablo II Skills.txt elemental/physical base damage. Pure functions; no game state.
 * Source arithmetic: D2MOO D2Common/src/D2Skills.cpp SKILLS_CalculateDamageBonusByLevel,
 * SKILLS_GetMinElemDamage / SKILLS_GetMaxElemDamage. Damage is fixed point (1/256 HP).
 * effectiveRank includes equipment bonuses. hardPoints MUST contain invested points only.
 * d2SkillDamageRange min/max and d2RollSkillDamage INCLUDE SYNERGIES but EXCLUDE MASTERY.
 * Apply Fire/Lightning Mastery once in hit(); Cold Mastery lowers resistance, not base damage.
 * Channel/ground-flame records marked perFrame MUST be integrated at 25 original frames/sec;
 * don't use these values as one-shot damage. No formula evaluates arbitrary source code.
 */
const D2_SKILL_DAMAGE_DATA = {
  "Charged Bolt": {
    "element": "lightning",
    "hitShift": 7,
    "baseMin": 4,
    "baseMax": 8,
    "minPerRank": [
      1,
      1,
      2,
      3,
      4
    ],
    "maxPerRank": [
      1,
      1,
      2,
      3,
      4
    ],
    "synergies": {
      "Lightning": 6
    },
    "unit": "perHit",
    "elemental": true
  },
  "Fire Bolt": {
    "element": "fire",
    "hitShift": 7,
    "baseMin": 6,
    "baseMax": 12,
    "minPerRank": [
      3,
      4,
      8,
      18,
      54
    ],
    "maxPerRank": [
      3,
      6,
      10,
      20,
      56
    ],
    "synergies": {
      "Fire Ball": 16,
      "Meteor": 16
    },
    "unit": "perHit",
    "elemental": true
  },
  "Ice Bolt": {
    "element": "cold",
    "hitShift": 7,
    "baseMin": 6,
    "baseMax": 10,
    "minPerRank": [
      2,
      4,
      6,
      8,
      10
    ],
    "maxPerRank": [
      3,
      5,
      7,
      9,
      11
    ],
    "synergies": {
      "Frost Nova": 15,
      "Ice Blast": 15,
      "Glacial Spike": 15,
      "Blizzard": 15,
      "Frozen Orb": 15
    },
    "unit": "perHit",
    "elemental": true
  },
  "Frost Nova": {
    "element": "cold",
    "hitShift": 7,
    "baseMin": 4,
    "baseMax": 8,
    "minPerRank": [
      4,
      6,
      8,
      10,
      12
    ],
    "maxPerRank": [
      5,
      7,
      9,
      11,
      13
    ],
    "synergies": {
      "Blizzard": 10,
      "Frozen Orb": 10
    },
    "unit": "perHit",
    "elemental": true
  },
  "Ice Blast": {
    "element": "cold",
    "hitShift": 7,
    "baseMin": 16,
    "baseMax": 24,
    "minPerRank": [
      14,
      28,
      42,
      56,
      70
    ],
    "maxPerRank": [
      15,
      29,
      43,
      57,
      71
    ],
    "synergies": {
      "Ice Bolt": 8,
      "Blizzard": 8,
      "Frozen Orb": 8
    },
    "unit": "perHit",
    "elemental": true
  },
  "Fire Ball": {
    "element": "fire",
    "hitShift": 7,
    "baseMin": 12,
    "baseMax": 28,
    "minPerRank": [
      13,
      23,
      28,
      33,
      38
    ],
    "maxPerRank": [
      15,
      25,
      30,
      35,
      40
    ],
    "synergies": {
      "Fire Bolt": 14,
      "Meteor": 14
    },
    "unit": "perHit",
    "elemental": true
  },
  "Nova": {
    "element": "lightning",
    "hitShift": 8,
    "baseMin": 1,
    "baseMax": 20,
    "minPerRank": [
      6,
      7,
      8,
      9,
      10
    ],
    "maxPerRank": [
      8,
      9,
      10,
      11,
      12
    ],
    "synergies": {},
    "unit": "perHit",
    "elemental": true
  },
  "Lightning": {
    "element": "lightning",
    "hitShift": 8,
    "baseMin": 1,
    "baseMax": 40,
    "minPerRank": [
      0,
      0,
      0,
      0,
      0
    ],
    "maxPerRank": [
      8,
      12,
      20,
      28,
      36
    ],
    "synergies": {
      "Charged Bolt": 8,
      "Chain Lightning": 8,
      "Nova": 8
    },
    "unit": "perHit",
    "elemental": true
  },
  "Chain Lightning": {
    "element": "lightning",
    "hitShift": 8,
    "baseMin": 1,
    "baseMax": 40,
    "minPerRank": [
      0,
      0,
      0,
      0,
      0
    ],
    "maxPerRank": [
      11,
      13,
      15,
      15,
      15
    ],
    "synergies": {
      "Charged Bolt": 4,
      "Lightning": 4,
      "Nova": 4
    },
    "unit": "perHit",
    "elemental": true
  },
  "Glacial Spike": {
    "element": "cold",
    "hitShift": 7,
    "baseMin": 32,
    "baseMax": 48,
    "minPerRank": [
      14,
      26,
      28,
      30,
      32
    ],
    "maxPerRank": [
      15,
      27,
      29,
      31,
      33
    ],
    "synergies": {
      "Ice Bolt": 5,
      "Ice Blast": 5,
      "Frozen Orb": 5
    },
    "unit": "perHit",
    "elemental": true
  },
  "Meteor": {
    "element": "fire",
    "hitShift": 8,
    "baseMin": 80,
    "baseMax": 100,
    "minPerRank": [
      23,
      39,
      79,
      81,
      83
    ],
    "maxPerRank": [
      25,
      41,
      81,
      83,
      85
    ],
    "synergies": {
      "Fire Bolt": 5,
      "Fire Ball": 5
    },
    "unit": "perHit",
    "elemental": true,
    "note": "Meteor impact only; lingering fire uses a separate missile damage table."
  },
  "Blizzard": {
    "element": "cold",
    "hitShift": 8,
    "baseMin": 45,
    "baseMax": 75,
    "minPerRank": [
      15,
      30,
      45,
      55,
      65
    ],
    "maxPerRank": [
      16,
      31,
      46,
      56,
      66
    ],
    "synergies": {
      "Ice Bolt": 5,
      "Ice Blast": 5,
      "Glacial Spike": 5
    },
    "unit": "perHit",
    "elemental": true,
    "note": "Damage per projectile impact, not a fixed area damage-over-time field."
  },
  "Frozen Orb": {
    "element": "cold",
    "hitShift": 7,
    "baseMin": 80,
    "baseMax": 90,
    "minPerRank": [
      20,
      24,
      28,
      29,
      30
    ],
    "maxPerRank": [
      21,
      25,
      29,
      30,
      31
    ],
    "synergies": {
      "Ice Bolt": 2
    },
    "unit": "perHit",
    "elemental": true,
    "note": "Damage per ice shard, not per orb or whole explosion."
  },
  "Thunder Storm": {
    "element": "lightning",
    "hitShift": 8,
    "baseMin": 1,
    "baseMax": 100,
    "minPerRank": [
      10,
      10,
      11,
      11,
      11
    ],
    "maxPerRank": [
      10,
      10,
      11,
      11,
      11
    ],
    "synergies": {},
    "unit": "perHit",
    "elemental": true
  },
  "Hydra": {
    "element": "fire",
    "hitShift": 7,
    "baseMin": 28,
    "baseMax": 39,
    "minPerRank": [
      11,
      15,
      19,
      23,
      27
    ],
    "maxPerRank": [
      13,
      17,
      21,
      25,
      29
    ],
    "synergies": {
      "Fire Bolt": 3,
      "Fire Ball": 3
    },
    "unit": "perHit",
    "elemental": true,
    "note": "Damage per projectile impact, not a fixed area damage-over-time field."
  },
  "Teeth": {
    "element": "magic",
    "hitShift": 7,
    "baseMin": 4,
    "baseMax": 8,
    "minPerRank": [
      2,
      2,
      3,
      4,
      5
    ],
    "maxPerRank": [
      2,
      3,
      4,
      5,
      6
    ],
    "synergies": {
      "Bone Wall": 15,
      "Bone Prison": 15,
      "Bone Spear": 15,
      "Bone Spirit": 15
    },
    "unit": "perHit",
    "elemental": true
  },
  "Bone Spear": {
    "element": "magic",
    "hitShift": 8,
    "baseMin": 16,
    "baseMax": 24,
    "minPerRank": [
      8,
      9,
      12,
      18,
      24
    ],
    "maxPerRank": [
      8,
      9,
      13,
      19,
      25
    ],
    "synergies": {
      "Bone Wall": 7,
      "Bone Prison": 7,
      "Teeth": 7,
      "Bone Spirit": 7
    },
    "unit": "perHit",
    "elemental": true
  },
  "Bone Spirit": {
    "element": "magic",
    "hitShift": 8,
    "baseMin": 20,
    "baseMax": 30,
    "minPerRank": [
      16,
      17,
      18,
      19,
      20
    ],
    "maxPerRank": [
      17,
      18,
      19,
      20,
      21
    ],
    "synergies": {
      "Bone Wall": 6,
      "Bone Prison": 6,
      "Teeth": 6,
      "Bone Spear": 6
    },
    "unit": "perHit",
    "elemental": true
  },
  "Holy Bolt": {
    "element": "magic",
    "hitShift": 8,
    "baseMin": 8,
    "baseMax": 16,
    "minPerRank": [
      8,
      10,
      13,
      16,
      20
    ],
    "maxPerRank": [
      8,
      11,
      15,
      18,
      23
    ],
    "synergies": {
      "Blessed Hammer": 50,
      "Fist of the Heavens": 50
    },
    "unit": "perHit",
    "elemental": true
  },
  "Fist of the Heavens": {
    "element": "lightning",
    "hitShift": 8,
    "baseMin": 150,
    "baseMax": 200,
    "minPerRank": [
      15,
      30,
      45,
      55,
      65
    ],
    "maxPerRank": [
      15,
      30,
      45,
      55,
      65
    ],
    "synergies": {
      "Holy Shock": 7
    },
    "unit": "perHit",
    "elemental": true,
    "note": "Lightning impact only; released Holy Bolts use separate damage."
  },
  "Blessed Hammer": {
    "element": "magic",
    "hitShift": 8,
    "baseMin": 12,
    "baseMax": 16,
    "minPerRank": [
      8,
      10,
      12,
      13,
      14
    ],
    "maxPerRank": [
      8,
      10,
      12,
      13,
      14
    ],
    "synergies": {
      "Vigor": 14,
      "Blessed Aim": 14
    },
    "unit": "perHit",
    "elemental": true
  },
  "Fire Blast": {
    "element": "fire",
    "hitShift": 7,
    "baseMin": 6,
    "baseMax": 8,
    "minPerRank": [
      3,
      8,
      20,
      38,
      58
    ],
    "maxPerRank": [
      5,
      11,
      24,
      44,
      66
    ],
    "synergies": {
      "Shock Web": 9,
      "Death Sentry": 9,
      "Charged Bolt Sentry": 9,
      "Lightning Sentry": 9,
      "Wake of Fire": 9,
      "Wake of Inferno": 9
    },
    "unit": "perHit",
    "elemental": true
  },
  "Charged Strike": {
    "element": "lightning",
    "hitShift": 8,
    "baseMin": 1,
    "baseMax": 30,
    "minPerRank": [
      0,
      0,
      0,
      0,
      0
    ],
    "maxPerRank": [
      12,
      16,
      20,
      24,
      28
    ],
    "synergies": {
      "Lightning Strike": 10,
      "Lightning Bolt": 10,
      "Power Strike": 10,
      "Lightning Fury": 10
    },
    "unit": "perHit",
    "elemental": true,
    "note": "Damage per released bolt, not melee physical weapon damage."
  },
  "Lightning Strike": {
    "element": "lightning",
    "hitShift": 8,
    "baseMin": 1,
    "baseMax": 25,
    "minPerRank": [
      0,
      0,
      0,
      0,
      0
    ],
    "maxPerRank": [
      10,
      15,
      20,
      25,
      30
    ],
    "synergies": {
      "Charged Strike": 8,
      "Lightning Bolt": 8,
      "Power Strike": 8,
      "Lightning Fury": 8
    },
    "unit": "perHit",
    "elemental": true
  },
  "Lightning Fury": {
    "element": "lightning",
    "hitShift": 8,
    "baseMin": 1,
    "baseMax": 40,
    "minPerRank": [
      0,
      0,
      0,
      0,
      0
    ],
    "maxPerRank": [
      20,
      30,
      40,
      50,
      50
    ],
    "synergies": {
      "Charged Strike": 1,
      "Lightning Bolt": 1,
      "Power Strike": 1,
      "Lightning Strike": 1
    },
    "unit": "perHit",
    "elemental": true,
    "note": "Damage per lightning bolt, not the physical javelin impact."
  },
  "Power Strike": {
    "element": "lightning",
    "hitShift": 8,
    "baseMin": 1,
    "baseMax": 16,
    "minPerRank": [
      0,
      0,
      0,
      0,
      0
    ],
    "maxPerRank": [
      18,
      36,
      54,
      72,
      90
    ],
    "synergies": {
      "Lightning Strike": 10,
      "Lightning Bolt": 10,
      "Charged Strike": 10,
      "Lightning Fury": 10
    },
    "unit": "perHit",
    "elemental": true
  },
  "Shock Wave": {
    "element": "physical",
    "hitShift": 8,
    "baseMin": 10,
    "baseMax": 20,
    "minPerRank": [
      3,
      5,
      7,
      7,
      7
    ],
    "maxPerRank": [
      3,
      5,
      7,
      7,
      7
    ],
    "synergies": {
      "Maul": 5
    },
    "unit": "perHit",
    "elemental": false
  },
  "Twister": {
    "element": "physical",
    "hitShift": 7,
    "baseMin": 12,
    "baseMax": 16,
    "minPerRank": [
      4,
      7,
      10,
      13,
      16
    ],
    "maxPerRank": [
      4,
      7,
      11,
      14,
      17
    ],
    "synergies": {
      "Tornado": 10,
      "Hurricane": 10
    },
    "unit": "perHit",
    "elemental": false
  },
  "Tornado": {
    "element": "physical",
    "hitShift": 8,
    "baseMin": 25,
    "baseMax": 35,
    "minPerRank": [
      8,
      14,
      20,
      24,
      28
    ],
    "maxPerRank": [
      8,
      15,
      21,
      25,
      29
    ],
    "synergies": {
      "Cyclone Armor": 9,
      "Twister": 9,
      "Hurricane": 9
    },
    "unit": "perHit",
    "elemental": false
  },
  "War Cry": {
    "element": "physical",
    "hitShift": 8,
    "baseMin": 20,
    "baseMax": 30,
    "minPerRank": [
      6,
      7,
      8,
      9,
      10
    ],
    "maxPerRank": [
      6,
      7,
      8,
      9,
      10
    ],
    "synergies": {
      "Howl": 6,
      "Taunt": 6,
      "Battle Cry": 6
    },
    "unit": "perHit",
    "elemental": false
  },
  "Firestorm": {
    "element": "fire",
    "hitShift": 2,
    "baseMin": 3,
    "baseMax": 6,
    "minPerRank": [
      3,
      5,
      7,
      14,
      21
    ],
    "maxPerRank": [
      3,
      6,
      8,
      15,
      23
    ],
    "synergies": {
      "Molten Boulder": 23,
      "Fissure": 23
    },
    "unit": "perFrame",
    "elemental": true,
    "note": "Damage per flame segment per frame, not a single area burst."
  },
  "Fissure": {
    "element": "fire",
    "hitShift": 8,
    "baseMin": 15,
    "baseMax": 25,
    "minPerRank": [
      6,
      12,
      16,
      18,
      22
    ],
    "maxPerRank": [
      6,
      12,
      16,
      19,
      23
    ],
    "synergies": {
      "Firestorm": 12,
      "Volcano": 12
    },
    "unit": "perHit",
    "elemental": true
  },
  "Volcano": {
    "element": "fire",
    "hitShift": 8,
    "baseMin": 8,
    "baseMax": 10,
    "minPerRank": [
      2,
      4,
      6,
      8,
      11
    ],
    "maxPerRank": [
      2,
      4,
      6,
      8,
      13
    ],
    "synergies": {
      "Fissure": 12,
      "Armageddon": 12
    },
    "unit": "perHit",
    "elemental": true,
    "note": "This is the fire component only; physical impact is separate."
  },
  "Inferno": {
    "element": "fire",
    "hitShift": 2,
    "baseMin": 32,
    "baseMax": 64,
    "minPerRank": [
      24,
      26,
      28,
      32,
      36
    ],
    "maxPerRank": [
      24,
      27,
      29,
      33,
      37
    ],
    "synergies": {
      "Warmth": 13
    },
    "unit": "perFrame",
    "elemental": true
  },
  "Arctic Blast": {
    "element": "cold",
    "hitShift": 2,
    "baseMin": 21,
    "baseMax": 40,
    "minPerRank": [
      16,
      18,
      20,
      24,
      29
    ],
    "maxPerRank": [
      16,
      19,
      21,
      25,
      31
    ],
    "synergies": {
      "Cyclone Armor": 15,
      "Hurricane": 15
    },
    "unit": "perFrame",
    "elemental": true
  },
  "Fire Wall": {
    "element": "fire",
    "hitShift": 4,
    "baseMin": 15,
    "baseMax": 20,
    "minPerRank": [
      9,
      14,
      21,
      21,
      21
    ],
    "maxPerRank": [
      9,
      14,
      21,
      21,
      21
    ],
    "synergies": {
      "Warmth": 4,
      "Inferno": 1
    },
    "unit": "perFrame",
    "elemental": true
  },
  "Blaze": {
    "element": "fire",
    "hitShift": 4,
    "baseMin": 4,
    "baseMax": 8,
    "minPerRank": [
      2,
      3,
      4,
      6,
      9
    ],
    "maxPerRank": [
      2,
      3,
      4,
      6,
      9
    ],
    "synergies": {
      "Warmth": 4,
      "Fire Wall": 1
    },
    "unit": "perFrame",
    "elemental": true
  },
  "Enchant": {
    "element": "fire",
    "hitShift": 7,
    "baseMin": 16,
    "baseMax": 20,
    "minPerRank": [
      3,
      7,
      11,
      15,
      19
    ],
    "maxPerRank": [
      5,
      9,
      13,
      17,
      21
    ],
    "synergies": {
      "Warmth": 9
    },
    "unit": "perHit",
    "elemental": true
  },
  "Shiver Armor": {
    "element": "cold",
    "hitShift": 7,
    "baseMin": 12,
    "baseMax": 16,
    "minPerRank": [
      4,
      6,
      8,
      10,
      12
    ],
    "maxPerRank": [
      5,
      7,
      9,
      11,
      13
    ],
    "synergies": {
      "Frozen Armor": 9,
      "Chilling Armor": 9
    },
    "unit": "perHit",
    "elemental": true
  },
  "Chilling Armor": {
    "element": "cold",
    "hitShift": 7,
    "baseMin": 8,
    "baseMax": 12,
    "minPerRank": [
      2,
      4,
      6,
      8,
      10
    ],
    "maxPerRank": [
      3,
      5,
      7,
      9,
      11
    ],
    "synergies": {
      "Frozen Armor": 7,
      "Shiver Armor": 7
    },
    "unit": "perHit",
    "elemental": true
  }
};

function d2DamageTierBonus(rank, tiers) {
  rank = Math.max(0, Math.floor(Number(rank) || 0));
  const widths = [Math.min(7, Math.max(0, rank - 1)), Math.min(8, Math.max(0, rank - 8)), Math.min(6, Math.max(0, rank - 16)), Math.min(6, Math.max(0, rank - 22)), Math.max(0, rank - 28)];
  return widths.reduce((sum, count, i) => sum + count * tiers[i], 0);
}
function d2SkillDamageRange(name, effectiveRank, hardPoints = {}) {
  const data = D2_SKILL_DAMAGE_DATA[name];
  if (!data) return null;
  const rank = Math.max(0, Math.floor(Number(effectiveRank) || 0));
  if (!rank) return { min: 0, max: 0, minFixed: 0, maxFixed: 0, baseMin: 0, baseMax: 0, synergyPercent: 0, element: data.element, unit: data.unit };
  const scale = Math.pow(2, data.hitShift);
  const rawMin = (data.baseMin + d2DamageTierBonus(rank, data.minPerRank)) * scale;
  const rawMax = (data.baseMax + d2DamageTierBonus(rank, data.maxPerRank)) * scale;
  const synergyPercent = Object.entries(data.synergies).reduce((sum, [skill, perPoint]) => sum + Math.max(0, Math.floor(Number(hardPoints[skill]) || 0)) * perPoint, 0);
  // Original elemental minimum of exactly 1 HP with no rank growth skips synergies.
  const allowMinSynergy = !data.elemental || rawMin > 256 || data.minPerRank[0] !== 0;
  const minFixed = rawMin + (allowMinSynergy ? (data.elemental ? Math.trunc(rawMin * synergyPercent / 100) : Math.trunc(rawMin / scale * synergyPercent / 100) * scale) : 0);
  const maxFixed = rawMax + (data.elemental ? Math.trunc(rawMax * synergyPercent / 100) : Math.trunc(rawMax / scale * synergyPercent / 100) * scale);
  return { min: minFixed / 256, max: maxFixed / 256, minFixed, maxFixed, baseMin: rawMin / 256, baseMax: rawMax / 256, synergyPercent, element: data.element, unit: data.unit };
}
function d2RollSkillDamage(name, effectiveRank, hardPoints = {}, rng = Math.random) {
  const range = d2SkillDamageRange(name, effectiveRank, hardPoints);
  if (!range) return null;
  const low = Math.min(range.minFixed, range.maxFixed), high = Math.max(range.minFixed, range.maxFixed);
  const random = Math.min(1 - Number.EPSILON, Math.max(0, Number(rng()) || 0));
  return (low + (high > low ? Math.floor(random * (high - low)) : 0)) / 256;
}
function d2ElementMasteryPercent(element, effectiveMasteryRank) {
  const n = Math.max(0, Math.floor(Number(effectiveMasteryRank) || 0));
  if (!n) return 0;
  return element === 'fire' ? 30 + 7 * (n - 1) : element === 'lightning' ? 50 + 12 * (n - 1) : 0;
}
function d2ColdMasteryPiercePercent(effectiveRank) {
  const n = Math.max(0, Math.floor(Number(effectiveRank) || 0));
  return n ? 20 + 5 * (n - 1) : 0;
}
const D2_CHARGED_BOLT = Object.freeze({
  velocity: 12, maxVelocity: 12, serverVelocityFixed: 2304, missileTableRangeFrames: 98,
  serverLifetimeFrames: 77, lifetimeSeconds: 77 / 25,
  collideType: 3, collideKill: true, lastCollide: true, nextHit: false, nextDelayFrames: 0,
  boltCount: rank => Math.min(24, Math.max(0, Math.floor(rank)) + 2),
  // Server path: up to 38 two-subtile steps; each chooses main heading or +/-45 degrees.
  pathStepSubtiles: 2, pathSteps: 38, headingOffsets: [-1, 0, 1],
  // There is no same-cast target immunity. Different bolts may hit the same monster.
  oneHitPerMissile: true, separateBoltsMayHitSameTarget: true
});
