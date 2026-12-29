/* Forever Field Guide: classes from 20 to 60. Extends window.FOREVER (load after leveling60-data.js).

   Sources, read 2026-12-11:
   - Talent orders: wowcamp.fun class pages (per level, 25-26 Nov) for every class except Warrior and Shaman.
     Warrior Protection is ForeverWisp's order, which matches Icy Veins' published points to 25. Shaman is
     bytetavern's band list. Each order is one source's whole build: do not splice two together, the row gates break.
   - Trained spells by level: senseos.gg's client table (28 Nov). Class quests: conquestcapped and senseos.
   - Level 60 builds: wowforeverplaybook (7 Dec), Warcraft Tavern, wowsims presets. Tiers: Wowhead (9 Dec),
     Icy Veins (10 Dec), conquestcapped's first-logs list (10 Dec).
   Talent levels assume the first point at 10. The Legacy perk Talented moves every one of them up to 5 levels earlier. */
(function (F) {
  "use strict";
  var C = F.classes;

  /* talent rows replace the old 10-25 rows (rows are not saved anywhere, so replacing is safe).
     core = [talent, ranks, level by which the leveling order has it]: the Coach compares your talents with it.
     rotation = leveling priority. more = milestones 20-60, appended. */
  function set(k, o) {
    var c = C[k];
    c.talents = { exact: o.exact !== false, rows: o.rows, src: o.src, alt: o.alt };
    c.core = o.core;
    c.rotation = o.rotation;
    if (o.level) { c.level = o.level; }
    if (o.levelWhy) c.levelWhy = o.levelWhy;
    o.more.forEach(function (m) { c.milestones.push(m); });
  }

  set("warrior", {
    src: "Icy Veins to 25, then ForeverWisp's Protection order (4/16/31)",
    levelWhy: "Icy Veins calls Protection the fastest Warrior leveling spec and recommends it: slow until Revenge at 14, then you take hits and keep going. Other guides (wowcamp, allthings.how) level as Arms with a two-hander, and Warcraft Tavern says all three work. Warrior is the slowest class to level either way, so bring a friend when you can.",
    rows: [["10–14", "Shield Specialization 5/5"], ["15–17", "Improved Revenge 3/3"], ["18–19", "Improved Thunder Clap 2/3"], ["20–21", "Master of Defense 2/2"], ["22", "Improved Thunder Clap 3/3"], ["23", "Last Stand"], ["24", "Defiance 1/3"], ["25", "Vanguard (the 16-point talent: Charge in Defensive Stance)"],
      ["26–28", "Improved Sunder Armor 3/3"], ["29", "Defiance 2/3"], ["30–32", "Focused Rage 3/3"], ["33", "Concussion Blow"], ["34", "Defiance 3/3"], ["35–39", "Bastion 5/5"], ["40", "Shield Slam"],
      ["41–43", "Arms: Improved Rend 3/3"], ["44–48", "Fury: Cruelty 5/5"], ["49–53", "Unbridled Wrath 5/5"], ["54–58", "Enrage 5/5"], ["59–60", "Reckless Swings, Deflection 1/5"]],
    alt: "Arms instead (wowcamp, 35/16/0): Improved Rend 3, Deflection 2, Improved Charge 2, Improved Tactical Mastery 3 by 19; Anger Management at 20; Improved Overpower, Deep Wounds, Two-Handed Weapon Specialization through 28; Sweeping Strikes at 30; Mortal Strike at 40; then Cruelty, Lingering Rage and Enrage.",
    core: [["Shield Specialization", 5, 16], ["Improved Revenge", 3, 19], ["Vanguard", 1, 27], ["Shield Slam", 1, 42]],
    rotation: ["Charge in (Vanguard lets you do it in Defensive Stance from 25).", "Revenge whenever it lights up; Shield Slam on cooldown from 40.", "Keep Battle Shout up. Rend only on long fights.", "Victory Rush after every kill: it heals 10% and is free.", "Heroic Strike only with rage to spare."],
    more: [
      [24, "Execute", "Finish anything under 20% health. Victory Rush (new, level 20) heals 10% after each kill, so chain pulls.", []],
      [30, "Berserker Stance and the Whirlwind weapon", "<em>The Islander</em> and <em>The Affray</em> on Fray Island (off Ratchet) teach Berserker Stance, and open the Whirlwind weapon chain: the Bath'rah quests in Alterac, ending with Cyclonian, which needs a group. Berserker Rage and Intercept also come at 30.", ["questie"]],
      [36, "Whirlwind", "Your first real AoE button. Pummel follows at 38.", []],
      [40, "Plate armor and Shield Slam", "Plate at 40. Check every slot with Pawn: plate with worse stats is not an upgrade.", ["pawn", "gearquest"]],
      [50, "Recklessness and a class quest", "Recklessness at 50, and a level 50–52 class quest (Voodoo Feathers) for a choice of rewards.", ["questie"]]
    ] });

  set("paladin", {
    src: "wowcamp, Retribution 12/8/31",
    rows: [["10–14", "Benediction 5/5"], ["15–16", "Improved Judgement 2/2"], ["17–19", "Conviction 3/3"], ["20–22", "Sanctified Judgement 3/3"], ["23", "Seal of Command"], ["24–25", "Pursuit of Justice 2/2"], ["26", "Sacred Arbiter (the 16-point talent)"],
      ["27–29", "Two-Handed Weapon Specialization 3/3"], ["30–32", "Vengeance 3/3"], ["33", "Repentance"], ["34", "Unyielding Faith 1/2"], ["35–39", "Champion of the Light 5/5"], ["40", "Unsealed Wrath"],
      ["41–45", "Protection: Divine Strength 5/5"], ["46–50", "Holy: Improved Seals 5/5"], ["51–52", "Holy Conduit 2/2"], ["53–57", "Divine Intellect 5/5"], ["58–60", "Precision 3/3"]],
    core: [["Benediction", 5, 16], ["Seal of Command", 1, 25], ["Sacred Arbiter", 1, 28], ["Unsealed Wrath", 1, 42]],
    rotation: ["Keep a Seal up at all times. Judgement no longer uses it up.", "Judgement on cooldown (it is a ranged attack since 11 November).", "Holy Strike on cooldown.", "Hammer of Wrath under 20% health, from level 44.", "Don't hard-cast heals in melee; bubble or stun first."],
    more: [
      [30, "Seal of Light and Divine Intervention", "Seal of Light heals you as you swing, which removes most of your downtime.", []],
      [34, "Divine Shield", "The full bubble. Seal of Wisdom follows at 38.", []],
      [40, "Free mount, plate and Hammer of the Righteous", "<em>The Tome of Nobility</em> gives your Warhorse in one step, riding skill included, so keep your 100g. Plate armor and the new Hammer of the Righteous also come at 40.", ["questie", "pawn"]],
      [44, "Hammer of Wrath", "Your execute. Blessing of Sacrifice at 46, Holy Wrath at 50.", []],
      [52, "Mightstone class quest", "A level 52 class quest for a choice of rewards.", ["questie"]],
      [60, "Charger", "The Charger chain costs about 350g in materials and teaches Journeyman Riding since 25 November, so it replaces the 1,000g purchase.", ["questie"]]
    ] });

  set("hunter", {
    src: "wowcamp, Beast Mastery 33/18/0",
    levelWhy: "Still the pick in every leveling guide: the pet tanks, you shoot, and you rarely die. It is less lopsided than at launch. The 4 December hotfix cut Arcane Shot by about 30% and Summon Hawk by about 25%, pets hit 20% softer since 8 December (but have 25% more health and Mend Pet heals 25% more), and outdoor enemies hit 20% harder. Pull one or two at a time and heal your pet mid-fight.",
    rows: [["10–14", "Deadly Aspects 5/5"], ["15–16", "Focused Fire 2/2"], ["17–19", "Endurance Training 3/5"], ["20–24", "Unleashed Fury 5/5"], ["25", "Summon Hawk (the 16-point talent)"],
      ["26–28", "Ferocity 3/5"], ["29–30", "Pathfinding 2/2"], ["31–32", "Bestial Discipline 2/2"], ["33", "Bestial Swiftness"], ["34–35", "Ferocity 5/5"], ["36–40", "Frenzy 5/5"], ["41", "Intimidation"], ["42", "Bestial Wrath"],
      ["43–47", "Marksmanship: Lethal Attacks 5/5"], ["48–52", "Careful Aim 5/5"], ["53–57", "Efficiency 5/5"], ["58–60", "Mortal Shots 3/5"]],
    alt: "ForeverWisp's order (39/12/0) skips Pathfinding early to reach Intimidation at 30 and Bestial Wrath at 40.",
    core: [["Deadly Aspects", 5, 16], ["Unleashed Fury", 5, 26], ["Summon Hawk", 1, 27], ["Bestial Wrath", 1, 44]],
    rotation: ["Hunter's Mark, send the pet, and wait two seconds so it has aggro.", "Serpent Sting on anything that will live a while.", "Summon Hawk or Arcane Shot (they share a cooldown).", "Auto Shot from outside the 8-yard dead zone.", "Mend Pet during the fight, not after."],
    more: [
      [26, "Rapid Fire", "Your first damage cooldown. Scorpid Sting came at 22, Frost Trap comes at 28.", []],
      [30, "Feign Death", "Drops all threat and lets you escape a bad pull. Aspect of the Beast also at 30, Flare at 32.", []],
      [34, "Explosive Trap", "Traps work in combat on a shared 30-second cooldown, so this is a real AoE button. Viper Sting at 36.", []],
      [40, "Mail armor, Volley and Aspect of the Pack", "Mail at 40. Volley has had a 30-second cooldown since 4 December, so it is no longer a grinding tool.", ["pawn", "gearquest"]],
      [46, "Aspect of the Wild", "Raid-wide nature resistance. Tranquilizing Shot comes at 60.", []]
    ] });

  set("rogue", {
    src: "wowcamp, Combat swords 14/37/0",
    rows: [["10–11", "Efficient Strikes 2/2"], ["12–14", "Coup de Grace 3/3"], ["15–16", "Precision 2/3"], ["17–19", "Deflection 3/3"], ["20", "Riposte"], ["21", "Precision 3/3"], ["22–23", "Endurance 2/2"], ["24", "Improved Sprint 1/2"], ["25", "Flawless Execution (the 16-point talent)"],
      ["26–28", "Aggression 3/3"], ["29", "Composure 1/2"], ["30", "Blade Flurry"], ["31–32", "Dual Wield Specialization 2/2"], ["33–37", "Hack and Slash 5/5"], ["38–39", "Flash of Steel 2/5"], ["40", "Adrenaline Rush"],
      ["41–43", "Flash of Steel 5/5"], ["44", "Composure 2/2"], ["45–46", "Weapon Expertise 2/2"], ["47–51", "Assassination: Malice 5/5"], ["52–54", "Improved Slice and Dice 3/3"], ["55–59", "Ruthlessness 3/3, Lethality 2/2"], ["60", "Remorseless Attacks 1/2"]],
    core: [["Efficient Strikes", 2, 13], ["Riposte", 1, 22], ["Blade Flurry", 1, 32], ["Adrenaline Rush", 1, 42]],
    rotation: ["Sinister Strike to build combo points.", "Slice and Dice first, then Eviscerate.", "Riposte whenever you parry.", "Shank on cooldown from level 24.", "Blade Flurry and Adrenaline Rush when two or more are on you."],
    more: [
      [20, "Poisons", "The poison quest: Alliance <em>Mathias and the Defias</em> then Klaven's Tower in Westfall (have Lockpicking at 70 for the chest); Horde <em>The Shattered Salute</em> from Shenthul, then Taskmaster Fizzule in the Barrens. Poisons now stack with sharpening stones. They are bind on pickup for now (25 November), so make your own.", ["questie"]],
      [22, "Vanish", "Your reset button. Distract also at 22.", []],
      [24, "Shank", "New in Forever. Use it on cooldown. A Ravenholdt letter quest also appears at 24.", ["questie"]],
      [30, "Kidney Shot and Deadly Poison", "Kidney Shot at 30, Deadly Poison at poison skill 130. Blind at 34.", []],
      [40, "Adrenaline Rush", "The Combat 31-point talent arrives at 40 in this order.", ["pawn", "gearquest"]]
    ] });

  set("priest", {
    src: "wowcamp, Shadow (ends 16/0/35)",
    levelWhy: "Wand, Spirit Tap and DoTs: kill, regain mana, repeat. Icy Veins now suggests an alternative: put early points in Discipline (Meditation first), wand everything down, and respec into Shadowform at 40 for 1 gold. The order below is the no-respec path.",
    rows: [["10–11", "Wand Specialization 2/2"], ["12–16", "Spirit Tap 5/5"], ["17–18", "Improved Shadow Word: Pain 2/2"], ["19–21", "Shadow Focus 3/5"], ["22", "Mind Flay"], ["23–24", "Improved Mind Flay 2/2"], ["25–26", "Shadow Reach 2/2"],
      ["27–29", "Shadow Weaving 3/3"], ["30", "Vampiric Embrace"], ["31", "Improved Mind Blast 1/5"], ["32–33", "Devouring Contagion 2/2"], ["34–36", "Improved Mind Blast 4/5"], ["37–41", "Darkness 5/5"], ["42", "Shadowform"],
      ["43", "Silence"], ["44–46", "Discipline: Twin Disciplines 3/5"], ["47–49", "Silent Resolve 3/3"], ["50–54", "Mental Strength 2/5, Meditation 3/3"], ["55–57", "Twilight Focus 3/3"], ["58–60", "Mental Strength 5/5"]],
    alt: "ForeverWisp's order reaches Shadowform at 42 too but takes Improved Mind Blast before Mind Flay and Dark Inspiration after Vampiric Embrace.",
    core: [["Wand Specialization", 2, 13], ["Spirit Tap", 5, 18], ["Mind Flay", 1, 24], ["Shadowform", 1, 44]],
    rotation: ["Shadow Word: Pain on everything.", "Mind Blast on anything tough.", "Mind Flay from level 22.", "Wand to finish, so Spirit Tap procs while your mana regenerates.", "Power Word: Shield only once the mob reaches you. Low ranks absorb 30% more since 11 December."],
    more: [
      [20, "Race spells, Devouring Plague and Fear Ward", "Devouring Plague and Fear Ward are open to every race at 20. Your race also gets two spells of its own from a short quest at your capital's priest trainer: Human Feedback and Divine Grace, Dwarf Chastise and Desperate Prayer, Night Elf Starshards and Elune's Grace, Gnome Confounding Flash and Contingency Plan, Undead Dark Sacrifice and Touch of Weakness, Troll Shadowguard and Hex of Weakness.", ["questie"], null, 20],
      [22, "Mind Flay", "Your filler from here. Mana Burn at 24.", []],
      [30, "Vampiric Embrace and group spells", "Vampiric Embrace from talents, Prayer of Healing, Mind Control and Shadow Protection from the trainer. Shadow Word: Death at 32 hits you for 30% of your health, so don't use it low.", []],
      [40, "Greater Heal", "If you heal dungeons, this is the level it gets comfortable. Dual Specialization at 40 lets you keep Shadow for questing.", []],
      [42, "Shadowform", "+10% Shadow damage and less physical damage taken. Wands no longer scale with spell power, so the wand matters less from here.", ["pawn"]],
      [48, "Prayer of Fortitude", "Group buffs: Prayer of Fortitude at 48, Lightwell at 50, Prayer of Spirit at 60.", []]
    ] });
  /* the old level 20 priest milestone repeated the race-spell note; same slot, new text */
  C.priest.milestones[1] = [20, "Wand check", "Wands no longer scale with spell power, so the wand with the highest damage per second wins. Check the auction house and an enchanter every ten levels until Shadowform.", ["pawn", "auctionator"]];

  set("shaman", {
    exact: false,
    src: "bytetavern's bands (5 Nov; 31–60 marked untested), ends about 17/34/0",
    levelWhy: "The usual pick, and stronger than it reads on paper: since 10 November your weapon imbue stacks with weapon totems, and on 7 December Maelstrom Weapon gained spell hit and Lightning Bolt damage. Stormstrike was cut to 100% weapon damage on an 8-second cooldown. One list now rates Elemental higher for leveling after its Lightning Bolt mana cost was halved, so try it if melee feels slow.",
    rows: [["10–14", "Thundering Strikes 5/5"], ["15–17", "Mental Dexterity 3/3"], ["18–19", "Ancestral Knowledge 2/5"], ["20–24", "Elemental Weapons 3/3, Ancestral Knowledge 4/5"], ["25", "Stormstrike (the 16-point talent)"], ["26–30", "Improved Ghost Wolf 2, Flurry 3/5"],
      ["31–40", "Flurry 5/5, Mental Quickness 2/2, Maelstrom Weapon 5/5, then Rage of the Farseer at 40"], ["41–60", "Improved Stormstrike 2/2, Shamanistic Focus, Ancestral Knowledge 5/5, Anticipation 3/3, Spirit Weapons, then Elemental: Concussion 5/5, Elemental Devastation 3/3, Convection"]],
    alt: "ForeverWisp takes Shamanistic Focus at 20 (shocks cost 45% less) and Water Shield at 43 by dipping into Restoration.",
    core: [["Thundering Strikes", 5, 16], ["Stormstrike", 1, 27], ["Maelstrom Weapon", 5, 40]],
    rotation: ["Keep your weapon imbue up (it lasts an hour now).", "Stormstrike on cooldown from 25.", "Instant Lightning Bolt when Maelstrom Weapon stacks up.", "One shock per mob; Earth Shock to interrupt casters.", "Totems only for long fights and dungeons."],
    more: [
      [26, "Magma Totem", "AoE for dungeon pulls. Totems last 5 minutes and sit on a totem bar.", []],
      [30, "Air totem, Windfury Weapon and Reincarnation", "<em>Call of Air</em> gives the air totem and opens the Rage of the Storm weapon quest. Windfury Weapon, Grounding Totem, Reincarnation and Astral Recall all come at 30.", ["questie"]],
      [32, "Windfury Totem", "Stacks with your own Windfury Weapon since 10 November. Melee groups will want you.", []],
      [40, "Mail armor", "Mail at 40, and the new Call of the Spirits. Grace of Air Totem at 42.", ["pawn", "gearquest"]],
      [50, "Class quest", "A level 50–52 class quest. At 60, <em>The Darkreaver Menace</em> gives the Skyfury helm and gauntlets.", ["questie"]]
    ] });

  set("mage", {
    src: "wowcamp, Frost 15/0/36",
    levelWhy: "Slows and frozen-target crits keep you safe and fast, and every leveling list puts Frost in the top three. Two cautions: Fingers of Frost now rolls once per Blizzard wave (1 December), so AoE grinding is weaker than older guides claim, and Frost is the bottom raid spec, so plan a respec at 60.",
    rows: [["10–14", "Improved Frostbolt 5/5"], ["15–17", "Frostbite 3/3"], ["18–19", "Ice Shards 2/5"], ["20", "Ice Lance"], ["21–23", "Frost Channeling 3/3"], ["24", "Ice Shards 3/5"], ["25–27", "Shatter 3/3"], ["28–29", "Ice Shards 5/5"],
      ["30–31", "Fingers of Frost 2/2"], ["32–33", "Improved Cone of Cold 2/3"], ["34", "Cold Snap"], ["35–39", "Winter's Chill 5/5"], ["40", "Ice Barrier (+15% Frost damage while it holds)"],
      ["41", "Improved Cone of Cold 3/3"], ["42–44", "Precision 3/3"], ["45", "Ice Block"], ["46–50", "Arcane: Improved Channeling 5/5"], ["51–55", "Arcane Concentration 5/5"], ["56–59", "Missile Barrage 2/2, Arcane Subtlety 2/2"], ["60", "Arcane Blast"]],
    alt: "ForeverWisp's order takes Precision 2 points at 10–11 and Ice Block at 29. Icy Veins also offers Arcane to about 30, then a respec to Frost.",
    core: [["Improved Frostbolt", 5, 16], ["Ice Lance", 1, 22], ["Shatter", 3, 29], ["Ice Barrier", 1, 42]],
    rotation: ["Frostbolt from max range.", "Frost Nova when the mob arrives, then step back.", "Ice Lance while it is frozen (it shares an 8-second cooldown with Fire Blast).", "Frostbolt again; wand to finish.", "Sheep the second mob on every double pull."],
    more: [
      [24, "Counterspell", "Scorch and Frost Ward came at 22. Cone of Cold and a class quest at 26.", ["questie"]],
      [30, "More teleports and Ice Armor", "Teleport to Darnassus or Thunder Bluff, and Ice Armor. Mage Armor at 34.", []],
      [40, "Portals and Frostfire Bolt", "Portals to the four main capitals: carry Runes of Portals and sell rides. Frostfire Bolt is new and baseline at 40.", ["pawn", "gearquest"]],
      [50, "Teleport: Dalaran", "New in Forever. Portals to Darnassus and Thunder Bluff also at 50; Arcane Brilliance at 56.", []],
      [60, "Polymorph: Cow", "And a respec: see the Level 60 page.", []]
    ] });

  set("warlock", {
    src: "wowcamp, Affliction 43/7/1",
    rows: [["10–14", "Improved Corruption 5/5: Corruption becomes instant"], ["15–18", "Suppression 4/5"], ["19–20", "Improved Life Tap 2/2"], ["21–22", "Improved Bane of Agony 2/2"], ["23–24", "Grim Reach 2/2"], ["25–26", "Nightfall 2/2"],
      ["27", "Suppression 5/5"], ["28–29", "Improved Drains 2/3"], ["30", "Siphon Life"], ["31–33", "Pandemic 3/3"], ["34–38", "Malevolence 5/5"], ["39–41", "Soul Siphon 3/3"], ["42–46", "Shadow Mastery 5/5"], ["47", "Wrack (the 31-point channel)"],
      ["48", "Improved Drains 3/3"], ["49–51", "Fel Concentration 3/3"], ["52", "Amplify Curse"], ["53–57", "Demonology: Unholy Power 5/5"], ["58–59", "Demonic Energies 2/2"], ["60", "Destruction: Improved Shadow Bolt 1/5"]],
    alt: "Icy Veins' order starts Suppression 4/5 before Improved Corruption and takes Wrack at 51. Either works; don't mix them.",
    core: [["Improved Corruption", 5, 20], ["Nightfall", 2, 28], ["Siphon Life", 1, 32], ["Wrack", 1, 53]],
    rotation: ["Send the Voidwalker.", "Corruption and Bane of Agony on every mob; Siphon Life from 30.", "Wand or Drain Life while the DoTs tick. Low-rank Drain Life heals 20% more since 11 December.", "Shadow Bolt only when Nightfall makes it instant.", "Life Tap above half health; Drain Soul the last hit for shards."],
    more: [
      [22, "Healthstone", "Ritual of Summoning, Demon Armor, Rain of Fire and Curse of the Elements all came at 20. Banish at 28.", []],
      [30, "Felhunter", "<em>Seeking Strahad</em> starts the Felhunter quest. Soulstone and Hellfire also at 30.", ["questie"]],
      [35, "Robe and Orb of Orahil", "Class quests from your city trainer between 31 and 40.", ["questie"]],
      [40, "Free mount", "The Felsteed quest is free, two steps, and teaches riding (since 9 November), so keep your 100g. Howl of Terror at 40, Death Coil at 42.", ["questie"]],
      [50, "Inferno", "The Inferno quest at 50; Soul Fire came at 48.", ["questie"]],
      [60, "Dreadsteed", "The Dreadsteed chain runs through Dire Maul West and teaches Journeyman Riding since 25 November. Ritual of Doom and Bane of Doom also at 60.", ["questie", "dj"]]
    ] });

  set("druid", {
    src: "wowcamp, Feral cat 9/37/5",
    rows: [["10–14", "Ferocity 5/5"], ["15–17", "Furor 3/5"], ["18–19", "Feral Swiftness 2/2"], ["20–21", "Sharpened Claws 2/2"], ["22–23", "Savage Fury 2/2"], ["24", "Feral Charge"], ["25–26", "Blood Frenzy 2/2"],
      ["27–29", "Predatory Strikes 3/3"], ["30", "Leader of the Pack"], ["31–32", "Natural Instinct 2/2"], ["33", "Predatory Discipline"], ["34", "Lacerate"], ["35–39", "Rend and Tear 5/5"], ["40", "Shifting Power"], ["41", "Primal Bite"],
      ["42–43", "Furor 5/5"], ["44–46", "Shredding Attacks 3/3"], ["47–51", "Heart of the Wild 5/5"], ["52–56", "Restoration: Genesis 5/5"], ["57–60", "Balance: Nature's Majesty 2/2, Nature's Reach 2/2"]],
    alt: "ForeverWisp's cat order takes Feral Instinct instead of Furor early and reaches Primal Bite at 40. Tanking dungeons a lot? Its bear order takes Thick Hide at 15–17 and Natural Reaction at 35–39.",
    core: [["Ferocity", 5, 16], ["Feral Charge", 1, 26], ["Leader of the Pack", 1, 32], ["Primal Bite", 1, 43]],
    rotation: ["Prowl and open from behind with Shred (level 20 now).", "Claw to build points; Rake from 24.", "Ferocious Bite from 24, or carry the points to the next mob.", "Shifting Power before energy caps, from 40.", "Three or more mobs: go bear and Swipe."],
    more: [
      [24, "Rake and Ferocious Bite", "The cat kit fills in. Remove Curse also at 24; Dash and Abolish Poison at 26.", []],
      [30, "Travel Form", "From the trainer at 30: your mount until 40. Tranquility too.", []],
      [32, "Ravage", "And the new passive Poised. Pounce at 36.", []],
      [40, "Dire Bear Form", "From the trainer. Hurricane at 40, Barkskin at 44.", ["pawn", "gearquest"]],
      [50, "Gift of the Wild and class quests", "Group buff at 50, a Sunken Temple class quest at 50, and further class quests at 52 and 60.", ["questie", "dj"]]
    ] });

  /* ------------------------------------------------------------------ audit corrections to the 1-20 data (11 Dec) */
  function spec(k, name, text) { C[k].specs.forEach(function (s) { if (s[0] === name) s[2] = text; }); }
  spec("shaman", "Enhancement", "Melee, and off-tank through Rockbiter. 16-point: Stormstrike, now 100% weapon damage on an 8-second cooldown. Weapon imbues stack with weapon totems, and Maelstrom Weapon gives up to 9% spell hit.");
  spec("shaman", "Elemental", "Ranged caster. Lava Burst was removed before launch, but Call of Thunder now halves Lightning Bolt and Chain Lightning mana costs and Lightning Mastery is on a 2-minute cooldown.");
  spec("hunter", "Beast Mastery", "Pet-focused. 16-point: Summon Hawk. Pets scale from your gear and take your ranged hit chance. Nerfed on 4 and 8 December: still the leveling spec, mid-pack in raids.");
  spec("hunter", "Marksmanship", "Ranged burst. Aimed Shot is baseline at 20 and shares a cooldown with Multi-Shot. Trueshot Aura gives 90 attack power.");
  spec("hunter", "Survival", "A melee tree in Forever. 16-point: Counterattack. Lone Wolf gives 15% damage with no pet out (20% before 4 December).");
  spec("druid", "Feral", "Bear tank or cat damage. Lacerate (bear) and Predatory Discipline (cat) are talents. Berserk, Tiger's Fury and powershifting are gone; Furor keeps energy when you shift. On 7 December bears got more dodge and armor and lower threat multipliers.");
  spec("druid", "Balance", "Ranged caster, reworked on 25 November: Moonkin Form gives +10% Arcane and Nature damage, and Starlight Wrath and Dreamstate are new.");
  spec("paladin", "Protection", "Tank, not limited to 4 targets. Righteous Fury threat went from 33% to 80% on 7 December; Seal of Fury and Holy Shield damage dropped about 18%. Best against magic damage and big packs.");
  spec("paladin", "Holy", "Healer. Holy Shock +20% and Oath of Light lasts an hour since 7 December. The best single-target healer and the weakest raid healer.");
  spec("priest", "Shadow", "Ranged damage. 16-point: Vampiric Embrace (group healing halved on 16 November). Shadow Weaving is 3% per stack since 7 December. Shadow Word: Death backlashes for 30% of your health.");
  spec("warlock", "Affliction", "DoTs. Curse of Agony is now Bane of Agony. The 31-point talent is Wrack, a channel that makes your DoTs tick twice as fast.");
  spec("rogue", "Subtlety", "Stealth and bleeds. 31-point: Death Mark. Buffed hard on 7 December (Hemorrhage 145% weapon damage, 210% with a dagger) and now the top raid spec.");

  C.warrior.endgame = "Fury for damage (A tier), Protection to tank, Arms for cleave and PvP.";
  C.paladin.endgame = "Retribution is A tier for damage. Holy is the tank healer, Protection the magic and AoE tank.";
  C.hunter.endgame = "Marksmanship and melee Survival are ahead of Beast Mastery after the December nerfs; sources disagree on how good Survival is. <a href=\"mains.html\">Which class should I main?</a>";
  C.rogue.endgame = "Subtlety is the top raid spec on every list since 7 December, with Assassination close behind. Combat is simpler and the only one that cleaves. <a href=\"mains.html\">Which class should I main?</a>";
  C.priest.endgame = "Holy is one of the two best raid healers. Discipline for tank healing, Shadow for damage (B tier). <a href=\"mains.html\">Which class should I main?</a>";
  C.shaman.endgame = "Enhancement is S tier on both big lists. Restoration heals; the lists split on how good it is.";
  C.mage.endgame = "Fire or Arcane for raids. Frost is last on every damage list, so respec at 60.";
  C.warlock.endgame = "Affliction is the raid pick (A or S). Demonology and Destruction trail it.";
  C.druid.endgame = "Feral bear is the top tank and Restoration one of the two best healers. Cat is A tier. Balance is B after its rework. <a href=\"mains.html\">Which class should I main?</a>";

  C.shaman.races.forEach(function (r) { if (r[0] === "dwarf") r[1] = "Alliance's only Shaman. Stoneform and +1% hit."; });
  F.races.undead.racials[1] = ["Touch of the Grave", "attacks can deal 4% of your max health as damage and heal you (15 s cooldown; the damage was 5% before 8 December)."];

  var A = F.addons;
  A.wisp.what = "free route to 20 for all eight starts, including both Skyborne sides, with an arrow, class quests, talent picks and gathering guides to skill 150. Its Alliance and Horde 20–50 routes are paid packs.";
  A.rxp.what = "step-by-step route with an arrow. Free to 20; the full guide is paid (about $30 a faction). Forever-specific routes cover 1–35, Riverglades and a reworked 50–60.";
  A.guidelime.what = "a free route engine with a Forever build (7 December). It needs Questie and a guide pack: TUGs covers both factions, Sage is Alliance only.";
  A.atlas.url = "https://www.curseforge.com/wow/addons/atlasloot-classic-forever";
  A.atlas.cmd = "/al";
  A.atlas.installed = false; /* the installer still pulls an older AtlasLoot project */
  A.atlas.name = "AtlasLoot Classic Forever";
  A.atlas.what = "loot tables by boss with BiS tooltips. Take Sliccer's AtlasLoot Classic Forever, which is updated daily.";
  A.dbm.what = "boss timers, including the new Forever dungeons and the three raids.";
  A.details = { name: "Details!", cmd: "/details", q: "rare", url: "https://www.curseforge.com/wow/addons/details", what: "damage and healing meter with a Forever build. Optional: the built-in Damage Meter covers the basics." };

  /* fix the level 13 and 20 reminders in place (same positions, so saved ticks still match) */
  F.common[1][2] = "Before every dungeon: <code>/dj</code> for bosses and quests, <code>/bis</code> for the map (the client has none), DBM and ForeverThreat on. The Group Finder lists groups but doesn't teleport you, and Meeting Stones don't summon, so whisper and walk. Dungeon kills give 50% more XP since 8 November, but none at all if anyone in the group is more than 12 levels above the enemies. You get 5 resets an hour.";
  F.common[2][2] = "Gear check with Pawn, train, and empty your bags at the Auction House. The free ForeverWisp and RestedXP routes end here. Keep going below: the route continues to 60.";
  F.common[2][3] = ["pawn", "auctionator", "gearquest"];
})(window.FOREVER);
