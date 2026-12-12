/* Forever Field Guide: professions, profession pairs per class, and race tiers per class.
   Extends window.FOREVER (load after guide-data.js).
   Professions checked against Wowhead /forever guides, Icy Veins and Warcraft Tavern on 2026-11-08
   (patch 1.60.1, including the 6 Nov hotfixes). Race tiers are our read of the Forever racials. */
(function (F) {
  "use strict";

  /* ------------------------------------------------------------------ professions */
  F.professions = {
    herbalism: { name: "Herbalism", type: "gather", icon: "🌿",
      makes: "Herbs for Alchemy and now First Aid, which makes healing potions in Forever.",
      why: "Wowhead calls it a great way to make gold while leveling: more professions use herbs now. Pairs with Alchemy.",
      forever: ["Earthroot unlocks at skill 15; starting zones have weak nodes like Wilted Peacebloom.", "Legacy perk Bountiful Harvest adds extra Scarce materials."],
      camp: ["Incense Candle", "Greenhouse", "Seed Hybridizer", "Intellect (like Arcane Intellect)"],
      route: [["1–70", "any starting zone"], ["70–115", "Darkshore, Loch Modan, Silverpine"], ["115–170", "Hillsbrad, Wetlands, Stonetalon"], ["170–205", "Stranglethorn, Arathi"]] },
    mining: { name: "Mining", type: "gather", icon: "⛏️",
      makes: "Ore and bars for Blacksmithing and Engineering.",
      why: "Wowhead calls it an excellent source of gold with no upfront cost. Smelting carries you to 185 without hunting veins.",
      forever: ["No Stamina perk: Forever has no passive profession bonuses.", "Bountiful Harvest Legacy perk applies."],
      camp: ["Lodestone", "Rock Garden (spawns an ore node)", "Molten Foundry", "Melee attack power (like Blessing of Might; no use to Hunters)"],
      route: [["1–65", "smelt Copper (130 ore). Save about 60 bars for Bronze"], ["65–75", "smelt Tin (60 ore)"], ["75–100", "Bronze from the saved bars"], ["100–125", "smelt Silver (70)"], ["125–140", "smelt Iron (35)"], ["140–155", "no smelt: mine veins"], ["155–185", "smelt Gold (60)"]] },
    skinning: { name: "Skinning", type: "gather", icon: "🔪",
      makes: "Leather and hides for Leatherworking.",
      why: "You skin what you already killed, so it costs no time. The natural partner for Leatherworking, or for any melee class that kills beasts all day.",
      forever: ["Bountiful Harvest Legacy perk applies."],
      camp: ["Camp Chair", "Field Guide", "Trapper's Workbench", "Crit (like Leader of the Pack)"] },
    alchemy: { name: "Alchemy", type: "craft", icon: "⚗️",
      makes: "Elixirs, flasks and mana potions. Ordinary healing potions moved to First Aid; Alchemy makes Discolored healing potions instead (a bigger heal, most of it taken back as a poison).",
      why: "The raid profession. On 11 December stat elixirs went from 30 minutes to 1 hour and flasks, elixirs and potions got about a third cheaper to make, so raiding with it costs less (and selling them earns less).",
      forever: ["Artisan Alchemy trainer in the new Emerald Sanctuary; Alchemy trainers in Dalaran (Alterac)."],
      camp: ["Mana Well", "Fermenter", "Alchemy Laboratory", "Mana regen (like Blessing of Wisdom)"] },
    blacksmithing: { name: "Blacksmithing", type: "craft", icon: "🔨",
      makes: "Plate and mail armor, weapons, sharpening stones.",
      why: "Bind-on-pickup leveling pieces like Sentinel's Sabatons, and new Forever weapons such as Bleakwood Hew, Blood Talon and Darkspear.",
      forever: ["Armorsmith or Weaponsmith, then Master Axesmith, Hammersmith or Swordsmith.", "Arcanite Blacksmith Hammer: a throwing weapon with a stun proc that also counts as your hammer."],
      camp: ["Sharpening Wheel", "Anvil (Deadmines)", "Master Forge", "Strength or attack power"] },
    enchanting: { name: "Enchanting", type: "craft", icon: "✨",
      makes: "Enchants, wands, and now spell power on necklaces.",
      why: "Disenchant the greens you don't wear, so it needs no gatherer. The Brilliant Wand is a leveling upgrade for casters.",
      forever: ["Reportedly crafts staves and off-hands too."],
      camp: ["Enchanted Lute", "Arcane Salvager (better disenchants)", "Arcane Forge", "All stats (like Mark of the Wild)"] },
    engineering: { name: "Engineering", type: "craft", icon: "⚙️",
      makes: "Guns, scopes, ammo, bombs and gadgets.",
      why: "The PvP and utility pick, and the only crafter that makes guns. Many new Forever items work for non-engineers, so it sells too.",
      forever: ["New bind-on-pickup Emergency Field Cloak trinket: brief invisibility.", "New belts at 175 and goggles at 200 in every armor type. Both need the Anarchist's Workbench and Merchant's Favor recipes.", "Gnomish (Tinkmaster Overspark, Ironforge) or Goblin (Nixx Sprocketspring, Tanaris) by quest. Goblin recipes also sold in Riverglades."],
      camp: ["Reagent Bot", "Repair Bot", "Anarchist's Workbench", "Vendor and repairs at camp, no buff"] },
    leatherworking: { name: "Leatherworking", type: "craft", icon: "🧵",
      makes: "Leather and mail armor, armor kits, quivers.",
      why: "Its camp tent adds rested XP, which is the best leveling camp object. Wisdom's Leather Boots are a bind-on-pickup piece.",
      forever: ["Dragonscale, Elemental or Tribal specialization.", "Tanning Rack (tier 2) now needs skill 125 after the 6 Nov hotfix."],
      camp: ["Camp Tent", "Tanning Rack", "Sewing Machine", "Rested XP, up to 5% of a level"] },
    tailoring: { name: "Tailoring", type: "craft", icon: "🪡",
      makes: "Cloth armor and bags, including the new reagent bags.",
      why: "Cloth drops while you level, so it needs no gatherer. Bind-on-pickup Novice Arcanist's Sash (spell power) and Novice Ardent's Sash (healing) at level 10.",
      forever: ["Linen Reagent Bag (6 slots) and Mageweave Reagent Bag (12) for the new reagent bag slot. The Mageweave and Runecloth patterns cost 60 Merchant's Favor at Friendly.", "Bags grew on 11 November: Woolen Bags 10 slots, silk packs 12, Red Mageweave Bag 14."],
      camp: ["Faction Banner", "Spinning Wheel", "Loom", "Spirit (like Divine Spirit)"] },
    cooking: { name: "Cooking", type: "secondary", icon: "🍖",
      makes: "Food. Most cooked meals give Well Fed: +5% XP from kills for 15 minutes (look for the XP line on the tooltip). It is lost on death.",
      why: "Free slot and a straight XP boost. Food also sells well because the buff is short.",
      forever: ["Expert (150–225) is a cookbook: Shandrina in Ashenvale (Alliance), Wulan in Shadowprey Village (Horde).", "Artisan is the quest Clamlette Surprise from Dirge Quikcleave in Gadgetzan.", "Your campfire holds 3, 5 or 10 camp objects at Cooking 1, 90 and 220. The Journeyman Campfire dropped from 140 to 90 on 10 November."],
      camp: ["Basic Campfire", "Journeyman Campfire (Wailing Caverns) / Cookie's Feast (Deadmines)", "Expert Campfire / Iron Oven", "Hosts the camp"],
      route: [["1–50", "Brilliant Smallfish (52 fish)"], ["50–100", "Longjaw Mud Snapper (55)"], ["100–150", "Bristle Whisker Catfish (55)"], ["175+", "Mithril Head Trout (55)"]] },
    firstaid: { name: "First Aid", type: "secondary", icon: "🩹",
      makes: "Bandages, and now healing potions: Minor (Peacebloom), Lesser (Briarthorn) and Healing (Bruiseweed).",
      why: "Free slot. Potions and bandages mean less sitting to eat.",
      forever: ["New Curatives: Simple Poultice cures diseases, Woolen Tourniquet stops bleeds (out of combat).", "Legacy perk Field Medicine shortens Recently Bandaged."],
      camp: ["First Aid Kit", "Toxin Study", "Plague Doctor's Laboratory", "Stamina (like Power Word: Fortitude)"] },
    fishing: { name: "Fishing", type: "secondary", icon: "🎣",
      makes: "Fish for Cooking.",
      why: "Feeds Cooking. Its first camp object, the Fish Bowl at skill 20, gives 8% to all stats, the strongest camp buff. It does not stack with Blessing of Kings.",
      forever: [],
      camp: ["Fish Bowl", "Fishing Rack", "Fishing Hut", "8% all stats (like Blessing of Kings)"] }
  };

  /* ------------------------------------------------------------------ profession pairs per class
     level: the pair to level with. end: [label, [p1, p2], why] at 60. */
  var P = {
    warrior: { level: ["blacksmithing", "mining"], levelWhy: "Make your own plate and weapons; Mining feeds it.",
      end: [["Any spec", ["engineering", "mining"], "Bombs, gadgets and the new goggles and belts. Best for PvP and raids."]] },
    paladin: { level: ["blacksmithing", "mining"], levelWhy: "Plate and two-handers you make yourself.",
      end: [["Protection, Retribution", ["engineering", "mining"], "Gadgets and new Engineering armor."], ["Holy", ["alchemy", "herbalism"], "Mana potions and flasks for raid healing."]] },
    hunter: { level: ["leatherworking", "skinning"], levelWhy: "You kill beasts all day: skin them and make your own mail and leather.",
      end: [["Any spec", ["engineering", "mining"], "Engineers make guns and scopes. Raid ammo (Swiftstrike Shot, Swiftfeather Arrow) can be bought since 10 November, so this is a choice, not a need."], ["Raids only", ["alchemy", "herbalism"], "Your own flasks and elixirs."]] },
    rogue: { level: ["leatherworking", "skinning"], levelWhy: "Leather armor from the beasts you kill.",
      end: [["PvP and general", ["engineering", "mining"], "Bombs, the invisibility cloak trinket and new goggles."], ["Raids only", ["alchemy", "herbalism"], "Raid consumables."]] },
    priest: { level: ["tailoring", "enchanting"], levelWhy: "Bind-on-pickup sashes and the Brilliant Wand. Cloth drops while you level, so no gatherer needed.",
      end: [["Healing", ["tailoring", "enchanting"], "Keep both for raid healing."], ["Shadow PvP", ["tailoring", "engineering"], "Swap Enchanting for Engineering's gadgets."]] },
    shaman: { level: ["leatherworking", "skinning"], levelWhy: "Mail and leather from what you kill.",
      end: [["Restoration, Elemental", ["alchemy", "herbalism"], "Mana potions and flasks."], ["Enhancement", ["engineering", "mining"], "Gadgets and new Engineering armor."]] },
    mage: { level: ["tailoring", "enchanting"], levelWhy: "Novice Arcanist's Sash and the Brilliant Wand; Icy Veins recommends this pair.",
      end: [["Raids", ["tailoring", "enchanting"], "Spell power crafts."], ["PvP", ["tailoring", "engineering"], "Gadgets for PvP."]] },
    warlock: { level: ["tailoring", "enchanting"], levelWhy: "Spell power sash and wand early, no gatherer needed.",
      end: [["Raids", ["tailoring", "enchanting"], "Spell power crafts."], ["Consumables", ["alchemy", "herbalism"], "Make your own raid potions."]] },
    druid: { level: ["leatherworking", "skinning"], levelWhy: "Leather from what you kill, and the Camp Tent's rested XP.",
      end: [["Any spec", ["alchemy", "herbalism"], "Flasks and elixirs for every role you play."]] }
  };
  Object.keys(P).forEach(function (c) { F.classes[c].profs = P[c]; });

  /* racial nudges that change the pick for a specific race */
  F.raceProf = {
    gnome: ["engineering", "Engineering Specialization: engineering devices fail and backfire 20% less often."],
    tauren: ["herbalism", "Cultivation grows a copy of an herb every 15 minutes, and anyone can pick the copy."]
  };
  F.goldPair = ["mining", "herbalism", "Want gold first? Two gatherers is still the safe choice. Auction-house scans from late November put Herbalism first among gatherers and Alchemy first among crafters."];
  F.profEndNote = "The level 60 pairs are the pre-launch consensus. The one post-launch guide we found says Herbalism + Alchemy is the raid pair for most classes, Engineering is for PvP, and Tailoring is only needed for the bind-on-pickup robes (Mage, Warlock, Holy Priest).";

  /* ------------------------------------------------------------------ race tiers per class: 3 top, 2 strong, 1 fine */
  var T = {
    warrior: { orc: [3, "Blood Fury: +10% attack power for 15 s, plus shorter stuns."], human: [3, "Ruthless: +1% crit, always on. Will to Survive breaks stuns."],
      dwarf: [2, "+1% hit, +5% damage to beasts while leveling, Stoneform for bleeds."], troll: [2, "Berserking burst and regen that keeps going in combat."],
      undead: [2, "Touch of the Grave heals you; Cannibalize cuts eating."], tauren: [2, "+5% health and War Stomp for tanking; Plainsrunning for travel."],
      skyA: [2, "+2% haste always on, and a glide."], skyH: [2, "+2% haste and Skysight run speed."],
      nightelf: [2, "Elune's Light: +10% crit for 15 s every 3 minutes, plus 1% dodge. Icy Veins rates Night Elf top tier for PvE."], gnome: [1, "Eureka! burst and Escape Artist, little else for melee."] },
    paladin: { human: [3, "Ruthless crit for Ret, +10% Spirit for Holy."], dwarf: [3, "+1% hit, Stoneform, +5% to beasts while leveling."],
      undead: [3, "Horde's only Paladin. Cannibalize restores health and mana."] },
    hunter: { orc: [3, "Command: +5% pet damage. Blood Fury."], dwarf: [3, "+1% hit and +5% damage to beasts."], troll: [3, "+5% to beasts and Berserking attack speed."],
      nightelf: [3, "Your pet gets the Elune's Light crit too. One guide calls it the best Alliance Hunter. Shadowmeld only pauses threat."], human: [2, "Flat +1% crit."], tauren: [2, "Plainsrunning, extra health, War Stomp to escape."],
      skyA: [2, "+2% haste speeds up auto shot."], skyH: [2, "+2% haste and Skysight."] },
    rogue: { human: [3, "Flat +1% crit."], nightelf: [3, "Shadowmeld is a second stealth; Elune's Light burst."], orc: [3, "Blood Fury, and stuns don't last as long."],
      undead: [3, "Will of the Forsaken for PvP, Touch of the Grave."], gnome: [2, "Escape Artist; Eureka! cuts energy costs."], dwarf: [2, "+1% hit and Stoneform."],
      troll: [2, "Berserking."], skyA: [2, "+2% haste."], skyH: [2, "+2% haste and Skysight."] },
    priest: { undead: [3, "Dark Sacrifice turns health into mana and Cannibalize restores both: the Horde healer pick."], troll: [3, "Berserking cast speed, plus Shadowguard and Hex of Weakness."], human: [3, "+10% Spirit for regen and Spirit Tap, plus Feedback and Divine Grace."],
      gnome: [2, "+5% mana and Eureka!, plus Confounding Flash and Contingency Plan."], dwarf: [2, "Desperate Prayer and Chastise, Stoneform and +1% hit."], nightelf: [2, "Starshards and Elune's Grace, plus the Elune's Light crit burst."] },
    shaman: { orc: [3, "Blood Fury now adds spell power too, good for every spec."], troll: [3, "Berserking for casting and melee."], tauren: [2, "War Stomp, +5% health, Plainsrunning."],
      dwarf: [2, "Alliance's only Shaman. +1% hit and Stoneform."], skyH: [2, "+2% haste."] },
    mage: { gnome: [3, "Eureka! and +5% mana."], troll: [3, "Berserking cast speed."], orc: [3, "Blood Fury now adds spell power."],
      undead: [2, "Cannibalize restores mana; Will of the Forsaken in PvP."], human: [2, "Flat +1% crit."], skyA: [2, "+2% haste and Read Leyline regen."] },
    warlock: { orc: [3, "Command (+5% pet damage) and Blood Fury."], undead: [3, "Cannibalize restores mana; Will of the Forsaken."], gnome: [2, "Eureka! and +5% mana."],
      troll: [2, "Berserking."], human: [3, "Two guides name it the best Alliance Warlock: crit, 10% Spirit behind Life Tap, and a stun break."] },
    druid: { tauren: [3, "Plainsrunning, +5% health for bears, War Stomp."], nightelf: [2, "Shadowmeld stacks with Prowl."],
      skyA: [2, "Fastest Bear Form quest, +2% haste, Read Leyline regen."], skyH: [2, "Same island Bear Form quest, +2% haste, Skysight."] }
  };
  Object.keys(T).forEach(function (c) { F.classes[c].tiers = T[c]; });
  F.TIER = { 3: "Top pick", 2: "Strong", 1: "Fine" };

  /* fix: Forever's Gnome racial no longer gives +15 Engineering */
  F.races.gnome.racials[3] = ["Engineering Specialization", "engineering devices fail and backfire 20% less often."];

  /* profession steps for the leveling guide; {p1} {p2} are filled per class */
  F.profSteps = [
    [5, "Train your crafting profession", "Crafting opens at level 5. For a {class}, level with <strong>{p1} + {p2}</strong>: {why} {race}", ["auctionator"]],
    [5, "Cooking and First Aid", "Both are free, so take them now. Most cooked meals give <strong>+5% XP from kills</strong> for 15 minutes, and First Aid now makes the healing potions. At skill 20 the starting-zone quest <em>Camping 101</em> teaches your first camp object.", []],
    [10, "Journeyman professions", "Journeyman crafting (to 150) unlocks at 10, and so does Expert gathering. Train both at a city trainer. Bind-on-pickup leveling crafts start here, like the Novice Arcanist's Sash and Wisdom's Leather Boots.", ["auctionator"]],
    [20, "Expert professions", "Expert crafting (to 225) opens at 20 from a city trainer; Expert Cooking is a cookbook (Shandrina in Ashenvale for Alliance, Wulan in Shadowprey Village for Horde). Keep {p1} and {p2} near five times your level so your crafts and nodes match where you quest. Turn Waylaid Crates in for Merchant's Favor: many leveling recipes and the reagent bags come from it.", ["auctionator", "gather"]],
    [35, "Artisan professions", "Artisan crafting (to 300) opens at 35; Artisan gathering opened at 25. Artisan Cooking is the quest <em>Clamlette Surprise</em> in Gadgetzan. Tier 2 and 3 camp objects come from blueprints that dungeon bosses drop.", ["auctionator"]],
    [58, "Professions for level 60", "Decide whether to keep your leveling pair. Alchemy is the raid profession, Engineering the PvP one, and crafted epics come from Blacksmithing, Leatherworking and Tailoring. The <a href=\"endgame.html\">Level 60 page</a> lists the pair for a {class}.", []]
  ];

  /* every step of one race + class guide, in reading order. Step ids are positional and saved in
     visitors' browsers: only ever append to the arrays they index. */
  F.steps = function (race, cls) {
    var R = F.races[race], C = F.classes[cls], route = F.routes[R.start];
    var steps = [];
    route.steps.forEach(function (s, i) {
      steps.push({ id: "r" + i, from: s[0], to: s[1], title: s[2], html: s[3], use: s[4] || [], opts: s[5] || {}, kind: (s[5] && s[5].kind) || "route", order: 0 });
    });
    var combo = F.combos[race + "-" + cls] || [];
    var comboLevels = {};
    combo.forEach(function (m, i) {
      comboLevels[m[5] || m[0]] = true;
      steps.push({ id: "x" + i, from: m[0], to: m[0], title: m[1], html: m[2], use: m[3] || [], opts: { verify: m[4] }, kind: "class", order: 1 });
    });
    C.milestones.forEach(function (m, i) {
      if (comboLevels[m[0]]) return; // a race-specific version replaces the generic one
      steps.push({ id: "c" + i, from: m[0], to: m[0], title: m[1], html: m[2], use: m[3] || [], opts: {}, kind: "class", order: 1 });
    });
    F.common.forEach(function (m, i) {
      steps.push({ id: "g" + i, from: m[0], to: m[0], title: m[1], html: m[2], use: m[3] || [], opts: m[4] || {}, kind: "gear", order: 2 });
    });
    var P = C.profs, nudge = F.raceProf[race];
    F.profSteps.forEach(function (m, i) {
      var html = m[2].replace("{class}", C.name)
        .replace("{p1}", F.professions[P.level[0]].name).replace("{p2}", F.professions[P.level[1]].name)
        .replace("{why}", P.levelWhy)
        .replace("{race}", nudge ? "As a " + R.name + ", " + F.professions[nudge[0]].name + " is worth a look: " + nudge[1] : "");
      steps.push({ id: "p" + i, from: m[0], to: m[0], title: m[1], html: html, use: m[3] || [], opts: {}, kind: "prof", order: 1.5 });
    });
    steps.sort(function (a, b) {
      if (a.kind === "setup") return -1; if (b.kind === "setup") return 1;
      return a.from - b.from || a.order - b.order;
    });
    return steps;
  };
})(window.FOREVER);
