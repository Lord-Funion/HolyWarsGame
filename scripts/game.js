(() => {
  "use strict";

  const SAVE_KEY = "holyWars.rebuiltSave.v2";
  const AUTOSAVE_SECONDS = 20;

  const RESOURCE_DEFS = {
    gold: { label: "Gold", icon: "images/money_goldsmall.png", basic: true },
    wood: { label: "Wood", icon: "images/woodsmall.png", basic: true },
    iron: { label: "Iron", icon: "images/ironsmall.png" },
    coal: { label: "Coal", icon: "images/coalsmall.png" },
    steel: { label: "Steel", icon: "images/steelsmall.png" },
    silver: { label: "Silver", icon: "images/silverOresmall.png" },
    faith: { label: "Faith", icon: "images/faithsmall.png" },
    souls: { label: "Souls", icon: "images/soulssmall.png" },
    mana: { label: "Mana", icon: "images/manasmall.png" },
    paper: { label: "Paper", icon: "images/parchmentsmall.png" },
    tomes: { label: "Tomes", icon: "images/bookssmall.png" },
    relicFragments: { label: "Fragments", icon: "images/3dtransparentarrow_small.png" },
    unicorns: { label: "Unicorns", icon: "images/faithsmall.png" },
    wingedUnicorns: { label: "Winged", icon: "images/3dtransparentarrow.png" },
    unicornFodder: { label: "Fodder", icon: "images/woodsmall.png" },
    essence: { label: "Essence", icon: "images/soulssmall.png" }
  };

  const UNIT_DEFS = [
    {
      id: "peasant",
      name: "Peasant",
      group: "village",
      description: "Base workers who collect taxes, trade scraps, and keep the settlement breathing.",
      cost: { gold: 10 },
      growth: 1.11,
      produces: { gold: 0.08 },
      click: { gold: 0.04 },
      unlock: () => true,
      requirement: "Always available."
    },
    {
      id: "lumberjack",
      name: "Lumberjack",
      group: "village",
      description: "Turns the forest edge into steady wood income.",
      cost: { gold: 22, wood: 5 },
      growth: 1.12,
      produces: { wood: 0.18 },
      unlock: (s) => hasBuilding(s, "lumberMill"),
      requirement: "Build the Lumber Mill."
    },
    {
      id: "miner",
      name: "Miner",
      group: "village",
      description: "Mines iron, coal, and rare silver once the shafts are open.",
      cost: { gold: 55, wood: 28 },
      growth: 1.13,
      produces: { iron: 0.12, coal: 0.035, silver: 0.012 },
      unlock: (s) => hasBuilding(s, "mine"),
      requirement: "Open the Mine."
    },
    {
      id: "farmer",
      name: "Farmer",
      group: "village",
      description: "Feeds the village and later grows the silverleaf fodder unicorns need.",
      cost: { gold: 85, wood: 35 },
      growth: 1.12,
      produces: { gold: 0.06, unicornFodder: 0.05 },
      unlock: (s) => hasBuilding(s, "tavern"),
      requirement: "Build the Tavern."
    },
    {
      id: "tradesman",
      name: "Tradesman",
      group: "village",
      description: "Crafts useful goods and brings paper into the economy.",
      cost: { gold: 150, wood: 80, iron: 18 },
      growth: 1.13,
      produces: { gold: 0.2, paper: 0.018 },
      unlock: (s) => hasBuilding(s, "bazaar"),
      requirement: "Build the Bazaar."
    },
    {
      id: "craftsman",
      name: "Craftsman",
      group: "village",
      description: "Refines supplies for advanced units and improves steel output.",
      cost: { gold: 280, wood: 110, iron: 45 },
      growth: 1.14,
      produces: { gold: 0.28, steel: 0.018 },
      unlock: (s) => hasBuilding(s, "forge") && hasBuilding(s, "bazaar"),
      requirement: "Build the Bazaar and Forge."
    },
    {
      id: "merchant",
      name: "Merchant",
      group: "village",
      description: "A focused gold generator for late village scaling.",
      cost: { gold: 650, paper: 15 },
      growth: 1.15,
      produces: { gold: 0.85 },
      unlock: (s) => hasBuilding(s, "bazaar"),
      requirement: "Build the Bazaar."
    },
    {
      id: "acolyte",
      name: "Acolyte",
      group: "church",
      description: "Begins organized faith production.",
      cost: { gold: 55, faith: 8 },
      growth: 1.12,
      produces: { faith: 0.11 },
      unlock: (s) => hasBuilding(s, "chapel"),
      requirement: "Build the Chapel."
    },
    {
      id: "priest",
      name: "Priest",
      group: "church",
      description: "A stronger faith producer unlocked through monastic discipline.",
      cost: { gold: 180, faith: 45, paper: 5 },
      growth: 1.13,
      produces: { faith: 0.38 },
      unlock: (s) => hasBuilding(s, "monastery"),
      requirement: "Build the Monastery."
    },
    {
      id: "bishop",
      name: "Bishop",
      group: "church",
      description: "Guides larger congregations and can turn faith into souls with doctrine.",
      cost: { gold: 580, faith: 210, paper: 25 },
      growth: 1.14,
      produces: { faith: 1.15 },
      unlock: (s) => hasBuilding(s, "cathedral"),
      requirement: "Build the Cathedral."
    },
    {
      id: "archbishop",
      name: "Archbishop",
      group: "church",
      description: "A late faith engine for divine units and relic work.",
      cost: { gold: 1600, faith: 900, tomes: 1 },
      growth: 1.15,
      produces: { faith: 3.8 },
      unlock: (s) => hasBuilding(s, "cathedral") && hasBuilding(s, "paperMill"),
      requirement: "Build the Cathedral and bind tomes."
    },
    {
      id: "page",
      name: "Page",
      group: "barracks",
      description: "Early battle units. Cheap, fragile, and necessary.",
      cost: { gold: 28, iron: 4 },
      growth: 1.11,
      power: { battle: 1 },
      unlock: (s) => hasBuilding(s, "barracks"),
      requirement: "Build the Barracks."
    },
    {
      id: "squire",
      name: "Squire",
      group: "barracks",
      description: "Promoted pages with real weapons and drilled formations.",
      cost: { gold: 65, iron: 16 },
      growth: 1.12,
      consumes: { page: 1 },
      power: { battle: 3 },
      unlock: (s) => hasBuilding(s, "barracks") && unitCount(s, "page") + unitCount(s, "squire") > 0,
      requirement: "Train Pages first."
    },
    {
      id: "knight",
      name: "Knight",
      group: "barracks",
      description: "The backbone of the army before holy orders form.",
      cost: { gold: 180, iron: 60, steel: 4 },
      growth: 1.13,
      consumes: { squire: 1 },
      power: { battle: 8 },
      unlock: (s) => hasBuilding(s, "forge") && unitCount(s, "squire") + unitCount(s, "knight") > 0,
      requirement: "Build the Forge and promote Squires."
    },
    {
      id: "knightCaptain",
      name: "Knight-Captain",
      group: "barracks",
      description: "Relic-era officers who multiply disciplined force.",
      cost: { gold: 520, iron: 160, steel: 28, silver: 35 },
      growth: 1.14,
      consumes: { knight: 1 },
      power: { battle: 22 },
      unlock: (s) => hasBuilding(s, "commandPost") && stateHasAnyRelic(s),
      requirement: "Build the Command Post and recover a relic fragment."
    },
    {
      id: "paladin",
      name: "Paladin",
      group: "barracks",
      description: "Holy cavalry that adds spirit force to the main army.",
      cost: { gold: 900, steel: 70, silver: 90, faith: 260 },
      growth: 1.15,
      consumes: { knight: 1 },
      power: { battle: 45, spirit: 9 },
      unlock: (s) => hasBuilding(s, "cathedral") && unitCount(s, "knight") + unitCount(s, "paladin") > 0,
      requirement: "Build the Cathedral and promote Knights."
    },
    {
      id: "masterPaladin",
      name: "Master Paladin",
      group: "barracks",
      description: "Champions who can be sent on relic hunts and stand against bosses.",
      cost: { gold: 2400, steel: 190, silver: 260, faith: 1300, souls: 35, tomes: 1 },
      growth: 1.16,
      consumes: { paladin: 1 },
      power: { battle: 135, spirit: 38 },
      unlock: (s) => hasBuilding(s, "commandPost") && unitCount(s, "paladin") + unitCount(s, "masterPaladin") > 0,
      requirement: "Build the Command Post and promote Paladins."
    },
    {
      id: "shade",
      name: "Benevolent Shade",
      group: "ethereal",
      description: "Summoned spirits that make spiritual battles possible.",
      cost: { faith: 260, souls: 18 },
      growth: 1.13,
      power: { battle: 1, spirit: 6 },
      unlock: (s) => hasBuilding(s, "spiritNexus") || hasRelic(s, "curiousMap"),
      requirement: "Build the Spirit Nexus or craft the Curious Map."
    },
    {
      id: "aspect",
      name: "Aspect of Justice",
      group: "ethereal",
      description: "Condensed judgment. Expensive, but efficient spirit power.",
      cost: { faith: 820, souls: 55, tomes: 1 },
      growth: 1.14,
      consumes: { shade: 1 },
      power: { battle: 8, spirit: 22 },
      unlock: (s) => hasBuilding(s, "spiritNexus") && unitCount(s, "shade") + unitCount(s, "aspect") > 0,
      requirement: "Summon Shades first."
    },
    {
      id: "angel",
      name: "Angel",
      group: "ethereal",
      description: "Divine soldiers unlocked by the Gate.",
      cost: { faith: 2400, souls: 155, tomes: 2 },
      growth: 1.15,
      power: { battle: 24, spirit: 58 },
      unlock: (s) => hasBuilding(s, "divineGate"),
      requirement: "Open the Divine Gate."
    },
    {
      id: "archangel",
      name: "Archangel",
      group: "ethereal",
      description: "Heavy divine force for lieutenants and demon lords.",
      cost: { faith: 7600, souls: 520, tomes: 6, mana: 800 },
      growth: 1.16,
      consumes: { angel: 1 },
      power: { battle: 70, spirit: 150 },
      unlock: (s) => hasBuilding(s, "divineGate") && hasBuilding(s, "tower"),
      requirement: "Build the Divine Gate and Archmage Tower."
    },
    {
      id: "seraphim",
      name: "Seraphim",
      group: "ethereal",
      description: "Apex spirit units and one half of Divine Archons.",
      cost: { faith: 18000, souls: 1500, tomes: 16, mana: 2200 },
      growth: 1.17,
      consumes: { archangel: 1 },
      power: { battle: 150, spirit: 330 },
      unlock: (s) => unitCount(s, "archangel") + unitCount(s, "seraphim") > 0,
      requirement: "Promote Archangels."
    },
    {
      id: "divineArchon",
      name: "Divine Archon",
      group: "ethereal",
      description: "A Master Paladin and Seraphim merged through the Tome of Benediction.",
      cost: { faith: 50000, souls: 4500, tomes: 30, mana: 6000 },
      growth: 1.18,
      consumes: { masterPaladin: 1, seraphim: 1 },
      power: { battle: 650, spirit: 650 },
      unlock: (s) => hasRelic(s, "tomeOfBenediction"),
      requirement: "Craft the Tome of Benediction."
    },
    {
      id: "apprenticeMage",
      name: "Apprentice Mage",
      group: "tower",
      description: "Keeps mana flowing once the tower exists.",
      cost: { gold: 3000, faith: 900, paper: 200, tomes: 2 },
      growth: 1.15,
      produces: { mana: 0.32 },
      unlock: (s) => hasBuilding(s, "tower"),
      requirement: "Build the Archmage Tower."
    },
    {
      id: "archmage",
      name: "Archmage",
      group: "tower",
      description: "The redeemed Archmage. Produces mana and unlocks the spell economy.",
      cost: { gold: 12000, faith: 4500, tomes: 10, mana: 1500 },
      growth: 1.18,
      produces: { mana: 1.4 },
      power: { battle: 20, spirit: 35 },
      unlock: (s) => s.flags.archmageJoined === true,
      requirement: "Defeat the Corrupted Archmage."
    }
  ];

  const BUILDING_DEFS = [
    {
      id: "lumberMill",
      name: "Lumber Mill",
      description: "Unlocks Lumberjacks and gives wood a real production path.",
      cost: { gold: 35, wood: 45 },
      unlock: () => true,
      onBuild: (s) => unlockResources(s, ["wood"])
    },
    {
      id: "mine",
      name: "Mine",
      description: "Unlocks Miners, iron, coal, and silver.",
      cost: { gold: 130, wood: 150 },
      unlock: () => true,
      onBuild: (s) => unlockResources(s, ["iron", "coal", "silver"])
    },
    {
      id: "tavern",
      name: "Tavern",
      description: "Unlocks Farmers and slowly attracts free Peasants.",
      cost: { gold: 180, wood: 140 },
      unlock: () => true
    },
    {
      id: "barracks",
      name: "Barracks",
      description: "Unlocks military training and visible battle power.",
      cost: { gold: 320, wood: 260, iron: 85 },
      unlock: (s) => hasBuilding(s, "mine")
    },
    {
      id: "chapel",
      name: "Chapel",
      description: "Unlocks faith production and Acolytes.",
      cost: { gold: 360, wood: 260 },
      unlock: () => true,
      onBuild: (s) => unlockResources(s, ["faith"])
    },
    {
      id: "commandPost",
      name: "Command Post",
      description: "Unlocks command upgrades, quests, and advanced promotions.",
      cost: { gold: 900, wood: 520, iron: 170 },
      unlock: (s) => hasBuilding(s, "barracks")
    },
    {
      id: "forge",
      name: "Forge",
      description: "Unlocks steel smelting, Knights, and better arms.",
      cost: { gold: 780, wood: 420, iron: 320, coal: 80 },
      unlock: (s) => hasBuilding(s, "mine"),
      onBuild: (s) => unlockResources(s, ["steel"])
    },
    {
      id: "paperMill",
      name: "Paper Mill",
      description: "Turns wood into paper and eventually tomes.",
      cost: { gold: 1000, wood: 1200, iron: 220 },
      unlock: (s) => hasBuilding(s, "lumberMill") && hasBuilding(s, "mine"),
      onBuild: (s) => unlockResources(s, ["paper"])
    },
    {
      id: "bazaar",
      name: "Bazaar",
      description: "Unlocks Tradesmen, Craftsmen, and Merchants.",
      cost: { gold: 1400, wood: 900, iron: 260, paper: 35 },
      unlock: (s) => hasBuilding(s, "paperMill")
    },
    {
      id: "cathedral",
      name: "Cathedral",
      description: "Unlocks Bishops, Paladins, and high faith scaling.",
      cost: { gold: 2600, wood: 2100, iron: 650, faith: 900 },
      unlock: (s) => hasBuilding(s, "chapel")
    },
    {
      id: "monastery",
      name: "Monastery",
      description: "Unlocks Priests and slowly trains free clergy.",
      cost: { gold: 3800, wood: 2600, paper: 130, faith: 1500 },
      unlock: (s) => hasBuilding(s, "cathedral")
    },
    {
      id: "spiritNexus",
      name: "Spirit Nexus",
      description: "Summons Benevolent Shades and opens the Ethereal roster.",
      cost: { gold: 4600, faith: 3200, souls: 140, silver: 420 },
      unlock: (s) => hasBuilding(s, "cathedral") || hasRelic(s, "curiousMap"),
      onBuild: (s) => unlockResources(s, ["souls"])
    },
    {
      id: "divineGate",
      name: "Divine Gate",
      description: "Unlocks Angels and late spirit progression.",
      cost: { gold: 9000, steel: 750, silver: 1500, faith: 9000, souls: 700, tomes: 8 },
      unlock: (s) => hasBuilding(s, "spiritNexus")
    },
    {
      id: "pasture",
      name: "Silverleaf Pasture",
      description: "Lets Farmers grow unicorn fodder and keeps mounts fed.",
      cost: { wood: 2600, silver: 1300, faith: 1400 },
      unlock: (s) => s.flags.gladeDiscovered === true,
      onBuild: (s) => unlockResources(s, ["unicornFodder", "unicorns", "wingedUnicorns"])
    },
    {
      id: "tower",
      name: "Archmage Tower",
      description: "Unlocks mana, spells, and Apprentices after the Archmage is redeemed.",
      cost: { gold: 15000, wood: 8500, steel: 1200, silver: 2200, faith: 7000, tomes: 12 },
      unlock: (s) => s.flags.archmageJoined === true,
      onBuild: (s) => unlockResources(s, ["mana"])
    },
    {
      id: "arcaneFocus",
      name: "Arcane Focus",
      description: "Raises mana capacity for expensive spellwork.",
      cost: { gold: 22000, steel: 1800, silver: 3600, tomes: 16, mana: 1800 },
      unlock: (s) => hasBuilding(s, "tower")
    },
    {
      id: "arcaneLibrary",
      name: "Arcane Library",
      description: "Stores magic in books and boosts tome-oriented mana capacity.",
      cost: { gold: 32000, paper: 8000, tomes: 30, mana: 2600 },
      unlock: (s) => hasBuilding(s, "tower")
    }
  ];

  const UPGRADE_DEFS = [
    {
      id: "coinBoxes",
      name: "Better Coin Boxes",
      description: "Peasants and Merchants produce more gold. Click gold improves too.",
      max: 3,
      unlock: (s) => hasBuilding(s, "commandPost"),
      cost: (level) => ({ gold: 450 * (level + 1) ** 2, wood: 120 * (level + 1) })
    },
    {
      id: "hardenedAxes",
      name: "Hardened Axes",
      description: "Lumberjacks produce more wood.",
      max: 3,
      unlock: (s) => hasBuilding(s, "lumberMill"),
      cost: (level) => ({ gold: 280 * (level + 1) ** 2, iron: 60 * (level + 1) })
    },
    {
      id: "deepShafts",
      name: "Deep Shafts",
      description: "Miners bring up more iron, coal, and silver.",
      max: 3,
      unlock: (s) => hasBuilding(s, "mine"),
      cost: (level) => ({ gold: 700 * (level + 1) ** 2, wood: 350 * (level + 1), iron: 120 * (level + 1) })
    },
    {
      id: "paperEfficiency",
      name: "Paper Mill Efficiency",
      description: "Paper crafting uses less wood and manual paper batches grow larger.",
      max: 3,
      unlock: (s) => hasBuilding(s, "paperMill"),
      cost: (level) => ({ gold: 900 * (level + 1) ** 2, wood: 650 * (level + 1), paper: 20 * (level + 1) })
    },
    {
      id: "tavernContracts",
      name: "Tavern Contracts",
      description: "The Tavern also attracts Farmers, then Tradesmen.",
      max: 2,
      unlock: (s) => hasBuilding(s, "tavern"),
      cost: (level) => ({ gold: 1200 * (level + 1), paper: 35 * (level + 1), faith: 120 * level })
    },
    {
      id: "steelTempering",
      name: "Steel Tempering",
      description: "Steel production and steel-armed units improve.",
      max: 3,
      unlock: (s) => hasBuilding(s, "forge"),
      cost: (level) => ({ gold: 1500 * (level + 1) ** 2, iron: 500 * (level + 1), coal: 160 * (level + 1), steel: 55 * (level + 1) })
    },
    {
      id: "battleHardenedClergy",
      name: "Battle-Hardened Clergy",
      description: "Faith units convert a small portion of faith production into souls.",
      max: 1,
      unlock: (s) => hasBuilding(s, "cathedral"),
      cost: () => ({ faith: 1800, souls: 60, tomes: 2 })
    },
    {
      id: "paladinArms",
      name: "Paladin Arms",
      description: "Paladins, Master Paladins, and Divine Archons gain power.",
      max: 2,
      unlock: (s) => unitCount(s, "paladin") + unitCount(s, "masterPaladin") > 0,
      cost: (level) => ({ gold: 3200 * (level + 1), steel: 260 * (level + 1), silver: 320 * (level + 1), faith: 900 * (level + 1) })
    },
    {
      id: "arcaneFocusLenses",
      name: "Arcane Focus Lenses",
      description: "Increases mana capacity from the Arcane Focus.",
      max: 5,
      unlock: (s) => hasBuilding(s, "arcaneFocus"),
      cost: (level) => ({ gold: 6000 * (level + 1), silver: 1400 * (level + 1), tomes: 4 * (level + 1), mana: 900 * (level + 1) })
    },
    {
      id: "arcaneTomes",
      name: "Arcane Tomes",
      description: "Tomes increase mana capacity and Apprentices produce more mana.",
      max: 3,
      unlock: (s) => hasBuilding(s, "arcaneLibrary"),
      cost: (level) => ({ paper: 3500 * (level + 1), tomes: 12 * (level + 1), mana: 1600 * (level + 1) })
    },
    {
      id: "imbuedWeapons",
      name: "Imbued Weapons",
      description: "A spell-maintained upgrade that raises army power and soul gains.",
      max: 3,
      unlock: (s) => hasBuilding(s, "tower"),
      cost: (level) => ({ mana: 1200 * (level + 1), souls: 90 * (level + 1), steel: 240 * (level + 1) })
    }
  ];

  const RELIC_DEFS = [
    {
      id: "curiousMap",
      name: "Curious Map",
      description: "Reveals spirit-summoning routes and makes relic hunts reliable.",
      cost: { relicFragments: 3, gold: 250, paper: 8 },
      unlock: (s) => s.resources.relicFragments >= 1 || stateHasAnyRelic(s)
    },
    {
      id: "earthPendant",
      name: "Earth Pendant",
      description: "Required to defeat Earth Elementals. Also protects iron stores.",
      cost: { relicFragments: 8, iron: 1500, silver: 600, faith: 500 },
      unlock: (s) => s.flags.dwarfTrader || hasRelic(s, "curiousMap")
    },
    {
      id: "firePendant",
      name: "Fire Pendant",
      description: "Required to defeat Fire Elementals and improves Fireball.",
      cost: { relicFragments: 8, iron: 1500, silver: 600, faith: 500 },
      unlock: (s) => s.flags.dwarfTrader || hasRelic(s, "curiousMap")
    },
    {
      id: "windPendant",
      name: "Wind Pendant",
      description: "Required to defeat Wind Elementals. Reduces paper loss events.",
      cost: { relicFragments: 8, iron: 1500, silver: 600, faith: 500 },
      unlock: (s) => s.flags.dwarfTrader || hasRelic(s, "curiousMap")
    },
    {
      id: "waterPendant",
      name: "Water Pendant",
      description: "Required to defeat Water Elementals and improves mana flow.",
      cost: { relicFragments: 8, iron: 1500, silver: 600, faith: 500 },
      unlock: (s) => s.flags.dwarfTrader || hasRelic(s, "curiousMap")
    },
    {
      id: "enchantedSaddle",
      name: "Enchanted Saddle",
      description: "Makes unicorn mounts 25% stronger.",
      cost: { relicFragments: 6, silver: 1000, faith: 800 },
      unlock: (s) => s.flags.gladeDiscovered
    },
    {
      id: "tomeOfBenediction",
      name: "Tome of Benediction",
      description: "Allows Master Paladins and Seraphim to merge into Divine Archons.",
      cost: { relicFragments: 14, paper: 3000, faith: 2200, souls: 120, tomes: 5 },
      unlock: (s) => hasBuilding(s, "divineGate") || unitCount(s, "seraphim") > 0
    }
  ];

  const QUEST_DEFS = [
    {
      id: "borderPatrol",
      name: "Border Patrol",
      duration: 18,
      description: "Send scouts to secure supplies and keep the roads open.",
      cost: { gold: 30 },
      unlock: (s) => hasBuilding(s, "commandPost"),
      reward: (s) => {
        const rewards = { gold: 130 + battlePower(s) * 0.4, wood: 90, iron: 30 };
        addResources(s, rewards);
        return `Patrols return with ${format(rewards.gold)} gold, ${format(rewards.wood)} wood, and ${format(rewards.iron)} iron.`;
      }
    },
    {
      id: "relicHunt",
      name: "Master Paladin Relic Hunt",
      duration: 45,
      description: "A Master Paladin searches ruins for relic fragments, artifacts, and unicorn signs.",
      cost: { gold: 220, faith: 90 },
      unlock: (s) => unitCount(s, "masterPaladin") > 0,
      reward: (s) => {
        const fragments = 2 + Math.floor(Math.random() * 4);
        addResources(s, { relicFragments: fragments, silver: 80 + fragments * 20 });
        unlockResources(s, ["relicFragments", "silver"]);
        let message = `The relic hunt recovers ${fragments} fragments and silver dust.`;
        if (Math.random() < 0.28 || !s.flags.firstUnicornFound) {
          s.flags.firstUnicornFound = true;
          s.resources.unicorns += 1;
          unlockResources(s, ["unicorns"]);
          message += " A unicorn follows the party home.";
        }
        return message;
      }
    },
    {
      id: "glade",
      name: "Discover the Enchanted Glade",
      duration: 60,
      description: "Use the Curious Map to find the pastureland needed for unicorns.",
      cost: { faith: 350, silver: 180 },
      unlock: (s) => hasRelic(s, "curiousMap") && unitCount(s, "masterPaladin") > 0 && !s.flags.gladeDiscovered,
      reward: (s) => {
        s.flags.gladeDiscovered = true;
        s.resources.unicorns += 2;
        unlockResources(s, ["unicorns", "unicornFodder"]);
        return "The glade is found. Silverleaf Pastures can now be built, and two unicorns join your cause.";
      }
    },
    {
      id: "dwarfBargain",
      name: "Ancient Dwarf Bargain",
      duration: 30,
      description: "Trade fragments with the redeemed dwarf for identified relic patterns.",
      cost: { relicFragments: 5, gold: 800 },
      unlock: (s) => s.flags.dwarfTrader === true,
      reward: (s) => {
        addResources(s, { paper: 450, tomes: 1, silver: 350 });
        unlockResources(s, ["paper", "tomes", "silver"]);
        return "The ancient dwarf identifies useful inscriptions and pays in paper, silver, and one tome.";
      }
    },
    {
      id: "portalSurvey",
      name: "Portal Survey",
      duration: 40,
      description: "The Archmage maps unstable portals for future dimensional shifts.",
      cost: { mana: 700, paper: 250 },
      unlock: (s) => hasBuilding(s, "tower"),
      reward: (s) => {
        addResources(s, { mana: 200, relicFragments: 2 });
        return "The survey stabilizes a route and produces two relic fragments.";
      }
    }
  ];

  const ENEMY_DEFS = [
    {
      id: "cliffRacers",
      name: "Horde of Cliff Racers",
      description: "Fast pests harass the roads. A small trained force can scatter them.",
      bp: 2,
      sp: 0,
      hp: 45,
      loss: 0.02,
      rewards: { gold: 70, wood: 45 }
    },
    {
      id: "goblins",
      name: "Goblin Den",
      description: "Greedy raiders in the oak grove are hoarding anything shiny.",
      after: "cliffRacers",
      bp: 8,
      sp: 0,
      hp: 170,
      loss: 0.03,
      rewards: { gold: 180, iron: 45, relicFragments: 1 }
    },
    {
      id: "orcs",
      name: "Orc Warband",
      description: "A heavier enemy that forces you beyond Pages.",
      after: "goblins",
      bp: 24,
      sp: 0,
      hp: 520,
      loss: 0.04,
      rewards: { gold: 420, iron: 120, coal: 40 }
    },
    {
      id: "bandits",
      name: "Bandits",
      description: "Organized thieves pressure your gold stores until removed.",
      after: "orcs",
      bp: 55,
      sp: 0,
      hp: 1200,
      loss: 0.05,
      rewards: { gold: 900, paper: 25, relicFragments: 1 }
    },
    {
      id: "troll",
      name: "Troll at the Ford",
      description: "A regenerating brute that tests steel and Knights.",
      after: "bandits",
      bp: 120,
      sp: 0,
      hp: 3200,
      loss: 0.06,
      rewards: { gold: 1400, iron: 480, steel: 70 }
    },
    {
      id: "cyclops",
      name: "Cyclops",
      description: "One enormous target with a habit of flattening unprepared armies.",
      after: "troll",
      bp: 230,
      sp: 0,
      hp: 6400,
      loss: 0.07,
      rewards: { gold: 2500, silver: 280, relicFragments: 2 }
    },
    {
      id: "direWolves",
      name: "Dire Wolves",
      description: "Night raids stop once the pack is broken.",
      after: "cyclops",
      bp: 360,
      sp: 20,
      hp: 9800,
      loss: 0.07,
      rewards: { gold: 3200, faith: 700, souls: 35 }
    },
    {
      id: "witch",
      name: "Reclusive Witch",
      description: "Physical force helps, but spirit power keeps her curses from landing.",
      after: "direWolves",
      bp: 520,
      sp: 80,
      hp: 15000,
      loss: 0.08,
      rewards: { paper: 700, faith: 1400, relicFragments: 3 }
    },
    {
      id: "werewolves",
      name: "Werewolves",
      description: "Silver and faith-backed warriors bring the pack down.",
      after: "witch",
      bp: 800,
      sp: 150,
      hp: 24000,
      loss: 0.08,
      rewards: { silver: 850, souls: 90, relicFragments: 3 }
    },
    {
      id: "bloodyWraith",
      name: "Bloody Wraith",
      description: "A spiritual wall. Shades and Aspects earn their keep here.",
      after: "werewolves",
      bp: 950,
      sp: 420,
      hp: 32000,
      loss: 0.09,
      rewards: { souls: 260, faith: 3600, relicFragments: 4 }
    },
    {
      id: "elderVampire",
      name: "Elder Vampire",
      description: "A lieutenant of the Evil One, rich in old magic and older grudges.",
      after: "bloodyWraith",
      bp: 1500,
      sp: 700,
      hp: 52000,
      loss: 0.1,
      lieutenant: true,
      rewards: { gold: 7000, souls: 500, relicFragments: 5, tomes: 2 }
    },
    {
      id: "hauntedArmor",
      name: "Haunted Armor",
      description: "Blackened steel animated by runes. Bring both force and faith.",
      after: "elderVampire",
      bp: 2100,
      sp: 900,
      hp: 78000,
      loss: 0.1,
      rewards: { steel: 800, souls: 360, relicFragments: 3 }
    },
    {
      id: "gelatinousOoze",
      name: "Gelatinous Ooze",
      description: "It eats ore deposits. Fire magic or overwhelming power can end it.",
      after: "hauntedArmor",
      bp: 2600,
      sp: 850,
      hp: 90000,
      loss: 0.09,
      requiredRelic: "firePendant",
      rewards: { iron: 3500, silver: 1200, relicFragments: 4 }
    },
    {
      id: "ancientDwarf",
      name: "Ancient Corrupted Dwarf",
      description: "Defeat him and he will identify relic fragments instead of hoarding them.",
      after: "gelatinousOoze",
      bp: 3100,
      sp: 1100,
      hp: 110000,
      loss: 0.1,
      rewards: { steel: 1000, relicFragments: 6 },
      onDefeat: (s) => {
        s.flags.dwarfTrader = true;
      }
    },
    {
      id: "hellhounds",
      name: "Pack of Hellhounds",
      description: "A sulfurous pack pours through small portals at night.",
      after: "ancientDwarf",
      bp: 3700,
      sp: 1500,
      hp: 135000,
      loss: 0.1,
      rewards: { souls: 700, faith: 5200, relicFragments: 4 }
    },
    {
      id: "undeadArmy",
      name: "Undead Army",
      description: "The dead march under stolen banners. Spirit power matters.",
      after: "hellhounds",
      bp: 4700,
      sp: 2400,
      hp: 180000,
      loss: 0.11,
      rewards: { souls: 1150, relicFragments: 5, tomes: 3 }
    },
    {
      id: "necromancer",
      name: "Necromancer",
      description: "The mind behind the dead army. Removing him stops the revivals.",
      after: "undeadArmy",
      bp: 5600,
      sp: 3200,
      hp: 220000,
      loss: 0.11,
      rewards: { souls: 1800, faith: 10000, relicFragments: 6 }
    },
    {
      id: "earthElemental",
      name: "Earth Elemental",
      description: "A pendant-tuned enemy. The Earth Pendant is required.",
      after: "necromancer",
      bp: 6800,
      sp: 3800,
      hp: 285000,
      loss: 0.1,
      requiredRelic: "earthPendant",
      rewards: { iron: 9000, steel: 1700, relicFragments: 5 }
    },
    {
      id: "fireElemental",
      name: "Fire Elemental",
      description: "The Fire Pendant lets your army survive the heat.",
      after: "earthElemental",
      bp: 7800,
      sp: 4300,
      hp: 330000,
      loss: 0.1,
      requiredRelic: "firePendant",
      rewards: { coal: 6500, steel: 1900, relicFragments: 5 }
    },
    {
      id: "windElemental",
      name: "Wind Elemental",
      description: "Without the Wind Pendant, formations simply scatter.",
      after: "fireElemental",
      bp: 8800,
      sp: 5000,
      hp: 390000,
      loss: 0.1,
      requiredRelic: "windPendant",
      rewards: { paper: 9000, tomes: 4, relicFragments: 5 }
    },
    {
      id: "waterElemental",
      name: "Water Elemental",
      description: "The Water Pendant keeps your mana and breath from being stolen.",
      after: "windElemental",
      bp: 9800,
      sp: 5600,
      hp: 455000,
      loss: 0.1,
      requiredRelic: "waterPendant",
      rewards: { mana: 2500, silver: 3000, relicFragments: 6 }
    },
    {
      id: "iceSuccubus",
      name: "Ice Succubus",
      description: "A lieutenant who tests discipline, spirit, and magical protection.",
      after: "waterElemental",
      bp: 12000,
      sp: 7600,
      hp: 620000,
      loss: 0.12,
      lieutenant: true,
      rewards: { souls: 2600, tomes: 8, relicFragments: 8 }
    },
    {
      id: "corruptedArchmage",
      name: "Corrupted Archmage",
      description: "Physical power alone will not win. Redeem the tower's master.",
      after: "iceSuccubus",
      bp: 14500,
      sp: 11000,
      hp: 760000,
      loss: 0.12,
      rewards: { mana: 2000, tomes: 10, relicFragments: 8 },
      onDefeat: (s) => {
        s.flags.archmageJoined = true;
        s.units.archmage = Math.max(unitCount(s, "archmage"), 1);
        unlockResources(s, ["mana"]);
      }
    },
    {
      id: "cerberus",
      name: "Cerberus",
      description: "Mother of the hellhounds and guardian of deeper gates.",
      after: "corruptedArchmage",
      bp: 19000,
      sp: 15000,
      hp: 980000,
      loss: 0.13,
      rewards: { souls: 4200, mana: 3000, relicFragments: 9 }
    },
    {
      id: "ouroBoros",
      name: "Ouro and Boros",
      description: "The twin serpent demons must fall together before either can revive.",
      after: "cerberus",
      bp: 24000,
      sp: 21000,
      hp: 1300000,
      loss: 0.13,
      rewards: { souls: 6200, mana: 4200, relicFragments: 10 }
    },
    {
      id: "archdemon",
      name: "Archdemon",
      description: "The last general before the final challenge.",
      after: "ouroBoros",
      bp: 32000,
      sp: 28000,
      hp: 1850000,
      loss: 0.14,
      rewards: { souls: 9000, mana: 6000, tomes: 12, relicFragments: 12 }
    },
    {
      id: "evilOne",
      name: "The Evil One",
      description: "The ultimate goal. Divine Archons make this fight realistic.",
      after: "archdemon",
      bp: 50000,
      sp: 50000,
      hp: 3000000,
      loss: 0.15,
      requiredUnit: { divineArchon: 1 },
      rewards: { essence: 1, souls: 12000, mana: 8000 },
      onDefeat: (s) => {
        s.flags.evilOneDefeated = true;
        s.stats.evilOneDefeats += 1;
        unlockResources(s, ["essence"]);
      }
    }
  ];

  const PRESTIGE_DEFS = [
    {
      id: "consecratedFoundations",
      name: "Consecrated Foundations",
      description: "All resource production increases by 10% per level after each shift.",
      max: 20,
      cost: (level) => level + 1
    },
    {
      id: "veteranOrders",
      name: "Veteran Orders",
      description: "Battle and spirit power increase by 12% per level.",
      max: 20,
      cost: (level) => level + 1
    },
    {
      id: "relicMemory",
      name: "Relic Memory",
      description: "Start future runs with fragments and keep the Curious Map pattern.",
      max: 5,
      cost: (level) => level + 1
    },
    {
      id: "dawnboundMerchants",
      name: "Dawnbound Merchants",
      description: "Start future runs with more gold, wood, and paper.",
      max: 10,
      cost: (level) => level + 1
    }
  ];

  const VIEW_DEFS = [
    { id: "village", label: "Village", title: "Village", subtitle: "Manual gathering, workers, paper, tomes, and the first economy loop.", unlock: () => true },
    { id: "structures", label: "Structures", title: "Structures", subtitle: "Build the infrastructure that unlocks every new system.", unlock: () => true },
    { id: "barracks", label: "Barracks", title: "Barracks", subtitle: "Promote soldiers, inspect army power, and prepare for bosses.", unlock: (s) => hasBuilding(s, "barracks") },
    { id: "church", label: "Church", title: "Church", subtitle: "Produce faith, souls, and holy authority.", unlock: (s) => hasBuilding(s, "chapel") },
    { id: "ethereal", label: "Ethereal", title: "Ethereal", subtitle: "Summon spirits, angels, seraphim, and Divine Archons.", unlock: (s) => hasBuilding(s, "spiritNexus") || hasRelic(s, "curiousMap") || unitCount(s, "shade") > 0 },
    { id: "tower", label: "Tower", title: "Archmage Tower", subtitle: "Mana, spellcraft, time warps, rapture, and transmutation.", unlock: (s) => s.flags.archmageJoined || hasBuilding(s, "tower") },
    { id: "quests", label: "Quests", title: "Quests", subtitle: "Send champions on timed missions for fragments, unicorns, and support rewards.", unlock: (s) => hasBuilding(s, "commandPost") || unitCount(s, "masterPaladin") > 0 },
    { id: "battle", label: "Battle", title: "Battle", subtitle: "Defeat the Evil One's chain of enemies one by one.", unlock: () => true },
    { id: "relics", label: "Relics", title: "Relics", subtitle: "Craft pendants, maps, saddles, and the Tome of Benediction.", unlock: (s) => s.resources.relicFragments > 0 || stateHasAnyRelic(s) },
    { id: "command", label: "Command", title: "Command", subtitle: "Buy upgrades, inspect statistics, and manage save data.", unlock: (s) => hasBuilding(s, "commandPost") },
    { id: "prestige", label: "Prestige", title: "Prestige", subtitle: "Spend Purified Essence after defeating the Evil One.", unlock: (s) => s.resources.essence > 0 || s.flags.evilOneDefeated }
  ];

  const defaultResources = Object.fromEntries(Object.keys(RESOURCE_DEFS).map((key) => [key, 0]));
  const defaultUnits = Object.fromEntries(UNIT_DEFS.map((unit) => [unit.id, 0]));
  const defaultBuildings = Object.fromEntries(BUILDING_DEFS.map((building) => [building.id, false]));
  const defaultUpgrades = Object.fromEntries(UPGRADE_DEFS.map((upgrade) => [upgrade.id, 0]));
  const defaultRelics = Object.fromEntries(RELIC_DEFS.map((relic) => [relic.id, false]));
  const defaultPrestige = Object.fromEntries(PRESTIGE_DEFS.map((upgrade) => [upgrade.id, 0]));

  let state = createDefaultState();
  let lastFrame = performance.now();
  let renderQueued = false;
  let autosaveTicker = 0;

  const els = {};

  document.addEventListener("DOMContentLoaded", () => {
    bindElements();
    state = loadGame() || createDefaultState();
    normalizeState(state);
    applyOfflineProgress(state);
    attachEvents();
    render();
    addLog("The rebuilt campaign is ready.", "success", false);
    window.setInterval(gameLoop, 250);
  });

  function bindElements() {
    els.nav = document.getElementById("main-nav");
    els.resourceList = document.getElementById("resource-list");
    els.resourcePower = document.getElementById("resource-power");
    els.kingdomLabel = document.getElementById("kingdom-label");
    els.viewKicker = document.getElementById("view-kicker");
    els.viewTitle = document.getElementById("view-title");
    els.viewSubtitle = document.getElementById("view-subtitle");
    els.heroMetrics = document.getElementById("hero-metrics");
    els.alert = document.getElementById("active-alert");
    els.viewRoot = document.getElementById("view-root");
    els.eventLog = document.getElementById("event-log");
    els.toastArea = document.getElementById("toast-area");
    els.saveDialog = document.getElementById("save-dialog");
    els.saveText = document.getElementById("save-text");
  }

  function createDefaultState() {
    const prestige = { upgrades: { ...defaultPrestige } };
    return {
      version: 2,
      kingdomName: "Dawnmarch",
      view: "village",
      resources: {
        ...defaultResources,
        gold: 12,
        wood: 8
      },
      unlockedResources: {
        gold: true,
        wood: true
      },
      units: { ...defaultUnits },
      buildings: { ...defaultBuildings },
      upgrades: { ...defaultUpgrades },
      relics: { ...defaultRelics },
      prestige,
      defeated: {},
      flags: {
        archmageJoined: false,
        dwarfTrader: false,
        evilOneDefeated: false,
        gladeDiscovered: false,
        firstUnicornFound: false,
        fodderWarning: false
      },
      activeBattle: null,
      activeQuest: null,
      recruitBuffer: {},
      stats: {
        startedAt: Date.now(),
        playSeconds: 0,
        resourcesCollected: 0,
        manualClicks: 0,
        unitsBought: 0,
        buildingsBuilt: 0,
        upgradesBought: 0,
        enemiesDefeated: 0,
        questsCompleted: 0,
        spellsCast: 0,
        casualties: 0,
        evilOneDefeats: 0
      },
      log: [],
      lastSavedAt: Date.now()
    };
  }

  function normalizeState(s) {
    s.resources = { ...defaultResources, ...(s.resources || {}) };
    s.unlockedResources = { gold: true, wood: true, ...(s.unlockedResources || {}) };
    s.units = { ...defaultUnits, ...(s.units || {}) };
    s.buildings = { ...defaultBuildings, ...(s.buildings || {}) };
    s.upgrades = { ...defaultUpgrades, ...(s.upgrades || {}) };
    s.relics = { ...defaultRelics, ...(s.relics || {}) };
    s.prestige = s.prestige || {};
    s.prestige.upgrades = { ...defaultPrestige, ...(s.prestige.upgrades || {}) };
    s.defeated = s.defeated || {};
    s.flags = {
      archmageJoined: false,
      dwarfTrader: false,
      evilOneDefeated: false,
      gladeDiscovered: false,
      firstUnicornFound: false,
      fodderWarning: false,
      ...(s.flags || {})
    };
    s.recruitBuffer = s.recruitBuffer || {};
    s.stats = { ...createDefaultState().stats, ...(s.stats || {}) };
    s.log = Array.isArray(s.log) ? s.log.slice(0, 80) : [];
    s.view = s.view || "village";
    s.kingdomName = s.kingdomName || "Dawnmarch";
    s.lastSavedAt = s.lastSavedAt || Date.now();
    clampResources(s);
  }

  function applyOfflineProgress(s) {
    const now = Date.now();
    const elapsed = Math.max(0, Math.min(6 * 60 * 60, (now - s.lastSavedAt) / 1000));
    if (elapsed < 15) return;
    const capped = Math.floor(elapsed * 0.5);
    productionTick(s, capped, { quiet: true, noBattle: true, noQuest: true });
    addLog(`Offline progress applied for ${formatTime(capped)} at half speed.`, "success", false);
  }

  function gameLoop() {
    const now = performance.now();
    const dt = Math.min(2, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    productionTick(state, dt);
    autosaveTicker += dt;
    if (autosaveTicker >= AUTOSAVE_SECONDS) {
      autosaveTicker = 0;
      saveGame(false);
    }
    queueRender();
  }

  function productionTick(s, dt, options = {}) {
    s.stats.playSeconds += dt;
    const rates = resourceRates(s);
    Object.entries(rates).forEach(([resource, rate]) => {
      if (rate > 0) {
        s.resources[resource] += rate * dt;
        s.stats.resourcesCollected += rate * dt;
        unlockResources(s, [resource]);
      }
    });

    handleFodder(s, dt, options);
    handleAutoRecruits(s, dt, options);

    const cap = manaCap(s);
    if (s.resources.mana > cap) s.resources.mana = cap;

    if (!options.noQuest) tickQuest(s, dt);
    if (!options.noBattle) tickBattle(s, dt);
    clampResources(s);
  }

  function resourceRates(s) {
    const rates = {};
    const prestigeMult = 1 + prestigeLevel(s, "consecratedFoundations") * 0.1;
    const waterMana = hasRelic(s, "waterPendant") ? 1.15 : 1;

    UNIT_DEFS.forEach((unit) => {
      const count = unitCount(s, unit.id);
      if (!count || !unit.produces) return;
      Object.entries(unit.produces).forEach(([resource, baseRate]) => {
        if (resource === "unicornFodder" && !hasBuilding(s, "pasture")) return;
        let mult = prestigeMult;
        if (resource === "gold") mult *= 1 + upgradeLevel(s, "coinBoxes") * 0.35;
        if (resource === "wood") mult *= 1 + upgradeLevel(s, "hardenedAxes") * 0.4;
        if (["iron", "coal", "silver"].includes(resource)) mult *= 1 + upgradeLevel(s, "deepShafts") * 0.32;
        if (resource === "steel") mult *= 1 + upgradeLevel(s, "steelTempering") * 0.35;
        if (resource === "faith") mult *= 1.05 + (hasBuilding(s, "cathedral") ? 0.12 : 0);
        if (resource === "mana") mult *= waterMana * (1 + upgradeLevel(s, "arcaneTomes") * 0.25);
        rates[resource] = (rates[resource] || 0) + baseRate * count * mult;
      });
    });

    if (hasBuilding(s, "tavern")) rates.gold = (rates.gold || 0) + 0.05 * prestigeMult;
    if (hasBuilding(s, "paperMill")) rates.paper = (rates.paper || 0) + 0.04 * (1 + upgradeLevel(s, "paperEfficiency") * 0.25) * prestigeMult;
    if (hasBuilding(s, "monastery")) rates.faith = (rates.faith || 0) + 0.3 * prestigeMult;
    if (hasBuilding(s, "arcaneLibrary")) rates.mana = (rates.mana || 0) + 0.25 * waterMana;

    if (upgradeLevel(s, "battleHardenedClergy") > 0) {
      const faithFromClergy = ["acolyte", "priest", "bishop", "archbishop"].reduce((sum, id) => {
        const unit = UNIT_DEFS.find((item) => item.id === id);
        return sum + unitCount(s, id) * ((unit.produces && unit.produces.faith) || 0);
      }, 0);
      rates.souls = (rates.souls || 0) + faithFromClergy * 0.045 * (1 + upgradeLevel(s, "imbuedWeapons") * 0.2);
    }

    return rates;
  }

  function handleFodder(s, dt, options) {
    const mounts = s.resources.unicorns + s.resources.wingedUnicorns;
    if (!mounts || !hasBuilding(s, "pasture")) return;
    const cost = mounts * 0.015 * dt;
    if (s.resources.unicornFodder >= cost) {
      s.resources.unicornFodder -= cost;
      s.flags.fodderWarning = false;
      return;
    }
    s.resources.unicornFodder = Math.max(0, s.resources.unicornFodder);
    if (!s.flags.fodderWarning && !options.quiet) {
      s.flags.fodderWarning = true;
      addLog("The unicorn pasture is out of fodder. Mount bonuses are weakened until Farmers catch up.", "warn");
    }
  }

  function handleAutoRecruits(s, dt, options) {
    const recruits = [];
    if (hasBuilding(s, "tavern")) recruits.push(["peasant", 0.004]);
    if (upgradeLevel(s, "tavernContracts") >= 1) recruits.push(["farmer", 0.0018]);
    if (upgradeLevel(s, "tavernContracts") >= 2 && hasBuilding(s, "bazaar")) recruits.push(["tradesman", 0.0012]);
    if (hasBuilding(s, "barracks")) recruits.push(["page", 0.0018]);
    if (hasBuilding(s, "monastery")) recruits.push(["priest", 0.0007]);
    if (hasBuilding(s, "divineGate")) recruits.push(["angel", 0.00022]);

    recruits.forEach(([id, rate]) => {
      s.recruitBuffer[id] = (s.recruitBuffer[id] || 0) + rate * dt;
      const gained = Math.floor(s.recruitBuffer[id]);
      if (gained > 0) {
        s.recruitBuffer[id] -= gained;
        s.units[id] += gained;
        if (!options.quiet) addLog(`${gained} ${unitName(id, gained)} joined through your buildings.`, "success", false);
      }
    });
  }

  function tickQuest(s, dt) {
    if (!s.activeQuest) return;
    const quest = QUEST_DEFS.find((item) => item.id === s.activeQuest.id);
    if (!quest) {
      s.activeQuest = null;
      return;
    }
    s.activeQuest.remaining -= dt;
    if (s.activeQuest.remaining <= 0) {
      s.activeQuest = null;
      s.stats.questsCompleted += 1;
      const message = quest.reward(s);
      addLog(message, "success");
    }
  }

  function tickBattle(s, dt) {
    if (!s.activeBattle) return;
    const enemy = ENEMY_DEFS.find((item) => item.id === s.activeBattle.id);
    if (!enemy) {
      s.activeBattle = null;
      return;
    }
    const damage = Math.max(1, battlePower(s) + spiritPower(s) * 0.45);
    s.activeBattle.hp -= damage * dt;
    if (s.activeBattle.hp <= 0) {
      defeatEnemy(s, enemy);
    }
  }

  function defeatEnemy(s, enemy) {
    s.activeBattle = null;
    s.defeated[enemy.id] = true;
    s.stats.enemiesDefeated += 1;
    addResources(s, enemy.rewards || {});
    if (enemy.onDefeat) enemy.onDefeat(s);
    const casualtyText = applyCasualties(s, enemy.loss || 0);
    const rewardText = formatCost(enemy.rewards || {}, false) || "no supplies";
    addLog(`${enemy.name} defeated. Gained ${rewardText}.${casualtyText}`, enemy.id === "evilOne" ? "success" : "success");
  }

  function applyCasualties(s, lossRate) {
    const candidates = ["page", "squire", "knight", "knightCaptain", "paladin", "masterPaladin", "shade", "aspect", "angel", "archangel", "seraphim"];
    const total = candidates.reduce((sum, id) => sum + unitCount(s, id), 0);
    if (!total || lossRate <= 0) return "";
    const expected = Math.min(total, Math.max(0, Math.floor(total * lossRate * (0.35 + Math.random()))));
    if (expected <= 0) return "";
    let remaining = expected;
    const lost = {};
    while (remaining > 0) {
      const available = candidates.filter((id) => unitCount(s, id) > 0);
      if (!available.length) break;
      const id = available[Math.floor(Math.random() * available.length)];
      s.units[id] -= 1;
      lost[id] = (lost[id] || 0) + 1;
      remaining -= 1;
    }
    const actual = Object.values(lost).reduce((sum, value) => sum + value, 0);
    s.stats.casualties += actual;
    if (!actual) return "";
    const parts = Object.entries(lost).map(([id, count]) => `${count} ${unitName(id, count)}`);
    return ` Casualties: ${parts.join(", ")}.`;
  }

  function attachEvents() {
    document.addEventListener("click", (event) => {
      const viewLink = event.target.closest("[data-view-link]");
      if (viewLink) {
        event.preventDefault();
        setView(viewLink.dataset.viewLink);
        return;
      }

      const button = event.target.closest("[data-action]");
      if (!button) return;
      event.preventDefault();
      if (button.disabled) return;
      handleAction(button.dataset.action, button.dataset);
    });
  }

  function handleAction(action, data) {
    const id = data.id;
    switch (action) {
      case "gather":
        gather(data.resource);
        break;
      case "buy-unit":
        buyUnit(id, data.amount === "max" ? "max" : Number(data.amount || 1));
        break;
      case "buy-building":
        buyBuilding(id);
        break;
      case "buy-upgrade":
        buyUpgrade(id);
        break;
      case "buy-relic":
        buyRelic(id);
        break;
      case "start-quest":
        startQuest(id);
        break;
      case "start-battle":
        startBattle(id);
        break;
      case "cast-spell":
        castSpell(id);
        break;
      case "craft-paper":
        craftPaper();
        break;
      case "bind-tome":
        bindTome();
        break;
      case "smelt-steel":
        smeltSteel();
        break;
      case "rename":
        renameKingdom();
        break;
      case "save":
        saveGame(true);
        break;
      case "copy-save":
        copySave();
        break;
      case "import-save":
        importSave();
        break;
      case "open-save":
        openSaveDialog();
        break;
      case "hard-reset":
        hardReset();
        break;
      case "clear-log":
        state.log = [];
        render();
        break;
      case "buy-prestige":
        buyPrestige(id);
        break;
      case "dimensional-shift":
        dimensionalShift();
        break;
      default:
        break;
    }
  }

  function setView(viewId) {
    const view = VIEW_DEFS.find((item) => item.id === viewId);
    if (!view || !view.unlock(state)) return;
    state.view = viewId;
    render();
  }

  function gather(resource) {
    const gains = { gold: 1, wood: 1, iron: 0.75, faith: 0.65 };
    let amount = gains[resource] || 1;
    if (resource === "gold") amount *= 1 + upgradeLevel(state, "coinBoxes") * 0.5;
    if (resource === "wood") amount *= 1 + upgradeLevel(state, "hardenedAxes") * 0.35;
    UNIT_DEFS.forEach((unit) => {
      const count = unitCount(state, unit.id);
      if (unit.click && unit.click[resource]) amount += unit.click[resource] * count;
    });
    state.resources[resource] += amount;
    state.stats.manualClicks += 1;
    state.stats.resourcesCollected += amount;
    unlockResources(state, [resource]);
    queueRender();
  }

  function buyUnit(id, amount) {
    const unit = UNIT_DEFS.find((item) => item.id === id);
    if (!unit || !unit.unlock(state)) return;
    const target = amount === "max" ? 100 : amount;
    let bought = 0;
    for (let i = 0; i < target; i += 1) {
      const cost = unitCost(unit);
      if (!canAfford(state, cost) || !hasRequiredConsumedUnits(state, unit)) break;
      payCost(state, cost);
      consumeUnits(state, unit.consumes);
      state.units[id] += 1;
      state.stats.unitsBought += 1;
      bought += 1;
    }
    if (bought > 0) {
      addLog(`${bought} ${unitName(id, bought)} recruited.`, "success", false);
      queueRender();
    }
  }

  function buyBuilding(id) {
    const building = BUILDING_DEFS.find((item) => item.id === id);
    if (!building || state.buildings[id] || !building.unlock(state) || !canAfford(state, building.cost)) return;
    payCost(state, building.cost);
    state.buildings[id] = true;
    state.stats.buildingsBuilt += 1;
    if (building.onBuild) building.onBuild(state);
    addLog(`${building.name} built.`, "success");
    queueRender();
  }

  function buyUpgrade(id) {
    const upgrade = UPGRADE_DEFS.find((item) => item.id === id);
    if (!upgrade || !upgrade.unlock(state)) return;
    const level = upgradeLevel(state, id);
    if (level >= upgrade.max) return;
    const cost = upgrade.cost(level);
    if (!canAfford(state, cost)) return;
    payCost(state, cost);
    state.upgrades[id] += 1;
    state.stats.upgradesBought += 1;
    addLog(`${upgrade.name} upgraded to level ${state.upgrades[id]}.`, "success", false);
    queueRender();
  }

  function buyRelic(id) {
    const relic = RELIC_DEFS.find((item) => item.id === id);
    if (!relic || state.relics[id] || !relic.unlock(state)) return;
    const cost = relicCost(relic);
    if (!canAfford(state, cost)) return;
    payCost(state, cost);
    state.relics[id] = true;
    unlockResources(state, ["relicFragments"]);
    addLog(`${relic.name} crafted.`, "success");
    queueRender();
  }

  function startQuest(id) {
    const quest = QUEST_DEFS.find((item) => item.id === id);
    if (!quest || state.activeQuest || !quest.unlock(state) || !canAfford(state, quest.cost)) return;
    payCost(state, quest.cost);
    state.activeQuest = {
      id,
      remaining: quest.duration,
      duration: quest.duration
    };
    addLog(`${quest.name} started.`, "success", false);
    queueRender();
  }

  function startBattle(id) {
    const enemy = ENEMY_DEFS.find((item) => item.id === id);
    if (!enemy || state.activeBattle || !canFight(enemy, state)) return;
    state.activeBattle = {
      id,
      hp: enemy.hp,
      maxHp: enemy.hp
    };
    addLog(`${enemy.name} engaged.`, "warn", false);
    queueRender();
  }

  function craftPaper() {
    if (!hasBuilding(state, "paperMill")) return;
    const efficiency = upgradeLevel(state, "paperEfficiency");
    const woodCost = Math.max(18, 50 - efficiency * 8);
    const paperGain = 1 + efficiency;
    if (!canAfford(state, { wood: woodCost })) return;
    payCost(state, { wood: woodCost });
    addResources(state, { paper: paperGain });
    addLog(`Crafted ${paperGain} paper.`, "success", false);
    queueRender();
  }

  function bindTome() {
    if (!hasBuilding(state, "paperMill")) return;
    const cost = { paper: 250, faith: 140 };
    if (!canAfford(state, cost)) return;
    payCost(state, cost);
    addResources(state, { tomes: 1 });
    unlockResources(state, ["tomes"]);
    addLog("A tome was bound.", "success", false);
    queueRender();
  }

  function smeltSteel() {
    if (!hasBuilding(state, "forge")) return;
    const gain = 10 + upgradeLevel(state, "steelTempering") * 5;
    const cost = { iron: 60, coal: 25 };
    if (!canAfford(state, cost)) return;
    payCost(state, cost);
    addResources(state, { steel: gain });
    addLog(`Smelted ${gain} steel.`, "success", false);
    queueRender();
  }

  function castSpell(id) {
    if (id === "timeWarp") {
      const cost = { mana: 1000 };
      if (!canAfford(state, cost) || !hasBuilding(state, "tower")) return;
      payCost(state, cost);
      productionTick(state, 15 * 60, { quiet: true, noBattle: true, noQuest: true });
      state.stats.spellsCast += 1;
      addLog("Time Warp completed. Fifteen minutes of production rush through the kingdom.", "success");
    }

    if (id === "fireball") {
      const cost = { mana: hasRelic(state, "firePendant") ? 550 : 750 };
      if (!canAfford(state, cost) || !state.activeBattle) return;
      payCost(state, cost);
      const enemy = ENEMY_DEFS.find((item) => item.id === state.activeBattle.id);
      const percent = hasRelic(state, "firePendant") ? 0.22 : 0.15;
      state.activeBattle.hp -= enemy.hp * percent;
      state.stats.spellsCast += 1;
      addLog(`Fireball hits ${enemy.name} for ${Math.round(percent * 100)}% of its health.`, "success");
      if (state.activeBattle && state.activeBattle.hp <= 0) defeatEnemy(state, enemy);
    }

    if (id === "imbue") {
      const upgrade = UPGRADE_DEFS.find((item) => item.id === "imbuedWeapons");
      const level = upgradeLevel(state, "imbuedWeapons");
      const cost = upgrade.cost(level);
      if (level >= upgrade.max || !canAfford(state, cost)) return;
      payCost(state, cost);
      state.upgrades.imbuedWeapons += 1;
      state.stats.spellsCast += 1;
      addLog(`Weapons imbued to level ${state.upgrades.imbuedWeapons}.`, "success");
    }

    if (id === "alchemy") {
      const cost = { mana: 500, iron: 500, coal: 250, wood: 1000 };
      if (!canAfford(state, cost)) return;
      payCost(state, cost);
      addResources(state, { steel: 260, paper: 70, silver: 35 });
      state.stats.spellsCast += 1;
      addLog("Alchemy converts bulk supplies into steel, paper, and silver.", "success");
    }

    if (id === "rapture") {
      const cost = { mana: 2500, faith: 2200, souls: 450 };
      if (!canAfford(state, cost) || unitCount(state, "masterPaladin") < 1 || !hasBuilding(state, "divineGate")) return;
      payCost(state, cost);
      state.units.masterPaladin -= 1;
      state.units.seraphim += 1;
      state.stats.spellsCast += 1;
      addLog("Rapture transforms a Master Paladin into a Seraphim.", "success");
    }

    if (id === "wingedBlessing") {
      const cost = { mana: 1800, faith: 1600, silver: 600 };
      if (!canAfford(state, cost) || state.resources.unicorns < 1 || !hasBuilding(state, "pasture")) return;
      payCost(state, cost);
      state.resources.unicorns -= 1;
      state.resources.wingedUnicorns += 1;
      unlockResources(state, ["wingedUnicorns"]);
      state.stats.spellsCast += 1;
      addLog("A unicorn becomes winged through Archmage spellwork.", "success");
    }

    queueRender();
  }

  function buyPrestige(id) {
    const upgrade = PRESTIGE_DEFS.find((item) => item.id === id);
    if (!upgrade) return;
    const level = prestigeLevel(state, id);
    const cost = upgrade.cost(level);
    if (level >= upgrade.max || state.resources.essence < cost) return;
    state.resources.essence -= cost;
    state.prestige.upgrades[id] += 1;
    addLog(`${upgrade.name} purchased.`, "success");
    queueRender();
  }

  function dimensionalShift() {
    if (!state.flags.evilOneDefeated) return;
    if (!window.confirm("Dimensional Shift resets the current run but keeps Purified Essence upgrades. Continue?")) return;
    const carryEssence = state.resources.essence;
    const carryPrestige = { ...state.prestige.upgrades };
    const carryName = state.kingdomName;
    const newState = createDefaultState();
    newState.kingdomName = carryName;
    newState.resources.essence = carryEssence;
    newState.prestige.upgrades = carryPrestige;
    const merchantLevel = carryPrestige.dawnboundMerchants || 0;
    newState.resources.gold += merchantLevel * 80;
    newState.resources.wood += merchantLevel * 55;
    newState.resources.paper += merchantLevel * 5;
    if (newState.resources.paper > 0) unlockResources(newState, ["paper"]);
    const memory = carryPrestige.relicMemory || 0;
    newState.resources.relicFragments += memory;
    if (memory > 0) unlockResources(newState, ["relicFragments"]);
    if (memory >= 3) newState.relics.curiousMap = true;
    state = newState;
    saveGame(false);
    addLog("Dimensional Shift complete. Essence upgrades remain.", "success");
    render();
  }

  function hardReset() {
    if (!window.confirm("Hard reset deletes all Holy Wars progress in this browser. Continue?")) return;
    window.localStorage.removeItem(SAVE_KEY);
    state = createDefaultState();
    addLog("Save deleted. New run started.", "warn");
    render();
  }

  function renameKingdom() {
    const name = window.prompt("Kingdom name", state.kingdomName);
    if (!name) return;
    state.kingdomName = name.trim().slice(0, 40) || "Dawnmarch";
    addLog(`The kingdom is now ${state.kingdomName}.`, "success", false);
    render();
  }

  function openSaveDialog() {
    els.saveText.value = exportString();
    if (typeof els.saveDialog.showModal === "function") {
      els.saveDialog.showModal();
    } else {
      window.prompt("Save export", els.saveText.value);
    }
  }

  function copySave() {
    const text = els.saveText.value || exportString();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast("Save copied.", "success"));
    } else {
      els.saveText.select();
      document.execCommand("copy");
      toast("Save copied.", "success");
    }
  }

  function importSave() {
    const text = els.saveText.value.trim();
    if (!text) return;
    try {
      const parsed = JSON.parse(decodeURIComponent(escape(window.atob(text))));
      normalizeState(parsed);
      state = parsed;
      saveGame(false);
      toast("Save imported.", "success");
      if (els.saveDialog.open) els.saveDialog.close();
      render();
    } catch (error) {
      toast("Import failed. The save text was not valid.", "danger");
    }
  }

  function saveGame(showDialog) {
    state.lastSavedAt = Date.now();
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    if (showDialog) {
      openSaveDialog();
      toast("Game saved.", "success");
    }
  }

  function loadGame() {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (error) {
      return null;
    }
  }

  function exportString() {
    return window.btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  }

  function render() {
    const activeView = VIEW_DEFS.find((item) => item.id === state.view && item.unlock(state)) || VIEW_DEFS[0];
    state.view = activeView.id;

    els.kingdomLabel.textContent = state.kingdomName;
    els.nav.innerHTML = VIEW_DEFS.filter((view) => view.unlock(state))
      .map((view) => `<button class="nav-button ${view.id === state.view ? "active" : ""}" type="button" data-view-link="${view.id}">${view.label}</button>`)
      .join("");

    els.viewKicker.textContent = activeView.label;
    els.viewTitle.textContent = activeView.title;
    els.viewSubtitle.textContent = activeView.subtitle;
    renderMetrics();
    renderResources();
    renderAlert();
    renderView(activeView.id);
    renderLog();
  }

  function queueRender() {
    if (renderQueued) return;
    renderQueued = true;
    window.requestAnimationFrame(() => {
      renderQueued = false;
      render();
    });
  }

  function renderMetrics() {
    const bp = battlePower(state);
    const sp = spiritPower(state);
    const rates = resourceRates(state);
    const manaText = `${format(state.resources.mana)} / ${format(manaCap(state))}`;
    const questText = state.activeQuest ? "Questing" : "Idle";
    els.resourcePower.textContent = `${format(bp)} BP`;
    els.heroMetrics.innerHTML = [
      metric("Battle", `${format(bp)} BP`),
      metric("Spirit", `${format(sp)} SP`),
      metric("Mana", manaText),
      metric("Gold/sec", formatRate(rates.gold || 0)),
      metric("Run Time", formatTime(state.stats.playSeconds)),
      metric("Orders", questText)
    ].join("");
  }

  function renderResources() {
    const rates = resourceRates(state);
    els.resourceList.innerHTML = Object.entries(RESOURCE_DEFS)
      .filter(([id, def]) => def.basic || state.unlockedResources[id] || state.resources[id] > 0)
      .map(([id, def]) => {
        const rate = rates[id] || 0;
        const cap = id === "mana" ? ` / ${format(manaCap(state))}` : "";
        return `
          <div class="resource-row">
            <img src="${def.icon}" alt="">
            <span>
              <strong><span>${def.label}</span><span>${format(state.resources[id])}${cap}</span></strong>
              <small><span>per second</span><span>${formatRate(rate)}</span></small>
            </span>
          </div>
        `;
      })
      .join("");
  }

  function renderAlert() {
    const messages = [];
    if (state.activeBattle) {
      const enemy = ENEMY_DEFS.find((item) => item.id === state.activeBattle.id);
      messages.push(`Battle active: ${enemy.name} at ${formatPercent(1 - state.activeBattle.hp / state.activeBattle.maxHp)} complete.`);
    }
    if (state.activeQuest) {
      const quest = QUEST_DEFS.find((item) => item.id === state.activeQuest.id);
      messages.push(`Quest active: ${quest.name}, ${formatTime(state.activeQuest.remaining)} remaining.`);
    }
    els.alert.hidden = messages.length === 0;
    els.alert.textContent = messages.join(" ");
  }

  function renderView(view) {
    if (view === "village") els.viewRoot.innerHTML = renderVillage();
    if (view === "structures") els.viewRoot.innerHTML = renderBuildings();
    if (view === "barracks") els.viewRoot.innerHTML = renderUnitPage("barracks");
    if (view === "church") els.viewRoot.innerHTML = renderUnitPage("church");
    if (view === "ethereal") els.viewRoot.innerHTML = renderUnitPage("ethereal");
    if (view === "tower") els.viewRoot.innerHTML = renderTower();
    if (view === "quests") els.viewRoot.innerHTML = renderQuests();
    if (view === "battle") els.viewRoot.innerHTML = renderBattle();
    if (view === "relics") els.viewRoot.innerHTML = renderRelics();
    if (view === "command") els.viewRoot.innerHTML = renderCommand();
    if (view === "prestige") els.viewRoot.innerHTML = renderPrestige();
  }

  function renderVillage() {
    return `
      <div class="section-grid">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Gather</h2>
              <p>Manual clicks stay useful through worker and command upgrades.</p>
            </div>
          </div>
          <div class="panel-body">
            <div class="button-grid">
              ${actionButton("gather", "gold", "Gold", "Collect taxes and loose coin.", "money_goldsmall.png", "resource")}
              ${actionButton("gather", "wood", "Wood", "Cut usable timber yourself.", "woodsmall.png", "resource")}
              ${hasBuilding(state, "mine") ? actionButton("gather", "iron", "Iron", "Pick through the open mine.", "ironsmall.png", "resource") : ""}
              ${hasBuilding(state, "chapel") ? actionButton("gather", "faith", "Faith", "Lead a small prayer.", "faithsmall.png", "resource") : ""}
            </div>
            ${renderCraftingActions()}
          </div>
        </section>
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Workers</h2>
              <p>Economic units are the foundation for every army and spell.</p>
            </div>
          </div>
          <div class="panel-body shop-list">
            ${renderUnitsByGroup("village")}
          </div>
        </section>
      </div>
    `;
  }

  function renderCraftingActions() {
    const rows = [];
    if (hasBuilding(state, "forge")) {
      rows.push(craftRow("Smelt Steel", "Combine iron and coal into steel.", { iron: 60, coal: 25 }, "smelt-steel"));
    }
    if (hasBuilding(state, "paperMill")) {
      const efficiency = upgradeLevel(state, "paperEfficiency");
      rows.push(craftRow(`Craft Paper x${1 + efficiency}`, "Turn wood into paper for tomes, relics, and trade.", { wood: Math.max(18, 50 - efficiency * 8) }, "craft-paper"));
      rows.push(craftRow("Bind Tome", "Bind paper and faith into one tome.", { paper: 250, faith: 140 }, "bind-tome"));
    }
    if (!rows.length) return `<p class="empty-state">Build the Forge and Paper Mill to unlock crafting actions.</p>`;
    return `<div class="shop-list">${rows.join("")}</div>`;
  }

  function renderBuildings() {
    return `
      <div class="wide-grid">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Build Order</h2>
              <p>Every structure is unique and unlocks a concrete system.</p>
            </div>
          </div>
          <div class="panel-body shop-list">
            ${BUILDING_DEFS.map(renderBuildingRow).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderUnitPage(group) {
    const titles = {
      barracks: ["Training", "Promote units up the military chain. Promotions consume the previous rank."],
      church: ["Clergy", "Faith units scale into souls, Paladins, and divine entities."],
      ethereal: ["Summons", "Spirit units carry the late campaign and unlock Divine Archons."]
    };
    return `
      <div class="wide-grid">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>${titles[group][0]}</h2>
              <p>${titles[group][1]}</p>
            </div>
          </div>
          <div class="panel-body shop-list">
            ${renderUnitsByGroup(group)}
          </div>
        </section>
      </div>
    `;
  }

  function renderTower() {
    if (!hasBuilding(state, "tower")) {
      return `
        <div class="empty-state">
          Defeat the Corrupted Archmage, then build the Archmage Tower from the Structures page to unlock spells.
        </div>
      `;
    }
    return `
      <div class="section-grid">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Spellbook</h2>
              <p>Mana is capped, so capacity upgrades matter as much as production.</p>
            </div>
          </div>
          <div class="panel-body shop-list">
            ${spellRow("timeWarp", "Time Warp", "Gain fifteen minutes of production instantly.", { mana: 1000 }, true)}
            ${spellRow("fireball", "Fireball", "Damage the active battle by 15%, or 22% with the Fire Pendant.", { mana: hasRelic(state, "firePendant") ? 550 : 750 }, Boolean(state.activeBattle))}
            ${spellRow("imbue", "Imbue Weapon", "Raise Imbued Weapons if you can afford the next level.", UPGRADE_DEFS.find((item) => item.id === "imbuedWeapons").cost(upgradeLevel(state, "imbuedWeapons")), upgradeLevel(state, "imbuedWeapons") < 3)}
            ${spellRow("alchemy", "Transmutation", "Convert bulk iron, coal, and wood into refined supplies.", { mana: 500, iron: 500, coal: 250, wood: 1000 }, true)}
            ${spellRow("rapture", "Rapture", "Convert one Master Paladin into one Seraphim.", { mana: 2500, faith: 2200, souls: 450 }, unitCount(state, "masterPaladin") > 0 && hasBuilding(state, "divineGate"))}
            ${spellRow("wingedBlessing", "Winged Blessing", "Convert one unicorn into a stronger winged unicorn.", { mana: 1800, faith: 1600, silver: 600 }, state.resources.unicorns >= 1 && hasBuilding(state, "pasture"))}
          </div>
        </section>
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Mages</h2>
              <p>Apprentices and the redeemed Archmage generate mana.</p>
            </div>
          </div>
          <div class="panel-body shop-list">
            ${renderUnitsByGroup("tower")}
          </div>
        </section>
      </div>
    `;
  }

  function renderQuests() {
    const active = state.activeQuest ? QUEST_DEFS.find((item) => item.id === state.activeQuest.id) : null;
    return `
      <div class="wide-grid">
        ${active ? `
          <section class="panel">
            <div class="panel-header">
              <div>
                <h2>${active.name}</h2>
                <p>${formatTime(state.activeQuest.remaining)} remaining.</p>
              </div>
            </div>
            <div class="panel-body">
              ${progress(1 - state.activeQuest.remaining / state.activeQuest.duration)}
            </div>
          </section>
        ` : ""}
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Available Quests</h2>
              <p>Only one quest can run at a time.</p>
            </div>
          </div>
          <div class="panel-body shop-list">
            ${QUEST_DEFS.map(renderQuestRow).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderBattle() {
    const active = state.activeBattle ? ENEMY_DEFS.find((item) => item.id === state.activeBattle.id) : null;
    return `
      <div class="battle-layout">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Campaign</h2>
              <p>Enemies unlock in sequence. Bosses punish underbuilt armies with casualties.</p>
            </div>
          </div>
          <div class="panel-body shop-list">
            ${ENEMY_DEFS.map(renderEnemyRow).join("")}
          </div>
        </section>
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>${active ? active.name : "War Room"}</h2>
              <p>${active ? "Battle is progressing automatically." : "Select the next fight when your power meets the requirements."}</p>
            </div>
          </div>
          <div class="panel-body">
            ${active ? `
              ${progress(1 - state.activeBattle.hp / state.activeBattle.maxHp)}
              <div class="row-meta">
                <span class="pill warn">${format(Math.max(0, state.activeBattle.hp))} HP left</span>
                <span class="pill">${format(battlePower(state) + spiritPower(state) * 0.45)} damage/sec</span>
              </div>
            ` : `
              <table class="stat-table">
                <tr><th>Battle Power</th><td>${format(battlePower(state))}</td></tr>
                <tr><th>Spirit Power</th><td>${format(spiritPower(state))}</td></tr>
                <tr><th>Enemies Defeated</th><td>${state.stats.enemiesDefeated}</td></tr>
                <tr><th>Casualties</th><td>${state.stats.casualties}</td></tr>
              </table>
            `}
          </div>
        </section>
      </div>
    `;
  }

  function renderRelics() {
    return `
      <div class="wide-grid">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Relic Workbench</h2>
              <p>Fragments come from battles, Master Paladin relic hunts, and portal surveys.</p>
            </div>
          </div>
          <div class="panel-body shop-list">
            ${RELIC_DEFS.map(renderRelicRow).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderCommand() {
    return `
      <div class="section-grid">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Upgrades</h2>
              <p>Focused upgrades replace the old broken command post buttons.</p>
            </div>
          </div>
          <div class="panel-body shop-list">
            ${UPGRADE_DEFS.map(renderUpgradeRow).join("")}
          </div>
        </section>
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Run Statistics</h2>
              <p>Useful counters for checking whether the game loop is behaving.</p>
            </div>
          </div>
          <div class="panel-body">
            <table class="stat-table">
              <tr><th>Time Played</th><td>${formatTime(state.stats.playSeconds)}</td></tr>
              <tr><th>Resources Collected</th><td>${format(state.stats.resourcesCollected)}</td></tr>
              <tr><th>Manual Clicks</th><td>${format(state.stats.manualClicks)}</td></tr>
              <tr><th>Units Bought</th><td>${format(state.stats.unitsBought)}</td></tr>
              <tr><th>Buildings Built</th><td>${format(state.stats.buildingsBuilt)}</td></tr>
              <tr><th>Quests Completed</th><td>${format(state.stats.questsCompleted)}</td></tr>
              <tr><th>Spells Cast</th><td>${format(state.stats.spellsCast)}</td></tr>
              <tr><th>Evil One Defeats</th><td>${format(state.stats.evilOneDefeats)}</td></tr>
            </table>
          </div>
        </section>
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Save Tools</h2>
              <p>Autosaves every ${AUTOSAVE_SECONDS} seconds. Export/import uses plain encoded JSON.</p>
            </div>
          </div>
          <div class="panel-body">
            <div class="button-grid">
              <button class="primary-action" type="button" data-action="save">Save / Export</button>
              <button class="secondary-action" type="button" data-action="open-save">Open Export</button>
              <button class="danger-action" type="button" data-action="hard-reset">Hard Reset</button>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function renderPrestige() {
    return `
      <div class="wide-grid">
        <section class="panel">
          <div class="panel-header">
            <div>
              <h2>Purified Essence</h2>
              <p>Defeat the Evil One to earn essence. Dimensional Shift resets the run and keeps these upgrades.</p>
            </div>
            <button class="danger-action" type="button" data-action="dimensional-shift" ${state.flags.evilOneDefeated ? "" : "disabled"}>Dimensional Shift</button>
          </div>
          <div class="panel-body shop-list">
            ${PRESTIGE_DEFS.map(renderPrestigeRow).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderUnitsByGroup(group) {
    const rows = UNIT_DEFS.filter((unit) => unit.group === group).map(renderUnitRow).join("");
    return rows || `<p class="empty-state">No units in this section.</p>`;
  }

  function renderUnitRow(unit) {
    const unlocked = unit.unlock(state);
    const cost = unitCost(unit);
    const canBuyOne = unlocked && canAfford(state, cost) && hasRequiredConsumedUnits(state, unit);
    const count = unitCount(state, unit.id);
    const produces = unit.produces ? formatRatesInline(unit.produces) : "";
    const powerText = unit.power ? `${format(unit.power.battle || 0)} BP / ${format(unit.power.spirit || 0)} SP each` : "";
    const consumes = unit.consumes ? `Promotes: ${Object.entries(unit.consumes).map(([id, amount]) => `${amount} ${UNIT_DEFS.find((item) => item.id === id).name}`).join(", ")}` : "";
    return `
      <div class="shop-row ${unlocked ? "" : "locked"}">
        <div>
          <h3>${unit.name} <span class="pill">${format(count)}</span></h3>
          <p>${unit.description}</p>
          <div class="row-meta">
            ${produces ? `<span class="pill good">${produces}</span>` : ""}
            ${powerText ? `<span class="pill warn">${powerText}</span>` : ""}
            ${consumes ? `<span class="pill">${consumes}</span>` : ""}
            ${!unlocked ? `<span class="pill bad">${unit.requirement}</span>` : ""}
          </div>
          <div class="row-meta">${formatCost(cost, true)}</div>
        </div>
        <div class="row-actions">
          <button type="button" data-action="buy-unit" data-id="${unit.id}" data-amount="1" ${canBuyOne ? "" : "disabled"}>Buy 1</button>
          <button type="button" data-action="buy-unit" data-id="${unit.id}" data-amount="10" ${canBuyOne ? "" : "disabled"}>Buy 10</button>
          <button type="button" data-action="buy-unit" data-id="${unit.id}" data-amount="max" ${canBuyOne ? "" : "disabled"}>Max</button>
        </div>
      </div>
    `;
  }

  function renderBuildingRow(building) {
    const built = hasBuilding(state, building.id);
    const unlocked = building.unlock(state);
    const canBuild = unlocked && !built && canAfford(state, building.cost);
    return `
      <div class="shop-row ${unlocked ? "" : "locked"}">
        <div>
          <h3>${building.name} ${built ? `<span class="pill good">Built</span>` : ""}</h3>
          <p>${building.description}</p>
          <div class="row-meta">
            ${!unlocked ? `<span class="pill bad">Requirements unmet</span>` : ""}
          </div>
          <div class="row-meta">${formatCost(building.cost, true)}</div>
        </div>
        <div class="row-actions">
          <button type="button" data-action="buy-building" data-id="${building.id}" ${canBuild ? "" : "disabled"}>${built ? "Built" : "Build"}</button>
        </div>
      </div>
    `;
  }

  function renderUpgradeRow(upgrade) {
    const unlocked = upgrade.unlock(state);
    const level = upgradeLevel(state, upgrade.id);
    const complete = level >= upgrade.max;
    const cost = complete ? {} : upgrade.cost(level);
    const canBuy = unlocked && !complete && canAfford(state, cost);
    return `
      <div class="shop-row ${unlocked ? "" : "locked"}">
        <div>
          <h3>${upgrade.name} <span class="pill">Level ${level}/${upgrade.max}</span></h3>
          <p>${upgrade.description}</p>
          <div class="row-meta">${complete ? `<span class="pill good">Complete</span>` : formatCost(cost, true)}</div>
        </div>
        <div class="row-actions">
          <button type="button" data-action="buy-upgrade" data-id="${upgrade.id}" ${canBuy ? "" : "disabled"}>${complete ? "Complete" : "Upgrade"}</button>
        </div>
      </div>
    `;
  }

  function renderRelicRow(relic) {
    const unlocked = relic.unlock(state);
    const owned = hasRelic(state, relic.id);
    const cost = relicCost(relic);
    const canBuy = unlocked && !owned && canAfford(state, cost);
    return `
      <div class="shop-row ${unlocked ? "" : "locked"}">
        <div>
          <h3>${relic.name} ${owned ? `<span class="pill good">Crafted</span>` : ""}</h3>
          <p>${relic.description}</p>
          <div class="row-meta">${formatCost(cost, true)}</div>
        </div>
        <div class="row-actions">
          <button type="button" data-action="buy-relic" data-id="${relic.id}" ${canBuy ? "" : "disabled"}>${owned ? "Crafted" : "Craft"}</button>
        </div>
      </div>
    `;
  }

  function renderQuestRow(quest) {
    const unlocked = quest.unlock(state);
    const canStart = unlocked && !state.activeQuest && canAfford(state, quest.cost);
    return `
      <div class="shop-row ${unlocked ? "" : "locked"}">
        <div>
          <h3>${quest.name} <span class="pill">${formatTime(quest.duration)}</span></h3>
          <p>${quest.description}</p>
          <div class="row-meta">${formatCost(quest.cost, true)}</div>
        </div>
        <div class="row-actions">
          <button type="button" data-action="start-quest" data-id="${quest.id}" ${canStart ? "" : "disabled"}>Start</button>
        </div>
      </div>
    `;
  }

  function renderEnemyRow(enemy) {
    const defeated = state.defeated[enemy.id] === true;
    const unlocked = enemyUnlocked(enemy, state);
    const fightable = canFight(enemy, state);
    const active = state.activeBattle && state.activeBattle.id === enemy.id;
    const requirements = [
      `${format(enemy.bp)} BP`,
      enemy.sp ? `${format(enemy.sp)} SP` : null,
      enemy.requiredRelic ? `${RELIC_DEFS.find((item) => item.id === enemy.requiredRelic).name}` : null,
      enemy.requiredUnit ? Object.entries(enemy.requiredUnit).map(([id, amount]) => `${amount} ${UNIT_DEFS.find((unit) => unit.id === id).name}`).join(", ") : null
    ].filter(Boolean);
    return `
      <div class="battle-row ${unlocked ? "" : "locked"} ${active ? "active" : ""}">
        <div>
          <h3>${enemy.name} ${defeated ? `<span class="pill good">Defeated</span>` : ""} ${enemy.lieutenant ? `<span class="pill warn">Lieutenant</span>` : ""}</h3>
          <p>${enemy.description}</p>
          <div class="row-meta">
            <span class="pill">${format(enemy.hp)} HP</span>
            ${requirements.map((item) => `<span class="pill ${fightable || defeated ? "good" : "bad"}">${item}</span>`).join("")}
          </div>
          <div class="row-meta">${formatCost(enemy.rewards || {}, false)}</div>
          ${active ? progress(1 - state.activeBattle.hp / state.activeBattle.maxHp) : ""}
        </div>
        <div class="row-actions">
          <button type="button" data-action="start-battle" data-id="${enemy.id}" ${fightable && !defeated && !active ? "" : "disabled"}>${defeated ? "Defeated" : active ? "Active" : "Fight"}</button>
        </div>
      </div>
    `;
  }

  function renderPrestigeRow(upgrade) {
    const level = prestigeLevel(state, upgrade.id);
    const complete = level >= upgrade.max;
    const cost = complete ? 0 : upgrade.cost(level);
    const canBuy = !complete && state.resources.essence >= cost;
    return `
      <div class="shop-row">
        <div>
          <h3>${upgrade.name} <span class="pill">Level ${level}/${upgrade.max}</span></h3>
          <p>${upgrade.description}</p>
          <div class="row-meta">
            ${complete ? `<span class="pill good">Complete</span>` : `<span class="cost ${canBuy ? "" : "missing"}"><img src="${RESOURCE_DEFS.essence.icon}" alt="">${cost} Essence</span>`}
          </div>
        </div>
        <div class="row-actions">
          <button type="button" data-action="buy-prestige" data-id="${upgrade.id}" ${canBuy ? "" : "disabled"}>${complete ? "Complete" : "Buy"}</button>
        </div>
      </div>
    `;
  }

  function craftRow(title, description, cost, action) {
    return `
      <div class="shop-row">
        <div>
          <h3>${title}</h3>
          <p>${description}</p>
          <div class="row-meta">${formatCost(cost, true)}</div>
        </div>
        <div class="row-actions">
          <button type="button" data-action="${action}" ${canAfford(state, cost) ? "" : "disabled"}>Make</button>
        </div>
      </div>
    `;
  }

  function spellRow(id, title, description, cost, extraCondition) {
    const canCast = hasBuilding(state, "tower") && extraCondition && canAfford(state, cost);
    return `
      <div class="shop-row">
        <div>
          <h3>${title}</h3>
          <p>${description}</p>
          <div class="row-meta">${formatCost(cost, true)}</div>
        </div>
        <div class="row-actions">
          <button type="button" data-action="cast-spell" data-id="${id}" ${canCast ? "" : "disabled"}>Cast</button>
        </div>
      </div>
    `;
  }

  function renderLog() {
    els.eventLog.innerHTML = state.log.slice(0, 40).map((entry) => `
      <li>
        <time>${new Date(entry.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
        ${escapeHtml(entry.message)}
      </li>
    `).join("");
  }

  function actionButton(action, id, label, help, icon, dataName) {
    const data = dataName === "resource" ? `data-resource="${id}"` : `data-id="${id}"`;
    return `
      <button class="action-button" type="button" data-action="${action}" ${data}>
        <img src="images/${icon}" alt="">
        <span>${label}<small>${help}</small></span>
      </button>
    `;
  }

  function progress(ratio) {
    const width = Math.max(0, Math.min(100, ratio * 100));
    return `<div class="progress-shell"><div class="progress-bar" style="width:${width}%"></div></div>`;
  }

  function metric(label, value) {
    return `<div class="metric"><span>${label}</span><strong>${value}</strong></div>`;
  }

  function unitCost(unit) {
    const count = unitCount(state, unit.id);
    return scaleCost(unit.cost || {}, unit.growth || 1.12, count);
  }

  function relicCost(relic) {
    const discount = state.flags.dwarfTrader ? 0.9 : 1;
    const cost = {};
    Object.entries(relic.cost).forEach(([resource, amount]) => {
      cost[resource] = Math.ceil(amount * (resource === "relicFragments" ? 1 : discount));
    });
    return cost;
  }

  function scaleCost(cost, growth, owned) {
    const scaled = {};
    Object.entries(cost).forEach(([resource, amount]) => {
      scaled[resource] = Math.max(1, Math.ceil(amount * Math.pow(growth, owned)));
    });
    return scaled;
  }

  function canAfford(s, cost) {
    return Object.entries(cost || {}).every(([resource, amount]) => (s.resources[resource] || 0) >= amount);
  }

  function payCost(s, cost) {
    Object.entries(cost || {}).forEach(([resource, amount]) => {
      s.resources[resource] = Math.max(0, (s.resources[resource] || 0) - amount);
    });
  }

  function addResources(s, resources) {
    Object.entries(resources || {}).forEach(([resource, amount]) => {
      s.resources[resource] = (s.resources[resource] || 0) + amount;
      if (amount > 0) unlockResources(s, [resource]);
    });
  }

  function clampResources(s) {
    Object.keys(s.resources).forEach((key) => {
      if (!Number.isFinite(s.resources[key]) || s.resources[key] < 0) s.resources[key] = 0;
    });
  }

  function unlockResources(s, resources) {
    resources.forEach((resource) => {
      s.unlockedResources[resource] = true;
    });
  }

  function hasRequiredConsumedUnits(s, unit) {
    if (!unit.consumes) return true;
    return Object.entries(unit.consumes).every(([id, amount]) => unitCount(s, id) >= amount);
  }

  function consumeUnits(s, consumes) {
    Object.entries(consumes || {}).forEach(([id, amount]) => {
      s.units[id] = Math.max(0, unitCount(s, id) - amount);
    });
  }

  function canFight(enemy, s) {
    if (!enemyUnlocked(enemy, s)) return false;
    if (s.defeated[enemy.id]) return false;
    if (s.activeBattle) return false;
    if (battlePower(s) < enemy.bp || spiritPower(s) < enemy.sp) return false;
    if (enemy.requiredRelic && !hasRelic(s, enemy.requiredRelic)) return false;
    if (enemy.requiredUnit && !Object.entries(enemy.requiredUnit).every(([id, amount]) => unitCount(s, id) >= amount)) return false;
    return true;
  }

  function enemyUnlocked(enemy, s) {
    return !enemy.after || s.defeated[enemy.after] === true;
  }

  function battlePower(s) {
    let total = 0;
    UNIT_DEFS.forEach((unit) => {
      const base = (unit.power && unit.power.battle) || 0;
      if (!base) return;
      let mult = 1;
      if (["paladin", "masterPaladin", "divineArchon"].includes(unit.id)) mult += upgradeLevel(s, "paladinArms") * 0.28;
      if (["knight", "knightCaptain", "paladin", "masterPaladin"].includes(unit.id)) mult += upgradeLevel(s, "steelTempering") * 0.12;
      total += base * unitCount(s, unit.id) * mult;
    });
    total += mountBonus(s);
    total *= 1 + prestigeLevel(s, "veteranOrders") * 0.12;
    total *= 1 + upgradeLevel(s, "imbuedWeapons") * 0.1;
    return total;
  }

  function spiritPower(s) {
    let total = 0;
    UNIT_DEFS.forEach((unit) => {
      const base = (unit.power && unit.power.spirit) || 0;
      if (!base) return;
      let mult = 1;
      if (["paladin", "masterPaladin", "divineArchon"].includes(unit.id)) mult += upgradeLevel(s, "paladinArms") * 0.18;
      total += base * unitCount(s, unit.id) * mult;
    });
    total *= 1 + prestigeLevel(s, "veteranOrders") * 0.12;
    total *= 1 + upgradeLevel(s, "imbuedWeapons") * 0.08;
    return total;
  }

  function mountBonus(s) {
    const mountable = unitCount(s, "knightCaptain") + unitCount(s, "paladin") + unitCount(s, "masterPaladin");
    if (!mountable) return 0;
    const riderPower =
      unitCount(s, "knightCaptain") * 22 +
      unitCount(s, "paladin") * 45 +
      unitCount(s, "masterPaladin") * 135;
    const average = riderPower / mountable;
    const regular = Math.min(s.resources.unicorns, mountable);
    const winged = Math.min(s.resources.wingedUnicorns, Math.max(0, mountable - regular));
    const saddle = hasRelic(s, "enchantedSaddle") ? 1.25 : 1;
    const fed = !hasBuilding(s, "pasture") || s.resources.unicornFodder > 0 ? 1 : 0.5;
    return (regular * average + winged * average * 2) * saddle * fed;
  }

  function manaCap(s) {
    let cap = hasBuilding(s, "tower") ? 2000 : 0;
    if (hasBuilding(s, "arcaneFocus")) cap += 2000;
    if (hasBuilding(s, "arcaneLibrary")) cap += 2000 + s.resources.tomes * 15;
    cap += upgradeLevel(s, "arcaneFocusLenses") * 1400;
    cap += upgradeLevel(s, "arcaneTomes") * 2200;
    return cap;
  }

  function hasBuilding(s, id) {
    return s.buildings[id] === true;
  }

  function hasRelic(s, id) {
    return s.relics[id] === true;
  }

  function stateHasAnyRelic(s) {
    return Object.values(s.relics).some(Boolean);
  }

  function unitCount(s, id) {
    return s.units[id] || 0;
  }

  function upgradeLevel(s, id) {
    return s.upgrades[id] || 0;
  }

  function prestigeLevel(s, id) {
    return (s.prestige.upgrades && s.prestige.upgrades[id]) || 0;
  }

  function unitName(id, count) {
    const name = (UNIT_DEFS.find((unit) => unit.id === id) || { name: id }).name;
    return count === 1 ? name : `${name}s`;
  }

  function formatCost(cost, markMissing) {
    return Object.entries(cost || {})
      .filter(([, amount]) => amount > 0)
      .map(([resource, amount]) => {
        const def = RESOURCE_DEFS[resource] || { label: resource, icon: "images/3dtransparentarrow_small.png" };
        const missing = markMissing && (state.resources[resource] || 0) < amount;
        return `<span class="cost ${missing ? "missing" : ""}"><img src="${def.icon}" alt="">${format(amount)} ${def.label}</span>`;
      })
      .join("");
  }

  function formatRatesInline(rates) {
    return Object.entries(rates)
      .filter(([resource]) => resource !== "unicornFodder" || hasBuilding(state, "pasture"))
      .map(([resource, amount]) => `${RESOURCE_DEFS[resource].label} ${formatRate(amount)}/s`)
      .join(", ");
  }

  function format(value) {
    const n = Number(value) || 0;
    const sign = n < 0 ? "-" : "";
    const abs = Math.abs(n);
    if (abs < 10) return `${sign}${abs.toFixed(abs % 1 === 0 ? 0 : 2)}`;
    if (abs < 1000) return `${sign}${abs.toFixed(abs % 1 === 0 ? 0 : 1)}`;
    const units = ["K", "M", "B", "T", "Qa", "Qi"];
    let scaled = abs;
    let index = -1;
    while (scaled >= 1000 && index < units.length - 1) {
      scaled /= 1000;
      index += 1;
    }
    return `${sign}${scaled.toFixed(scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2)}${units[index]}`;
  }

  function formatRate(value) {
    const n = Number(value) || 0;
    if (Math.abs(n) < 0.005) return "0";
    return format(n);
  }

  function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }

  function formatPercent(ratio) {
    return `${Math.max(0, Math.min(100, ratio * 100)).toFixed(1)}%`;
  }

  function addLog(message, type = "success", showToast = true) {
    state.log.unshift({ time: Date.now(), message, type });
    state.log = state.log.slice(0, 80);
    if (showToast) toast(message, type);
  }

  function toast(message, type = "success") {
    const node = document.createElement("div");
    node.className = `toast ${type}`;
    node.textContent = message;
    els.toastArea.appendChild(node);
    window.setTimeout(() => {
      node.remove();
    }, 4200);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[char]));
  }
})();
