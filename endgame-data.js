/* Forever Field Guide: level 60. Extends window.FOREVER (load after build-data.js).
   Read from Blizzard's raid overview, PvP and hotfix posts, Wowhead, Icy Veins, Warcraft Tavern and fan sites
   on 2026-12-11, two days after raids opened. `src` says where a section came from; `verify` marks anything
   that had one source or where sources disagreed. Strings are rendered as HTML. */
(function (F) {
  "use strict";
  var E = F.endgame = {};

  E.checked = "11 December 2026";

  /* ------------------------------------------------------------------ raids */
  E.raids = [
    { name: "Barrow Deeps", size: 10, bosses: 8, where: "Inside Mount Hyjal. Entrances from Hyjal, Winterspring and through the Blackmaw Hold dungeon in Azshara.",
      attune: "None.", note: "The first raid to aim for: ten players, and Blizzard cut enemy melee damage by 25% and most boss health by 10–25% on 10 December. It also feeds The Watchers reputation, which sells rings." },
    { name: "Hyjal Summit", size: 20, bosses: 13, where: "Mount Hyjal, reached through Darkwhisper Gorge in Winterspring.",
      attune: "None.", note: "Thirteen bosses on branching paths, so a group can choose its order. Nerfed alongside Barrow Deeps on 10 December." },
    { name: "Onyxia's Lair", size: 40, bosses: 1, where: "Dustwallow Marsh.",
      attune: "Drakefire Amulet, in your bags. Every player needs their own.", note: "Bring fire resistance. The attunement chain is below; start it while you are still running Blackrock dungeons." }
  ];
  E.raidRules = [
    "All three raids opened on 9 December 2026 and reset weekly.",
    "Blizzard's stated bar: a group that clears Upper Blackrock Spire, Stratholme, Scholomance and Shaper's Terrace is ready for the raids.",
    "World buffs (Rend, Onyxia, Dire Maul Tribute, Darkmoon) are removed when you enter a raid, so nobody expects them. Dire Maul Tribute buffs also end on death.",
    "Bind-on-pickup boss loot can only go to players who were there for the kill."
  ];
  E.attune = {
    Alliance: ["<em>Dragonkin Menace</em> from Helendis Riverhorn in Burning Steppes, then <em>The True Masters</em>.", "Find Marshal Windsor in Blackrock Depths and do <em>Jail Break!</em> (an escort; bring a full group).", "<em>The Great Masquerade</em> in Stormwind, then <em>The Dragon's Eye</em>.", "Kill General Drakkisath in Upper Blackrock Spire for the amulet."],
    Horde: ["<em>Warlord's Command</em> from Warlord Goretooth in Kargath: three bosses in Lower Blackrock Spire.", "Report to Thrall, then <em>For the Horde!</em>: kill Rend Blackhand in Upper Blackrock Spire.", "Find Rexxar wandering Desolace, then Myranda the Hag in Western Plaguelands.", "Collect Emberstrife's four dragon skulls, then take General Drakkisath's blood in Upper Blackrock Spire."]
  };

  /* ------------------------------------------------------------------ level 55-60 dungeons */
  E.dungeons = [
    ["Blackmaw Hold", "55–60", "Azshara", "New. Also a way into Barrow Deeps."],
    ["Shaper's Terrace", "58–60", "northern Un'Goro Crater", "New. Uses Un'Goro power crystals. One of Blizzard's four raid-ready benchmarks."],
    ["Lower Blackrock Spire", "55–60", "Blackrock Mountain", "Horde Onyxia attunement starts here."],
    ["Upper Blackrock Spire", "58–60", "Blackrock Mountain", "General Drakkisath finishes both Onyxia attunements. Rend Blackhand for Horde."],
    ["Stratholme", "58–60", "Eastern Plaguelands", "Argent Dawn reputation, which Tier 0.5 needs."],
    ["Scholomance", "58–60", "Western Plaguelands", "Argent Dawn reputation and Dungeon Set 1 pieces."],
    ["Dire Maul", "56–60", "Feralas", "Arcanum of Focus for head and legs, and the Tribute run buffs."],
    ["Blackrock Depths", "52–60", "Blackrock Mountain", "Marshal Windsor for the Alliance attunement."]
  ];

  /* ------------------------------------------------------------------ the gearing ladder at 60 */
  E.ladder = [
    ["Run every level 55+ dungeon with its quests", "Dungeon quests are one-time and give the best rewards. Each boss of level 55 or higher also drops one <strong>Tarnished Undermine Real</strong> per player.", null],
    ["Start Tier 0.5 early", "A long chain from level 58 that upgrades your Dungeon Set 1 pieces. It needs Argent Dawn at Honored and ends at Lord Valthalak. Begin as soon as you own the set bracers.", "Chain length (29 steps) comes from one fan site."],
    ["Spend Reals on hit", "Pix Xizzix in Booty Bay sells level 60 rings, cloaks, belts, trinkets, relics and flask recipes for 50–125 Reals. Buy the pieces with hit first: Cutthroat's Signet, Howler's Furs, Arcanoweave Cloak or Channeler's Ring. You can hold 250 Reals and wear one Undermine trinket.", "Real drop rules and prices are from fan sites, not Blizzard."],
    ["Craft or buy head, chest and legs", "The big crafted pieces still matter: Lionheart Helm, the Devilsaur set, Robe of the Archmage, Robe of the Void.", null],
    ["Battleground reputation", "Darkspear Islands and Arathi Basin at Exalted give item level 65 epic shoulders and gloves. The blue PvP set needs no rank at all.", "Item levels are from one fan site."],
    ["Enchants and consumables", "Do these last, on gear you will keep. See the tables below.", null]
  ];
  E.ladderSrc = "Order from raiddex's pre-raid guide, with conquestcapped agreeing on the pieces. ForeverBiS and GearQuest list the exact item for each slot in game.";

  /* ------------------------------------------------------------------ stats */
  E.stats = [
    ["Hit is one stat", "It covers melee, ranged and spells. Crit is one stat too."],
    ["Hit caps on raid bosses", "About <strong>8%</strong> for melee and ranged and <strong>17%</strong> for spells on your character sheet; dual-wield auto-attacks want about 27%. Hit talents count toward it (Mage Precision 6%, Enhancement's Maelstrom Weapon up to 9% spell hit)."],
    ["Expertise is new", "Bosses dodge 6.5% of attacks from behind. Expertise removes that. Tanks also face parry."],
    ["Weapon skill is nearly gone", "Weapon-skill racials were removed and items give very little (Edgemaster's Handguards give +1). Dwarves get 1% hit and Humans 1% crit instead."],
    ["Stamina is worth more", "Since 1 December each point gives 15 health, up from 10."]
  ];
  E.statsVerify = "The caps are from fan testing sites and had not been confirmed on raid bosses when this was written; one site suggests aiming for 9% melee hit until they are. No reputable per-spec stat priority list exists yet, so use Pawn's Forever scales and the ForeverBiS lists.";

  /* ------------------------------------------------------------------ consumables and enchants */
  E.consumables = [
    ["Flask", "One at a time, lasts 2 hours and survives death. The four raid flasks got cheaper on 11 December (20 and 6 herbs, down from 30 and 10)."],
    ["Elixirs", "One per stat, and only one +2% crit elixir counts. Stat elixirs last 1 hour since 11 December. An elixir does not stack with a class buff that gives the same stat."],
    ["Food", "One Well Fed buff. Any cooked meal while leveling; stat food at 60."],
    ["Potions", "All share a 2-minute cooldown. Since 1 December, food, drink, bandages and potions restore 25% more."],
    ["Natural flasks", "New. Hit, crit, expertise or haste plus 30 Stamina, but they only work in Mount Hyjal, Hyjal Summit and Barrow Deeps. The recipes are expected to drop in the raids."],
    ["Bombs", "Share a 1-minute cooldown. EZ-Thro and SAF-T items work for non-engineers."]
  ];
  E.enchants = [
    ["Caster weapon", "<strong>Revelation</strong> (Enchanting 140): a spell that does not crit can make the next one crit. Weaker for AoE and channels since 25 November."],
    ["Melee and tank weapon", "<strong>Crusader</strong>, as in Classic."],
    ["Head and legs", "<strong>Arcanum of Focus</strong> and its siblings from Dire Maul."],
    ["Armor kits", "Mystic Rugged Armor Kits can be applied by anyone."]
  ];

  /* ------------------------------------------------------------------ reputations */
  E.reps = [
    ["The Watchers", "Rings at every rank, item level 60–68. Mostly earned in Barrow Deeps."],
    ["Guardians of Hyjal", "Rousing Seed Pod at Revered, which lets you wear two crafted tier pieces instead of one."],
    ["Argent Dawn", "Honored for Tier 0.5. Stratholme and Scholomance."],
    ["Timbermaw Hold", "A trinket at Exalted."],
    ["Darkspear Islands and Arathi Basin", "Epic shoulders and gloves at Exalted."],
    ["Azeroth Commerce Authority / Durotar Supply and Logistics", "Profession recipes for Merchant's Favor. Craftsman's Writs are one-time quests since 8 December; the two new quests <em>You're Hired!</em> and <em>Special Deliveries</em> give 3,000 and 4,000 reputation."],
    ["Your own capital", "Honored gives 10% off riding and mounts."]
  ];
  E.repsVerify = "Reward details for The Watchers, Guardians of Hyjal and the battleground factions come from fan and boosting sites.";

  /* ------------------------------------------------------------------ gold: the 60 mount */
  E.mount = "Journeyman Riding at 60 costs <strong>1,000g</strong> for 100% speed. Wowhead says the first swift mount is free with it; another guide says it costs 200g more, so have 1,200g to be safe. Honored with your race's capital takes 10% off. Paladins and Warlocks get theirs from a class quest at 60 that includes the riding skill. Level 48+ quests have paid extra gold since 10 November, so finishing zones at 60 is real income.";

  /* ------------------------------------------------------------------ PvP */
  E.pvp = [
    "Honor is a currency you spend. Rank Points are separate and move you through ranks 1–14, with a weekly cap that rises over time and full catch-up, so starting late costs nothing.",
    "The blue PvP set needs no rank. Epic upgrades need Emboldened Seals at ranks 8–13, and the weapons need rank 14.",
    "Battlegrounds: Warsong Gulch, Arathi Basin, Alterac Valley (level 58 for its quests; it gives no Rank Points) and the new Darkspear Islands. No arenas.",
    "Weekly <em>Field of Honor</em> quests come from Wizzik Dustfizz in Gadgetzan at 60."
  ];

  /* ------------------------------------------------------------------ rankings, two days into raids */
  E.tiers = {
    note: "Both sites label these early. Wowhead calls its list a very early prediction and Icy Veins marks its own as not final. Early logs were also inflated for Rogues and pet classes by a bug fixed on 10 December. Play what you like; these will move.",
    dps: [
      ["Wowhead (9 Dec)", [["S", "Subtlety Rogue, Enhancement Shaman, Survival Hunter"], ["A", "Assassination, Feral, Combat, Retribution, Fury, Affliction, Marksmanship, Fire, Demonology, Arcane"], ["B", "Beast Mastery, Arms, Destruction, Balance, Shadow, Elemental"], ["C", "Frost Mage"]]],
      ["Icy Veins (10 Dec)", [["S", "Subtlety, Assassination, Affliction, Combat, Enhancement, Retribution"], ["A", "Beast Mastery, Fury, Balance, Shadow, Marksmanship, Demonology, Fire, Feral, Elemental"], ["B", "Arcane, Survival"], ["C", "Destruction"], ["D", "Frost Mage"]]]
    ],
    agree: "Both agree on two things only: <strong>Subtlety Rogue is on top</strong> and <strong>Frost Mage is at the bottom</strong> for raid damage. Enhancement Shaman is S on both. They split most on Survival Hunter (S against B).",
    tanks: "Feral Druid S, Protection Warrior A, Protection Paladin A. Wowhead and Icy Veins agree.",
    healers: "Restoration Druid and Holy Priest are S on both lists. Restoration Shaman is A on Wowhead and C on Icy Veins. Discipline Priest and Holy Paladin sit at B or C.",
    leveling: "For leveling speed every list puts Beast Mastery Hunter, Frost Mage and Affliction Warlock first, and Warrior last."
  };

  E.sources = [
    ["Blizzard: raids now live", "https://news.blizzard.com/en-us/article/24320506/world-of-warcraft-forever-raids-now-live"],
    ["Blizzard: raid overview and attunement", "https://news.blizzard.com/en-us/article/24303009/world-of-warcraft-forever-raid-overviewlocations-raid-sizes-and-attunement"],
    ["Blizzard: hotfixes (rolling post)", "https://news.blizzard.com/en-us/article/24315281/wow-forever-hotfixes-december-10-2026"],
    ["Blizzard: how PvP progression works", "https://news.blizzard.com/en-us/article/24303316/how-pvp-progression-in-world-of-warcraft-forever-works"],
    ["Wowhead: DPS rankings", "https://www.wowhead.com/forever/guide/classes/tier-lists/dps-pve-rankings"],
    ["Icy Veins: DPS tier list", "https://www.icy-veins.com/wow-forever/pve-tier-list-dps-specs"],
    ["Wowhead: consumables and stacking", "https://www.wowhead.com/forever/guide/consumables-elixirs-stacking-overview-guide"],
    ["Wowhead: riding and mounts", "https://www.wowhead.com/forever/guide/unlocking-riding-skill-mounts"],
    ["Warcraft Tavern: dungeons", "https://www.warcrafttavern.com/forever/guides/dungeons/"],
    ["Warcraft Tavern: leveling zones", "https://www.warcrafttavern.com/forever/guides/leveling/"],
    ["raiddex: pre-raid BiS", "https://raiddex.com/en/wow-forever/guides/pre-raid-bis"]
  ];

  /* ------------------------------------------------------------------ per class at 60
     pick = [role, spec, point split, why]. stats = what the published builds prioritise. */
  E.classes = {
    warrior: { summary: "Fury for damage, Protection to tank.", picks: [["Damage", "Fury", "17/34/0", "A tier on both lists; more single-target damage than Arms."], ["Tank", "Protection", "5/15/31", "A tier. One guide calls it the most complete raid tank."], ["Cleave, PvP", "Arms", "32/17/2", "Better on two or three targets; B or C in raids."]],
      stats: "Damage: 8% hit first (dual-wield auto-attacks keep gaining to about 27%), then crit. Tank: crit immunity, then health, then hit." },
    paladin: { summary: "Retribution for damage, Holy to heal tanks, Protection for magic and AoE tanking.", picks: [["Damage", "Retribution", "12/8/31", "A tier on both lists. The Unsealed Wrath build."], ["Healer", "Holy", "32/7/12", "Best single-target healer; weakest on raid-wide damage."], ["Tank", "Protection", "0/35/16", "Strongest on big packs and magic damage."]],
      stats: "Retribution: 8% hit and 6.5% expertise, then Strength and spell damage, then crit. Holy: healing power, then Intellect and crit, then mana regen." },
    hunter: { summary: "Marksmanship is the safe raid spec. Melee Survival can beat it but needs perfect play.", picks: [["Damage", "Marksmanship", "5/46/0", "A tier on both lists."], ["Damage", "Survival (melee, no pet)", "0/20/31", "S on Wowhead, B on Icy Veins, below the median in early logs. High ceiling, hard to play."], ["Damage", "Beast Mastery", "31/20/0", "B to A after the 8 December pet changes."]],
      stats: "8% hit (Surefooted gives 3% for Survival), then Agility, then crit. Pets take your ranged hit chance. Swiftstrike Shot and Swiftfeather Arrow can be bought since 10 November, so you no longer need Engineering for raid ammo." },
    rogue: { summary: "Subtlety is the top damage spec in the game right now.", picks: [["Damage", "Subtlety", "12/8/31", "S on every list after the 7 December buffs."], ["Damage", "Assassination (Mutilate)", "31/19/1", "S or A."], ["Damage", "Combat", "16/35/0", "A tier, simpler, and Blade Flurry cleaves."]],
      stats: "8% hit (Precision gives 3%) and 6.5% expertise, then Agility, crit and attack power. Poisons count as spells and keep missing until 17% hit." },
    priest: { summary: "Holy is one of the two best raid healers.", picks: [["Healer", "Holy", "18/33/0", "S on Wowhead and Icy Veins. The group healer."], ["Healer", "Discipline", "31/20/0", "Tank healing with absorbs; B or C."], ["Damage", "Shadow", "14/3/34", "B to A. Brings Shadow Weaving for Warlocks."]],
      stats: "Holy: healing power, then Spirit, then mana regen and Intellect. Shadow: spell hit to 17% (Shadow Focus gives 5%), then spell damage, crit, Intellect." },
    shaman: { summary: "Enhancement is S tier; Restoration heals with Chain Heal and totems.", picks: [["Damage", "Enhancement", "17/31/3", "S on Wowhead and Icy Veins, third in the first Hyjal logs."], ["Healer", "Restoration", "0/5/46", "A on Wowhead, C on Icy Veins."], ["Damage", "Elemental", "32/11/8", "B in raids, strong in dungeons."]],
      stats: "Enhancement: hit first; Maelstrom Weapon covers up to 9% of your spell hit. Restoration: healing power, then crit, Intellect and mana regen. No published stat weights for Enhancement yet." },
    mage: { summary: "Respec out of Frost. Fire or Arcane for raids.", picks: [["Damage", "Fire", "18/31/2", "A on Wowhead and Icy Veins."], ["Damage", "Arcane", "31/17/3", "A on Wowhead, B on Icy Veins. Bursty; strong in dungeons."], ["Damage", "Frost", "", "Last on every raid list. Keep it for PvP and farming."]],
      stats: "Spell hit to 17% (Precision 3/3 gives 6%, so 11% from gear), then spell damage, crit, Intellect." },
    warlock: { summary: "Affliction, built around Wrack.", picks: [["Damage", "Affliction", "35/11/5", "S on Icy Veins, A on Wowhead."], ["Damage", "Demonology", "2/31/18", "A or B: the demon dies to raid damage."], ["Damage", "Destruction", "14/4/33", "B or C."]],
      stats: "Spell hit to 17% (Suppression 5/5 gives 5%, so 12% from gear), then shadow and spell damage, crit, Intellect." },
    druid: { summary: "Bear is the best tank and Restoration one of the two best healers.", picks: [["Tank, damage", "Feral", "9/37/5", "S tier tank on both lists; cat is A. One build does both."], ["Healer", "Restoration", "13/0/38", "S on both lists. The Wild Growth build."], ["Damage", "Balance", "", "Reworked 25 November; B to A. No settled raid build was published when this was written."]],
      stats: "Feral: hit, then expertise, then crit and attack power. Restoration: healing power, then mana pool, then regen. No published numbers yet." }
  };
  E.classNote = "Point splits come from wowforeverplaybook, Warcraft Tavern and wowsims presets from late November and early December. Treat them as starting points: Blizzard has tuned classes every Tuesday.";

  /* ------------------------------------------------------------------ rules the Coach and the addon share */
  F.coach = {
    cap: 60, firstTalentLevel: 10, profLevel: 5, profMax: 300, questCap: 25,
    /* [skill cap you train into, rank name, character level needed for a crafting profession] */
    profRanks: [[150, "Journeyman", 10], [225, "Expert", 20], [300, "Artisan", 35]],
    profBehind: 2.5,
    oldGearGap: 12, greyGap: 8,
    /* [WoWState slot name, level by which it should be filled, label] */
    slots: [["Chest", 5, "chest"], ["Legs", 5, "legs"], ["Feet", 5, "feet"], ["MainHand", 1, "weapon"], ["Hands", 10, "gloves"], ["Waist", 10, "belt"], ["Wrist", 12, "bracers"], ["Back", 12, "cloak"],
      ["Shoulder", 22, "shoulders"], ["Finger1", 24, "ring"], ["Finger2", 30, "second ring"], ["Head", 28, "helm"], ["Neck", 30, "necklace"], ["Trinket1", 40, "trinket"], ["Trinket2", 55, "second trinket"]],
    emptyHint: "Right-click the slot with GearQuest, or check <code>/bis</code>, for the nearest quest or dungeon piece.",
    gearHint: "GearQuest (right-click the slot) and <code>/bis</code> list upgrades at your level and where they drop.",
    bagHint: "Tailors make bags, and the auction house has them cheap.",
    secondary: {
      "Cooking": "Most cooked food gives +5% XP from kills for 15 minutes.",
      "First Aid": "It is free, and in Forever it makes the healing potions as well as bandages.",
      "Fishing": "It feeds Cooking, and its Fish Bowl camp object gives the group 8% to all stats."
    },
    /* class spells that come from a quest, not the trainer: [level, exact spell name]. The matching class step explains where. */
    learn: {
      druid: [[10, "Bear Form"], [16, "Aquatic Form"], [20, "Cat Form"]],
      warrior: [[10, "Defensive Stance"], [30, "Berserker Stance"]],
      paladin: [[12, "Redemption"]]
    },
    /* long buffs each class should keep up while questing (only checked when the spell is known) */
    buffs: { druid: ["Mark of the Wild", "Thorns"], priest: ["Power Word: Fortitude", "Inner Fire"], mage: ["Arcane Intellect"] },
    /* spells nobody needs a button for */
    barSkip: ["Attack", "Shoot", "Auto Shot"],
    mounts: [
      { level: 40, cost: 100, name: "Riding", hint: "Paladins and Warlocks get theirs free from a class quest. Honored with your own capital takes 10% off." },
      { level: 60, cost: 1000, name: "Fast riding", hint: "Quests from level 48 up pay extra gold. Paladin and Warlock class mounts include the skill." }
    ]
  };
})(window.FOREVER);
