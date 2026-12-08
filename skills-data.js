// Diablo II: Lord of Destruction (legacy Arreat Summit) reference data.
// Skill names, tiers, direct prerequisites and class stats; effect kind is an implementation classification.
// Sources: https://classic.battle.net/diablo2exp/skills/ and https://classic.battle.net/diablo2exp/classes/
const SKILL_TREES = [
  [
    {
      "name": "Javelin and Spear Skills",
      "skills": [
        {
          "name": "Jab",
          "level": 1,
          "prereqs": [],
          "kind": "melee"
        },
        {
          "name": "Power Strike",
          "level": 6,
          "prereqs": [
            "Jab"
          ],
          "kind": "melee"
        },
        {
          "name": "Poison Javelin",
          "level": 6,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Impale",
          "level": 12,
          "prereqs": [
            "Jab"
          ],
          "kind": "melee"
        },
        {
          "name": "Lightning Bolt",
          "level": 12,
          "prereqs": [
            "Poison Javelin"
          ],
          "kind": "projectile"
        },
        {
          "name": "Charged Strike",
          "level": 18,
          "prereqs": [
            "Power Strike",
            "Lightning Bolt"
          ],
          "kind": "melee"
        },
        {
          "name": "Plague Javelin",
          "level": 18,
          "prereqs": [
            "Lightning Bolt"
          ],
          "kind": "projectile"
        },
        {
          "name": "Fend",
          "level": 24,
          "prereqs": [
            "Impale"
          ],
          "kind": "melee"
        },
        {
          "name": "Lightning Strike",
          "level": 30,
          "prereqs": [
            "Charged Strike"
          ],
          "kind": "melee"
        },
        {
          "name": "Lightning Fury",
          "level": 30,
          "prereqs": [
            "Plague Javelin"
          ],
          "kind": "projectile"
        }
      ]
    },
    {
      "name": "Passive and Magic Skills",
      "skills": [
        {
          "name": "Inner Sight",
          "level": 1,
          "prereqs": [],
          "kind": "curse"
        },
        {
          "name": "Critical Strike",
          "level": 1,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Dodge",
          "level": 6,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Slow Missiles",
          "level": 12,
          "prereqs": [
            "Inner Sight"
          ],
          "kind": "curse"
        },
        {
          "name": "Avoid",
          "level": 12,
          "prereqs": [
            "Dodge"
          ],
          "kind": "passive"
        },
        {
          "name": "Penetrate",
          "level": 18,
          "prereqs": [
            "Critical Strike"
          ],
          "kind": "passive"
        },
        {
          "name": "Decoy",
          "level": 24,
          "prereqs": [
            "Slow Missiles"
          ],
          "kind": "summon"
        },
        {
          "name": "Evade",
          "level": 24,
          "prereqs": [
            "Avoid"
          ],
          "kind": "passive"
        },
        {
          "name": "Valkyrie",
          "level": 30,
          "prereqs": [
            "Decoy",
            "Evade"
          ],
          "kind": "summon"
        },
        {
          "name": "Pierce",
          "level": 30,
          "prereqs": [
            "Penetrate"
          ],
          "kind": "passive"
        }
      ]
    },
    {
      "name": "Bow and Crossbow Skills",
      "skills": [
        {
          "name": "Magic Arrow",
          "level": 1,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Fire Arrow",
          "level": 1,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Cold Arrow",
          "level": 6,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Multiple Shot",
          "level": 6,
          "prereqs": [
            "Magic Arrow"
          ],
          "kind": "projectile"
        },
        {
          "name": "Exploding Arrow",
          "level": 12,
          "prereqs": [
            "Fire Arrow",
            "Multiple Shot"
          ],
          "kind": "projectile"
        },
        {
          "name": "Ice Arrow",
          "level": 18,
          "prereqs": [
            "Cold Arrow"
          ],
          "kind": "projectile"
        },
        {
          "name": "Guided Arrow",
          "level": 18,
          "prereqs": [
            "Cold Arrow",
            "Multiple Shot"
          ],
          "kind": "projectile"
        },
        {
          "name": "Immolation Arrow",
          "level": 24,
          "prereqs": [
            "Exploding Arrow"
          ],
          "kind": "projectile"
        },
        {
          "name": "Strafe",
          "level": 24,
          "prereqs": [
            "Guided Arrow"
          ],
          "kind": "projectile"
        },
        {
          "name": "Freezing Arrow",
          "level": 30,
          "prereqs": [
            "Ice Arrow"
          ],
          "kind": "projectile"
        }
      ]
    }
  ],
  [
    {
      "name": "Cold Spells",
      "skills": [
        {
          "name": "Ice Bolt",
          "level": 1,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Frozen Armor",
          "level": 1,
          "prereqs": [],
          "kind": "buff"
        },
        {
          "name": "Frost Nova",
          "level": 6,
          "prereqs": [],
          "kind": "area"
        },
        {
          "name": "Ice Blast",
          "level": 6,
          "prereqs": [
            "Ice Bolt"
          ],
          "kind": "projectile"
        },
        {
          "name": "Shiver Armor",
          "level": 12,
          "prereqs": [
            "Frozen Armor",
            "Ice Blast"
          ],
          "kind": "buff"
        },
        {
          "name": "Glacial Spike",
          "level": 18,
          "prereqs": [
            "Ice Blast"
          ],
          "kind": "projectile"
        },
        {
          "name": "Blizzard",
          "level": 24,
          "prereqs": [
            "Frost Nova",
            "Glacial Spike"
          ],
          "kind": "area"
        },
        {
          "name": "Chilling Armor",
          "level": 24,
          "prereqs": [
            "Shiver Armor"
          ],
          "kind": "buff"
        },
        {
          "name": "Frozen Orb",
          "level": 30,
          "prereqs": [
            "Blizzard"
          ],
          "kind": "projectile"
        },
        {
          "name": "Cold Mastery",
          "level": 30,
          "prereqs": [],
          "kind": "passive"
        }
      ]
    },
    {
      "name": "Lightning Spells",
      "skills": [
        {
          "name": "Charged Bolt",
          "level": 1,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Telekinesis",
          "level": 6,
          "prereqs": [],
          "kind": "buff"
        },
        {
          "name": "Static Field",
          "level": 6,
          "prereqs": [],
          "kind": "area"
        },
        {
          "name": "Lightning",
          "level": 12,
          "prereqs": [
            "Charged Bolt"
          ],
          "kind": "projectile"
        },
        {
          "name": "Nova",
          "level": 12,
          "prereqs": [
            "Static Field"
          ],
          "kind": "area"
        },
        {
          "name": "Chain Lightning",
          "level": 18,
          "prereqs": [
            "Lightning"
          ],
          "kind": "projectile"
        },
        {
          "name": "Teleport",
          "level": 18,
          "prereqs": [
            "Telekinesis"
          ],
          "kind": "buff"
        },
        {
          "name": "Thunder Storm",
          "level": 24,
          "prereqs": [
            "Nova",
            "Chain Lightning"
          ],
          "kind": "buff"
        },
        {
          "name": "Energy Shield",
          "level": 24,
          "prereqs": [
            "Teleport",
            "Chain Lightning"
          ],
          "kind": "buff"
        },
        {
          "name": "Lightning Mastery",
          "level": 30,
          "prereqs": [],
          "kind": "passive"
        }
      ]
    },
    {
      "name": "Fire Spells",
      "skills": [
        {
          "name": "Fire Bolt",
          "level": 1,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Warmth",
          "level": 1,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Inferno",
          "level": 6,
          "prereqs": [],
          "kind": "area"
        },
        {
          "name": "Blaze",
          "level": 12,
          "prereqs": [
            "Inferno"
          ],
          "kind": "buff"
        },
        {
          "name": "Fire Ball",
          "level": 12,
          "prereqs": [
            "Fire Bolt"
          ],
          "kind": "projectile"
        },
        {
          "name": "Fire Wall",
          "level": 18,
          "prereqs": [
            "Blaze"
          ],
          "kind": "area"
        },
        {
          "name": "Enchant",
          "level": 18,
          "prereqs": [
            "Warmth",
            "Fire Ball"
          ],
          "kind": "buff"
        },
        {
          "name": "Meteor",
          "level": 24,
          "prereqs": [
            "Fire Wall",
            "Fire Ball"
          ],
          "kind": "area"
        },
        {
          "name": "Fire Mastery",
          "level": 30,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Hydra",
          "level": 30,
          "prereqs": [
            "Enchant"
          ],
          "kind": "summon"
        }
      ]
    }
  ],
  [
    {
      "name": "Summoning Spells",
      "skills": [
        {
          "name": "Raise Skeleton",
          "level": 1,
          "prereqs": [],
          "kind": "summon"
        },
        {
          "name": "Skeleton Mastery",
          "level": 1,
          "prereqs": [
            "Raise Skeleton"
          ],
          "kind": "passive"
        },
        {
          "name": "Clay Golem",
          "level": 6,
          "prereqs": [],
          "kind": "summon"
        },
        {
          "name": "Golem Mastery",
          "level": 12,
          "prereqs": [
            "Clay Golem"
          ],
          "kind": "passive"
        },
        {
          "name": "Raise Skeletal Mage",
          "level": 12,
          "prereqs": [
            "Raise Skeleton"
          ],
          "kind": "summon"
        },
        {
          "name": "Blood Golem",
          "level": 18,
          "prereqs": [
            "Clay Golem"
          ],
          "kind": "summon"
        },
        {
          "name": "Summon Resist",
          "level": 24,
          "prereqs": [
            "Golem Mastery"
          ],
          "kind": "passive"
        },
        {
          "name": "Iron Golem",
          "level": 24,
          "prereqs": [
            "Blood Golem"
          ],
          "kind": "summon"
        },
        {
          "name": "Fire Golem",
          "level": 30,
          "prereqs": [
            "Iron Golem"
          ],
          "kind": "summon"
        },
        {
          "name": "Revive",
          "level": 30,
          "prereqs": [
            "Raise Skeletal Mage",
            "Iron Golem"
          ],
          "kind": "summon"
        }
      ]
    },
    {
      "name": "Poison and Bone Spells",
      "skills": [
        {
          "name": "Teeth",
          "level": 1,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Bone Armor",
          "level": 1,
          "prereqs": [],
          "kind": "buff"
        },
        {
          "name": "Poison Dagger",
          "level": 6,
          "prereqs": [],
          "kind": "melee"
        },
        {
          "name": "Corpse Explosion",
          "level": 6,
          "prereqs": [
            "Teeth"
          ],
          "kind": "area"
        },
        {
          "name": "Bone Wall",
          "level": 12,
          "prereqs": [
            "Bone Armor"
          ],
          "kind": "summon"
        },
        {
          "name": "Poison Explosion",
          "level": 18,
          "prereqs": [
            "Corpse Explosion",
            "Poison Dagger"
          ],
          "kind": "area"
        },
        {
          "name": "Bone Spear",
          "level": 18,
          "prereqs": [
            "Corpse Explosion"
          ],
          "kind": "projectile"
        },
        {
          "name": "Bone Prison",
          "level": 24,
          "prereqs": [
            "Bone Wall",
            "Bone Spear"
          ],
          "kind": "summon"
        },
        {
          "name": "Poison Nova",
          "level": 30,
          "prereqs": [
            "Poison Explosion"
          ],
          "kind": "area"
        },
        {
          "name": "Bone Spirit",
          "level": 30,
          "prereqs": [
            "Bone Spear"
          ],
          "kind": "projectile"
        }
      ]
    },
    {
      "name": "Curses",
      "skills": [
        {
          "name": "Amplify Damage",
          "level": 1,
          "prereqs": [],
          "kind": "curse"
        },
        {
          "name": "Dim Vision",
          "level": 6,
          "prereqs": [],
          "kind": "curse"
        },
        {
          "name": "Weaken",
          "level": 6,
          "prereqs": [
            "Amplify Damage"
          ],
          "kind": "curse"
        },
        {
          "name": "Iron Maiden",
          "level": 12,
          "prereqs": [
            "Amplify Damage"
          ],
          "kind": "curse"
        },
        {
          "name": "Terror",
          "level": 12,
          "prereqs": [
            "Weaken"
          ],
          "kind": "curse"
        },
        {
          "name": "Confuse",
          "level": 18,
          "prereqs": [
            "Dim Vision"
          ],
          "kind": "curse"
        },
        {
          "name": "Life Tap",
          "level": 18,
          "prereqs": [
            "Iron Maiden"
          ],
          "kind": "curse"
        },
        {
          "name": "Attract",
          "level": 24,
          "prereqs": [
            "Confuse"
          ],
          "kind": "curse"
        },
        {
          "name": "Decrepify",
          "level": 24,
          "prereqs": [
            "Terror"
          ],
          "kind": "curse"
        },
        {
          "name": "Lower Resist",
          "level": 30,
          "prereqs": [
            "Life Tap",
            "Decrepify"
          ],
          "kind": "curse"
        }
      ]
    }
  ],
  [
    {
      "name": "Defensive Auras",
      "skills": [
        {
          "name": "Prayer",
          "level": 1,
          "prereqs": [],
          "kind": "aura"
        },
        {
          "name": "Resist Fire",
          "level": 1,
          "prereqs": [],
          "kind": "aura"
        },
        {
          "name": "Resist Cold",
          "level": 6,
          "prereqs": [],
          "kind": "aura"
        },
        {
          "name": "Resist Lightning",
          "level": 12,
          "prereqs": [],
          "kind": "aura"
        },
        {
          "name": "Defiance",
          "level": 6,
          "prereqs": [],
          "kind": "aura"
        },
        {
          "name": "Cleansing",
          "level": 12,
          "prereqs": [
            "Prayer"
          ],
          "kind": "aura"
        },
        {
          "name": "Vigor",
          "level": 18,
          "prereqs": [
            "Cleansing",
            "Defiance"
          ],
          "kind": "aura"
        },
        {
          "name": "Meditation",
          "level": 24,
          "prereqs": [
            "Cleansing"
          ],
          "kind": "aura"
        },
        {
          "name": "Redemption",
          "level": 30,
          "prereqs": [
            "Vigor"
          ],
          "kind": "aura"
        },
        {
          "name": "Salvation",
          "level": 30,
          "prereqs": [],
          "kind": "aura"
        }
      ]
    },
    {
      "name": "Offensive Auras",
      "skills": [
        {
          "name": "Might",
          "level": 1,
          "prereqs": [],
          "kind": "aura"
        },
        {
          "name": "Holy Fire",
          "level": 6,
          "prereqs": [
            "Might"
          ],
          "kind": "aura"
        },
        {
          "name": "Thorns",
          "level": 6,
          "prereqs": [],
          "kind": "aura"
        },
        {
          "name": "Blessed Aim",
          "level": 12,
          "prereqs": [
            "Might"
          ],
          "kind": "aura"
        },
        {
          "name": "Concentration",
          "level": 18,
          "prereqs": [
            "Blessed Aim"
          ],
          "kind": "aura"
        },
        {
          "name": "Holy Freeze",
          "level": 18,
          "prereqs": [
            "Holy Fire"
          ],
          "kind": "aura"
        },
        {
          "name": "Holy Shock",
          "level": 24,
          "prereqs": [
            "Holy Freeze"
          ],
          "kind": "aura"
        },
        {
          "name": "Sanctuary",
          "level": 24,
          "prereqs": [
            "Thorns",
            "Holy Freeze"
          ],
          "kind": "aura"
        },
        {
          "name": "Fanaticism",
          "level": 30,
          "prereqs": [
            "Concentration"
          ],
          "kind": "aura"
        },
        {
          "name": "Conviction",
          "level": 30,
          "prereqs": [
            "Sanctuary"
          ],
          "kind": "aura"
        }
      ]
    },
    {
      "name": "Combat Skills",
      "skills": [
        {
          "name": "Sacrifice",
          "level": 1,
          "prereqs": [],
          "kind": "melee"
        },
        {
          "name": "Smite",
          "level": 1,
          "prereqs": [],
          "kind": "melee"
        },
        {
          "name": "Holy Bolt",
          "level": 6,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Zeal",
          "level": 12,
          "prereqs": [
            "Sacrifice"
          ],
          "kind": "melee"
        },
        {
          "name": "Charge",
          "level": 12,
          "prereqs": [
            "Smite"
          ],
          "kind": "melee"
        },
        {
          "name": "Vengeance",
          "level": 18,
          "prereqs": [
            "Zeal"
          ],
          "kind": "melee"
        },
        {
          "name": "Blessed Hammer",
          "level": 18,
          "prereqs": [
            "Holy Bolt"
          ],
          "kind": "projectile"
        },
        {
          "name": "Conversion",
          "level": 24,
          "prereqs": [
            "Vengeance"
          ],
          "kind": "melee"
        },
        {
          "name": "Holy Shield",
          "level": 24,
          "prereqs": [
            "Charge",
            "Blessed Hammer"
          ],
          "kind": "buff"
        },
        {
          "name": "Fist of the Heavens",
          "level": 30,
          "prereqs": [
            "Blessed Hammer",
            "Conversion"
          ],
          "kind": "area"
        }
      ]
    }
  ],
  [
    {
      "name": "Warcries",
      "skills": [
        {
          "name": "Howl",
          "level": 1,
          "prereqs": [],
          "kind": "curse"
        },
        {
          "name": "Find Potion",
          "level": 1,
          "prereqs": [],
          "kind": "buff"
        },
        {
          "name": "Shout",
          "level": 6,
          "prereqs": [
            "Howl"
          ],
          "kind": "buff"
        },
        {
          "name": "Taunt",
          "level": 6,
          "prereqs": [
            "Howl"
          ],
          "kind": "curse"
        },
        {
          "name": "Battle Cry",
          "level": 18,
          "prereqs": [
            "Taunt"
          ],
          "kind": "curse"
        },
        {
          "name": "Find Item",
          "level": 12,
          "prereqs": [
            "Find Potion"
          ],
          "kind": "buff"
        },
        {
          "name": "Battle Orders",
          "level": 24,
          "prereqs": [
            "Shout"
          ],
          "kind": "buff"
        },
        {
          "name": "Grim Ward",
          "level": 24,
          "prereqs": [
            "Find Item"
          ],
          "kind": "trap"
        },
        {
          "name": "War Cry",
          "level": 30,
          "prereqs": [
            "Battle Cry",
            "Battle Orders"
          ],
          "kind": "area"
        },
        {
          "name": "Battle Command",
          "level": 30,
          "prereqs": [
            "Battle Orders"
          ],
          "kind": "buff"
        }
      ]
    },
    {
      "name": "Combat Masteries",
      "skills": [
        {
          "name": "Sword Mastery",
          "level": 1,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Axe Mastery",
          "level": 1,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Mace Mastery",
          "level": 1,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Polearm Mastery",
          "level": 6,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Throwing Mastery",
          "level": 6,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Spear Mastery",
          "level": 6,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Increased Stamina",
          "level": 12,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Iron Skin",
          "level": 18,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Increased Speed",
          "level": 24,
          "prereqs": [
            "Increased Stamina"
          ],
          "kind": "passive"
        },
        {
          "name": "Natural Resistance",
          "level": 30,
          "prereqs": [
            "Iron Skin"
          ],
          "kind": "passive"
        }
      ]
    },
    {
      "name": "Combat Skills",
      "skills": [
        {
          "name": "Bash",
          "level": 1,
          "prereqs": [],
          "kind": "melee"
        },
        {
          "name": "Double Swing",
          "level": 6,
          "prereqs": [
            "Bash"
          ],
          "kind": "melee"
        },
        {
          "name": "Leap",
          "level": 6,
          "prereqs": [],
          "kind": "buff"
        },
        {
          "name": "Double Throw",
          "level": 12,
          "prereqs": [
            "Double Swing"
          ],
          "kind": "projectile"
        },
        {
          "name": "Stun",
          "level": 12,
          "prereqs": [
            "Bash"
          ],
          "kind": "melee"
        },
        {
          "name": "Leap Attack",
          "level": 18,
          "prereqs": [
            "Leap"
          ],
          "kind": "melee"
        },
        {
          "name": "Concentrate",
          "level": 18,
          "prereqs": [
            "Stun"
          ],
          "kind": "melee"
        },
        {
          "name": "Frenzy",
          "level": 24,
          "prereqs": [
            "Double Throw"
          ],
          "kind": "melee"
        },
        {
          "name": "Whirlwind",
          "level": 30,
          "prereqs": [
            "Concentrate",
            "Leap Attack"
          ],
          "kind": "melee"
        },
        {
          "name": "Berserk",
          "level": 30,
          "prereqs": [
            "Concentrate"
          ],
          "kind": "melee"
        }
      ]
    }
  ],
  [
    {
      "name": "Elemental Skills",
      "skills": [
        {
          "name": "Firestorm",
          "level": 1,
          "prereqs": [],
          "kind": "area"
        },
        {
          "name": "Molten Boulder",
          "level": 6,
          "prereqs": [
            "Firestorm"
          ],
          "kind": "projectile"
        },
        {
          "name": "Arctic Blast",
          "level": 6,
          "prereqs": [],
          "kind": "area"
        },
        {
          "name": "Fissure",
          "level": 12,
          "prereqs": [
            "Molten Boulder"
          ],
          "kind": "area"
        },
        {
          "name": "Cyclone Armor",
          "level": 12,
          "prereqs": [
            "Arctic Blast"
          ],
          "kind": "buff"
        },
        {
          "name": "Twister",
          "level": 18,
          "prereqs": [
            "Cyclone Armor"
          ],
          "kind": "projectile"
        },
        {
          "name": "Volcano",
          "level": 24,
          "prereqs": [
            "Fissure"
          ],
          "kind": "area"
        },
        {
          "name": "Tornado",
          "level": 24,
          "prereqs": [
            "Twister"
          ],
          "kind": "projectile"
        },
        {
          "name": "Hurricane",
          "level": 30,
          "prereqs": [
            "Tornado"
          ],
          "kind": "buff"
        },
        {
          "name": "Armageddon",
          "level": 30,
          "prereqs": [
            "Volcano",
            "Hurricane"
          ],
          "kind": "buff"
        }
      ]
    },
    {
      "name": "Shape Shifting Skills",
      "skills": [
        {
          "name": "Werewolf",
          "level": 1,
          "prereqs": [],
          "kind": "transform"
        },
        {
          "name": "Lycanthropy",
          "level": 1,
          "prereqs": [
            "Werewolf"
          ],
          "kind": "passive"
        },
        {
          "name": "Werebear",
          "level": 6,
          "prereqs": [],
          "kind": "transform"
        },
        {
          "name": "Maul",
          "level": 12,
          "prereqs": [
            "Werebear"
          ],
          "kind": "melee"
        },
        {
          "name": "Feral Rage",
          "level": 12,
          "prereqs": [
            "Werewolf"
          ],
          "kind": "melee"
        },
        {
          "name": "Fire Claws",
          "level": 18,
          "prereqs": [
            "Feral Rage",
            "Maul"
          ],
          "kind": "melee"
        },
        {
          "name": "Rabies",
          "level": 18,
          "prereqs": [
            "Feral Rage"
          ],
          "kind": "melee"
        },
        {
          "name": "Shock Wave",
          "level": 24,
          "prereqs": [
            "Maul"
          ],
          "kind": "area"
        },
        {
          "name": "Hunger",
          "level": 24,
          "prereqs": [
            "Fire Claws"
          ],
          "kind": "melee"
        },
        {
          "name": "Fury",
          "level": 30,
          "prereqs": [
            "Rabies"
          ],
          "kind": "melee"
        }
      ]
    },
    {
      "name": "Summoning Skills",
      "skills": [
        {
          "name": "Raven",
          "level": 1,
          "prereqs": [],
          "kind": "summon"
        },
        {
          "name": "Poison Creeper",
          "level": 1,
          "prereqs": [],
          "kind": "summon"
        },
        {
          "name": "Oak Sage",
          "level": 6,
          "prereqs": [],
          "kind": "summon"
        },
        {
          "name": "Summon Spirit Wolf",
          "level": 6,
          "prereqs": [
            "Raven"
          ],
          "kind": "summon"
        },
        {
          "name": "Carrion Vine",
          "level": 12,
          "prereqs": [
            "Poison Creeper"
          ],
          "kind": "summon"
        },
        {
          "name": "Heart of Wolverine",
          "level": 18,
          "prereqs": [
            "Oak Sage"
          ],
          "kind": "summon"
        },
        {
          "name": "Summon Dire Wolf",
          "level": 18,
          "prereqs": [
            "Oak Sage",
            "Summon Spirit Wolf"
          ],
          "kind": "summon"
        },
        {
          "name": "Solar Creeper",
          "level": 24,
          "prereqs": [
            "Carrion Vine"
          ],
          "kind": "summon"
        },
        {
          "name": "Spirit of Barbs",
          "level": 30,
          "prereqs": [
            "Heart of Wolverine"
          ],
          "kind": "summon"
        },
        {
          "name": "Summon Grizzly",
          "level": 30,
          "prereqs": [
            "Summon Dire Wolf"
          ],
          "kind": "summon"
        }
      ]
    }
  ],
  [
    {
      "name": "Martial Arts",
      "skills": [
        {
          "name": "Tiger Strike",
          "level": 1,
          "prereqs": [],
          "kind": "melee"
        },
        {
          "name": "Dragon Talon",
          "level": 1,
          "prereqs": [],
          "kind": "melee"
        },
        {
          "name": "Dragon Claw",
          "level": 6,
          "prereqs": [
            "Dragon Talon"
          ],
          "kind": "melee"
        },
        {
          "name": "Fists of Fire",
          "level": 6,
          "prereqs": [],
          "kind": "melee"
        },
        {
          "name": "Cobra Strike",
          "level": 12,
          "prereqs": [
            "Tiger Strike"
          ],
          "kind": "melee"
        },
        {
          "name": "Dragon Tail",
          "level": 18,
          "prereqs": [
            "Dragon Claw"
          ],
          "kind": "melee"
        },
        {
          "name": "Claws of Thunder",
          "level": 18,
          "prereqs": [
            "Fists of Fire"
          ],
          "kind": "melee"
        },
        {
          "name": "Blades of Ice",
          "level": 24,
          "prereqs": [
            "Claws of Thunder"
          ],
          "kind": "melee"
        },
        {
          "name": "Dragon Flight",
          "level": 24,
          "prereqs": [
            "Dragon Tail"
          ],
          "kind": "melee"
        },
        {
          "name": "Phoenix Strike",
          "level": 30,
          "prereqs": [
            "Cobra Strike",
            "Blades of Ice"
          ],
          "kind": "melee"
        }
      ]
    },
    {
      "name": "Shadow Disciplines",
      "skills": [
        {
          "name": "Claw Mastery",
          "level": 1,
          "prereqs": [],
          "kind": "passive"
        },
        {
          "name": "Psychic Hammer",
          "level": 1,
          "prereqs": [],
          "kind": "curse"
        },
        {
          "name": "Burst of Speed",
          "level": 6,
          "prereqs": [
            "Claw Mastery"
          ],
          "kind": "buff"
        },
        {
          "name": "Cloak of Shadows",
          "level": 12,
          "prereqs": [
            "Psychic Hammer"
          ],
          "kind": "curse"
        },
        {
          "name": "Weapon Block",
          "level": 12,
          "prereqs": [
            "Claw Mastery"
          ],
          "kind": "passive"
        },
        {
          "name": "Fade",
          "level": 18,
          "prereqs": [
            "Burst of Speed"
          ],
          "kind": "buff"
        },
        {
          "name": "Shadow Warrior",
          "level": 18,
          "prereqs": [
            "Weapon Block",
            "Cloak of Shadows"
          ],
          "kind": "summon"
        },
        {
          "name": "Mind Blast",
          "level": 24,
          "prereqs": [
            "Cloak of Shadows"
          ],
          "kind": "curse"
        },
        {
          "name": "Venom",
          "level": 30,
          "prereqs": [
            "Fade"
          ],
          "kind": "buff"
        },
        {
          "name": "Shadow Master",
          "level": 30,
          "prereqs": [
            "Shadow Warrior"
          ],
          "kind": "summon"
        }
      ]
    },
    {
      "name": "Traps",
      "skills": [
        {
          "name": "Fire Blast",
          "level": 1,
          "prereqs": [],
          "kind": "projectile"
        },
        {
          "name": "Shock Web",
          "level": 6,
          "prereqs": [
            "Fire Blast"
          ],
          "kind": "trap"
        },
        {
          "name": "Blade Sentinel",
          "level": 6,
          "prereqs": [],
          "kind": "trap"
        },
        {
          "name": "Charged Bolt Sentry",
          "level": 12,
          "prereqs": [
            "Shock Web"
          ],
          "kind": "trap"
        },
        {
          "name": "Wake of Fire",
          "level": 12,
          "prereqs": [
            "Fire Blast"
          ],
          "kind": "trap"
        },
        {
          "name": "Blade Fury",
          "level": 18,
          "prereqs": [
            "Blade Sentinel",
            "Wake of Fire"
          ],
          "kind": "projectile"
        },
        {
          "name": "Lightning Sentry",
          "level": 24,
          "prereqs": [
            "Charged Bolt Sentry"
          ],
          "kind": "trap"
        },
        {
          "name": "Wake of Inferno",
          "level": 24,
          "prereqs": [
            "Wake of Fire"
          ],
          "kind": "trap"
        },
        {
          "name": "Death Sentry",
          "level": 30,
          "prereqs": [
            "Lightning Sentry"
          ],
          "kind": "trap"
        },
        {
          "name": "Blade Shield",
          "level": 30,
          "prereqs": [
            "Blade Fury"
          ],
          "kind": "buff"
        }
      ]
    }
  ]
];
const CLASS_STATS = [
  {
    "str": 20,
    "dex": 25,
    "vit": 20,
    "ene": 15,
    "life": 50,
    "mana": 15,
    "stamina": 84,
    "lifePerLevel": 2,
    "manaPerLevel": 1.5,
    "staminaPerLevel": 1,
    "lifePerVit": 3,
    "manaPerEne": 1.5,
    "staminaPerVit": 1,
    "weapon": "Javelin + Buckler"
  },
  {
    "str": 10,
    "dex": 25,
    "vit": 10,
    "ene": 35,
    "life": 40,
    "mana": 35,
    "stamina": 74,
    "lifePerLevel": 1,
    "manaPerLevel": 2,
    "staminaPerLevel": 1,
    "lifePerVit": 2,
    "manaPerEne": 2,
    "staminaPerVit": 1,
    "weapon": "Short Staff (+1 Fire Bolt)"
  },
  {
    "str": 15,
    "dex": 25,
    "vit": 15,
    "ene": 25,
    "life": 45,
    "mana": 25,
    "stamina": 79,
    "lifePerLevel": 1.5,
    "manaPerLevel": 2,
    "staminaPerLevel": 1,
    "lifePerVit": 2,
    "manaPerEne": 2,
    "staminaPerVit": 1,
    "weapon": "Wand (+1 Raise Skeleton)"
  },
  {
    "str": 25,
    "dex": 20,
    "vit": 25,
    "ene": 15,
    "life": 55,
    "mana": 15,
    "stamina": 89,
    "lifePerLevel": 2,
    "manaPerLevel": 1.5,
    "staminaPerLevel": 1,
    "lifePerVit": 3,
    "manaPerEne": 1.5,
    "staminaPerVit": 1,
    "weapon": "Short Sword + Buckler"
  },
  {
    "str": 30,
    "dex": 20,
    "vit": 25,
    "ene": 10,
    "life": 55,
    "mana": 10,
    "stamina": 92,
    "lifePerLevel": 2,
    "manaPerLevel": 1,
    "staminaPerLevel": 1,
    "lifePerVit": 4,
    "manaPerEne": 1,
    "staminaPerVit": 1,
    "weapon": "Hand Axe + Buckler"
  },
  {
    "str": 15,
    "dex": 20,
    "vit": 25,
    "ene": 20,
    "life": 55,
    "mana": 20,
    "stamina": 84,
    "lifePerLevel": 1.5,
    "manaPerLevel": 2,
    "staminaPerLevel": 1,
    "lifePerVit": 2,
    "manaPerEne": 2,
    "staminaPerVit": 1,
    "weapon": "Club + Buckler"
  },
  {
    "str": 20,
    "dex": 20,
    "vit": 20,
    "ene": 25,
    "life": 50,
    "mana": 25,
    "stamina": 95,
    "lifePerLevel": 2,
    "manaPerLevel": 1.5,
    "staminaPerLevel": 1.25,
    "lifePerVit": 3,
    "manaPerEne": 1.75,
    "staminaPerVit": 1.25,
    "weapon": "Katar + Buckler"
  }
];
