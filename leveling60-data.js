/* Forever Field Guide: levels 20-60. Extends window.FOREVER (load after guide-data.js, before build-data.js).

   Where this comes from (read 2026-12-11):
   - Zone order 20-50: the published outline of ForeverWisp's Alliance and Horde 20-50 routes (its changelog) and
     its free dungeon-trip data. The paid routes themselves were not used.
   - Zone level bands and the nine new dungeons: Warcraft Tavern's leveling and dungeon guides, Blizzard's dungeon preview.
   - 50-60: Warcraft Tavern's zone table. No route addon covers 50-60 yet, so hub names there are the Classic ones.
   Everything is appended: step ids are positional and saved in visitors' browsers. */
(function (F) {
  "use strict";

  /* ------------------------------------------------------------------ dungeons 20-60
     lvl = the range to actually run it at (group finder lists some wider). */
  var D = F.dungeons;
  D.bfd = { name: "Blackfathom Deeps", lvl: "20–27", where: "Zoram Strand, north-west Ashenvale",
    quests: "Alliance: Knowledge in the Deeps (Gerrig Bonegrip, Ironforge), Researching the Corruption (Auberdine), In Search of Thaelrid and Twilight Falls (Darnassus). Horde: The Essence of Aku'Mai, Amongst the Ruins and Allegiance to the Old Gods from Je'neu Sancrea at Zoram'gar, plus Trouble in the Deeps from Sun Rock Retreat. Blackfathom Villainy starts inside.", loot: "" };
  D.sfk = { name: "Shadowfang Keep", lvl: "18–24", where: "Silverpine Forest, above Pyrewood Village",
    quests: "Horde: The Book of Ur (Keeper Bel'dugur, Undercity), Arugal Must Die and Deathstalkers in Shadowfang (The Sepulcher). Alliance has no quests here.", loot: "" };
  D.stocks = { name: "The Stockade", lvl: "22–26", where: "Stormwind canals",
    quests: "Alliance only: Crime and Punishment (Darkshire), What Comes Around... (Lakeshire), The Color of Blood, Quell the Uprising and The Stockade Riots (Warden Thelwater), and the Bazil Thredd chain from Baros Alexston.", loot: "" };
  D.gnomer = { name: "Gnomeregan", lvl: "24–30", where: "Dun Morogh, west of Kharanos",
    quests: "Alliance: Tinkmaster Overspark (Stormwind), Gyrodrillmatic Excavationators, Save Techbot's Brain!, The Day After, Data Rescue, The Grand Betrayal and Essential Artificials in Ironforge's Tinker Town, Gnogaine in Kharanos. Horde has no quests here.", loot: "" };
  D.rfk = { name: "Razorfen Kraul", lvl: "24–30", where: "southern Barrens, at the thorn gate by the road to the Great Lift",
    quests: "Horde: Blueleaf Tubers (Mebok Mizzyrix, Ratchet). Alliance (through enemy land, so nearer 29–34): The Crone of the Kraul from Thalanaar and Lonebrow's Journal. Willix the Importer is an escort inside.", loot: "" };
  D.excavation = { name: "Excavation Site: Wetlands", lvl: "24–30", where: "above Whelgar's Excavation, Wetlands", isNew: true,
    quests: "Pick up everything at Whelgar's Excavation and Menethil Harbor first.", loot: "",
    verify: "Blizzard lists 24–29; the in-game finder shows 26–33. Quest names were not in our sources." };
  D.dalaran = { name: "City of Dalaran", lvl: "28–36", where: "Alterac Mountains, sewer entrance by Lordamere Lake", isNew: true,
    quests: "Needs a key. The Image of Archmage Modera at the gate gives <em>Heart of Disruption</em>, which rewards the Dalaran Sewer Key. Alliance: An Alarming Request (Emissary Jacques, Southshore, level 30), A Green Sample and Power Overwhelming (Stormwind). Horde: Blood in the Streets and The Grave Knight (Tarren Mill), Source of Power (Undercity).", loot: "",
    verify: "Blizzard lists 28–33; ForeverWisp routes it at 33–38." };
  D.sm = { name: "Scarlet Monastery", lvl: "30–42", where: "north-east Tirisfal Glades",
    quests: "Four wings. Clear the Library first: the Scarlet Key from Doan's strongbox opens the Armory and Cathedral. Horde: Into the Scarlet Monastery (Varimathras) and Hearts of Zeal (Undercity). Alliance: Mythology of the Titans (Ironforge), Past Due (Alterac) and In the Name of the Light (Southshore).", loot: "" };
  D.rfd = { name: "Razorfen Downs", lvl: "34–40", where: "southern Barrens, east of the Great Lift",
    quests: "A Host of Evil from Myriam Moonsinger outside. Scourge of the Downs and Extinguishing the Idol (Belnistrasz) start inside.", loot: "" };
  D.drowned = { name: "The Drowned City", lvl: "35–42", where: "underwater cavern at the south-west end of the Vile Reef, Stranglethorn Vale. Swim out from the coast west of Grom'gol.", isNew: true,
    quests: "Both factions: Shady Saltseers and The Saltseer Captain from Krazek in Booty Bay (level 34). Horde also has The Drowned City chain (Kin'weelay) and The Only Good Brinescale... (Commander Aggro'gosh) at Grom'gol.", loot: "" };
  D.kroldok = { name: "Krol'dok Stronghold", lvl: "40–47", where: "Riverglades, north of Sunnyglade", isNew: true,
    quests: "Its quests come from the Riverglades hubs you are already working through.", loot: "",
    verify: "Quest names were not in our sources." };
  D.ulda = { name: "Uldaman", lvl: "40–47", where: "northern Badlands",
    quests: "Alliance: The Lost Dwarves and Reclaimed Treasures (Ironforge), Uldaman Reagent Run (Thelsamar), the Hammertoe Grez chain. Horde: Necklace Recovery (Orgrimmar), Uldaman Reagent Run (Kargath). Both: Power Stones, Solution to Doom, The Platinum Discs.", loot: "" };
  D.zf = { name: "Zul'Farrak", lvl: "42–50", where: "north-west Tanaris",
    quests: "All from Gadgetzan at level 40: Divino-matic Rod, Troll Temper and Scarab Shells. The Prophecy of Mosh'aru starts at Steamwheedle Port.", loot: "" };
  D.mara = { name: "Maraudon", lvl: "46–52", where: "Valley of Spears, Desolace",
    quests: "Vyletongue Corruption and Corruption of Earth and Seed (Nijel's Point for Alliance, Shadowprey Village for Horde), Twisted Evils, The Pariah's Instructions, Legends of Maraudon. The Scepter of Celebras starts inside.", loot: "" };
  D.st = { name: "Sunken Temple", lvl: "45–52", where: "Pool of Tears, Swamp of Sorrows",
    quests: "Its quests start far from the door. Use <code>/dj</code> before you go.", loot: "" };
  D.alcaz = { name: "Alcaz Prison", lvl: "48–55", where: "Alcaz Island, off north-east Dustwallow Marsh. Swim or take a boat; elite naga outside.", isNew: true,
    quests: "Alliance: Our Man in Theramore from Mathias Shaw in Stormwind (level 48), then Sully McCleary's chain in Theramore. Horde: The Missing Kor'kron from Eitrigg in Orgrimmar, The Elite of the Elite at Brackenwall, then Sergeant Ulka's chain on the coast. The Man in the Iron Chains starts inside.", loot: "" };
  D.brd = { name: "Blackrock Depths", lvl: "52–60", where: "Blackrock Mountain",
    quests: "The biggest dungeon in the game; plan several short runs. Alliance: Marshal Windsor here is part of the Onyxia attunement.", loot: "" };
  D.blackmaw = { name: "Blackmaw Hold", lvl: "55–60", where: "Azshara", isNew: true,
    quests: "Also a back door into the Barrow Deeps raid.", loot: "", verify: "Quest names were not in our sources." };
  D.shaper = { name: "Shaper's Terrace", lvl: "58–60", where: "northern Un'Goro Crater", isNew: true,
    quests: "Uses Un'Goro power crystals, so keep the ones you pick up while questing there.", loot: "", verify: "Quest names were not in our sources." };

  /* ------------------------------------------------------------------ 20-60 routes, one per faction
     step: [fromLevel, toLevel, title, html, use[], opts]. opts.dungeon may be one id or a list. */
  var A = [
    [20, 23, "Ashenvale: Maestra's Post and Astranaar", "Every Alliance start meets here. If you ended somewhere else, take a boat to Auberdine (from Stormwind Harbor, Rut'theran or Menethil) and ride south. Work Astranaar and the Zoram Strand, and take the Talondeep Path into Stonetalon for <em>On Guard in Stonetalon</em>. The Zoram Strand quests sit next to Blackfathom Deeps.", ["questie", ["tomtom", "/way Ashenvale 26 38"]], { dungeon: "bfd" }],
    [22, 25, "Stormwind, Westfall and Redridge", "Go home for your level 20 class quest and the Stockade. Then finish Redridge from Lakeshire; check you are high enough before the elite quests around Stonewatch.", ["questie", "dj"], { dungeon: "stocks" }],
    [24, 28, "Duskwood", "Fly Lakeshire to Darkshire. Do Sven's and the Night Watch chains. <em>Crime and Punishment</em> for the Stockade starts here.", ["questie", ["tomtom", "/way Duskwood 74 45"]]],
    [25, 30, "Ironforge and the Wetlands", "Take the Deeprun Tram. Pick up the Gnomeregan quests in Tinker Town and Kharanos, then walk to Menethil Harbor and work the Wetlands. The new Excavation Site dungeon sits above Whelgar's dig.", ["questie", "dj", "bis"], { dungeon: ["gnomer", "excavation"] }],
    [28, 32, "Hillsbrad and the Thandol Span", "The Thandol Span quests open at 30. Southshore is your hub; take <em>An Alarming Request</em> from Emissary Jacques at 30 to start the Dalaran key chain.", ["questie", ["tomtom", "/way Hillsbrad Foothills 50 58"]]],
    [30, 33, "Thousand Needles and the Shimmering Flats", "Grab the Thalanaar flight path on the way in. The Mirage Raceway quests are quick. Mages start their wand chain here.", ["questie"]],
    [31, 35, "Desolace, Dustwallow Marsh and Arathi", "Three short visits. Desolace through Nijel's Point (tram to Stormwind, then the direct boat to Auberdine). Dustwallow by the Menethil to Theramore boat. Arathi from Refuge Pointe; the area north of Stromgarde is a good place to grind out a missing bar.", ["questie"]],
    [33, 37, "Alterac and northern Stranglethorn", "Finish the Dalaran key at the Image of Archmage Modera by Lordamere Lake and run the new City of Dalaran dungeon. Then Nesingwary's camp in Stranglethorn.", ["questie", "dj", "bis", "dbm"], { dungeon: "dalaran" }],
    [34, 39, "Swamp of Sorrows, Badlands and the Scarlet Monastery", "Mop up both zones. The Monastery is a walk through Horde land for you, so go with a group and bring the three Alliance quests.", ["questie", "dj"], { dungeon: ["sm", "rfd"] }],
    [38, 43, "Riverglades (new)", "The new zone east of Redridge. Start at Farholde Keep and take the flight path. It has up to 200 quests, so you can stay a while: Wild Plains, the Eastsea coast, Terral's Watch, Sunnyglade, Meadowsbrook and Powderfuse Port. Krol'dok Stronghold is north of Sunnyglade.", ["questie", "dj", "bis", "dbm"], { dungeon: ["kroldok", "drowned"] }],
    [40, 45, "Feralas, then Tanaris", "Set your hearth at Feathermoon Stronghold. Then Gadgetzan: take all four Zul'Farrak quests and the flight path. A neutral boat runs from Steamwheedle Port to Powderfuse Port in Riverglades.", ["questie", "dj"], { dungeon: "ulda" }],
    [43, 46, "Tanaris, Booty Bay and the Hinterlands", "The Writhing Deep in Feralas, the Bloodsail captains from Booty Bay, then Aerie Peak. Close the block with Zul'Farrak.", ["questie", "dj", "dbm"], { dungeon: "zf" }],
    [45, 49, "Azshara, Searing Gorge and Feralas again", "Talrendis Point in Azshara, Thorium Point in Searing Gorge (from 43), then a second Feralas visit that ends at Maraudon. Finish Tanaris: Dunemaul ogres, the silithid hives and Tooga.", ["questie", "dj"], { dungeon: ["mara", "st"] }],
    [48, 52, "Un'Goro Crater", "Be 49 before you go down. Marshal's Refuge is the hub. Keep your power crystals for Shaper's Terrace later. <em>Our Man in Theramore</em> from Mathias Shaw (48) starts the new Alcaz Prison chain.", ["questie", "dj", "bis"], { dungeon: "alcaz" }],
    [50, 54, "Felwood, Western Plaguelands and Burning Steppes", "Quests alone run thin near 50, so mix in dungeons. In Burning Steppes take <em>Dragonkin Menace</em> from Helendis Riverhorn: it starts the Onyxia attunement. Blackrock Depths opens at 52.", ["questie", "dj"], { dungeon: "brd", verify: "No route addon covers 50–60 yet. Zone levels are Warcraft Tavern's; hub names are the Classic ones." }],
    [53, 57, "Winterspring and Eastern Plaguelands", "Everlook and Light's Hope Chapel. Start Argent Dawn reputation now: Tier 0.5 needs Honored.", ["questie"], { dungeon: "blackmaw" }],
    [55, 58, "Silithus and Deadwind Pass", "Level 48+ quests pay extra gold since the 10 November hotfix, which goes toward the 1,000g mount at 60.", ["questie", "auctionator"]],
    [58, 60, "Mount Hyjal and the last dungeons", "Hyjal is reached through Darkwhisper Gorge in Winterspring. From 58 you can also level in the dungeons you will be farming at 60: Shaper's Terrace, Stratholme, Scholomance and Blackrock Spire. Tier 0.5 starts at 58.", ["questie", "dj", "bis", "dbm", "threat"], { dungeon: "shaper", verify: "Wowhead puts Hyjal at 55–60, Warcraft Tavern at 60." }]
  ];

  var H = [
    [20, 23, "Southern Barrens and Stonetalon", "Every Horde start meets here. Move your hearth to Camp Taurajo for the southern Barrens, then Sun Rock Retreat in Stonetalon: Sishir Canyon, the Charred Vale (planting, harpies and elementals in one trip) and the Talondeep Path quest <em>Never Coming Back</em>. Bloodfury Ripper is a level 26 elite; skip her or bring a friend.", ["questie", ["tomtom", "/way Stonetalon Mountains 47 61"]]],
    [21, 26, "Ashenvale: Zoram'gar and Splintertree", "Pick up <em>Jorn's Ashenvale Hunt</em> at Camp Taurajo first. Zoram'gar Outpost has three Blackfathom Deeps quests and the dungeon is on its doorstep.", ["questie", "dj"], { dungeon: "bfd" }],
    [24, 28, "Thunder Bluff and Razorfen Kraul", "Set your hearth in Thunder Bluff. Razorfen Kraul is at the thorn gate on the road south to the Great Lift; take Blueleaf Tubers from Ratchet first.", ["questie", "dj", "bis"], { dungeon: "rfk" }],
    [25, 30, "Hillsbrad: Tarren Mill", "Zeppelin to the Undercity, fly to the Sepulcher and walk the Silverpine road. Shadowfang Keep is on the way if you still need it. Rogue and Shaman class steps are at Tarren Mill. At 30 take <em>Blood in the Streets</em> from Magus Wordeen Voidglare for the Dalaran key.", ["questie", "dj"], { dungeon: "sfk" }],
    [29, 33, "Thousand Needles and the Shimmering Flats", "Set your hearth at Freewind Post. Be 30 before <em>Alliance Relations</em>; at 30 a quick trip to Orgrimmar picks up the new level 30 quests.", ["questie", ["tomtom", "/way Thousand Needles 45 50"]]],
    [31, 35, "Desolace, Dustwallow Marsh and Arathi", "Desolace at 32 (Shadowprey Village), Brackenwall in Dustwallow at 33, then Hammerfall in Arathi. Grind to 32 in Arathi if you are short.", ["questie"]],
    [33, 37, "Alterac and northern Stranglethorn", "Finish the Dalaran key at the Image of Archmage Modera by Lordamere Lake and run the new City of Dalaran dungeon. Then Grom'gol and Nesingwary's camp.", ["questie", "dj", "bis", "dbm"], { dungeon: "dalaran" }],
    [34, 40, "Badlands, the Scarlet Monastery and Razorfen Downs", "Kargath is your Badlands hub. Fly from there to the Undercity for the Monastery (take Into the Scarlet Monastery and Hearts of Zeal), then the zeppelin to Grom'gol. Razorfen Downs is reached from Camp Taurajo.", ["questie", "dj"], { dungeon: ["sm", "rfd"] }],
    [35, 39, "Desolace again, then Swamp of Sorrows", "Second Desolace visit, then Stonard. From Grom'gol, the new Drowned City is a swim west along the coast: take Krazek's two quests in Booty Bay and both Grom'gol chains.", ["questie", "dj", "bis", "dbm"], { dungeon: "drowned" }],
    [38, 43, "Riverglades (new)", "The new zone east of Redridge. Horde starts at the Harborage and Rog'mar; take the flight path. Up to 200 quests: Bristle Hills, Sunnyglade, Meadowsbrook, Turner's Logging Camp and Powderfuse. Krol'dok Stronghold is north of Sunnyglade.", ["questie", "dj", "bis", "dbm"], { dungeon: "kroldok" }],
    [40, 45, "Tanaris and Feralas", "Fly to Gadgetzan, set your hearth, and take all four Zul'Farrak quests. Then Camp Mojache in Feralas by the canyon road from Freewind Post. Warlocks pick up Summon Felsteed on the way.", ["questie", "dj"], { dungeon: "ulda" }],
    [43, 46, "Gadgetzan, Booty Bay and Stranglethorn", "The Writhing Deep, the Bloodsail captains, the Venture Co. in northern Stranglethorn, and Zul'Farrak to finish.", ["questie", "dj", "dbm"], { dungeon: "zf" }],
    [45, 49, "Azshara, the Hinterlands and Feralas again", "Valormok in Azshara, Revantusk Village in the Hinterlands, and a second Feralas visit that ends at Maraudon.", ["questie", "dj"], { dungeon: ["mara", "st"] }],
    [48, 52, "Un'Goro Crater, then Searing Gorge", "Be 48 before you go down. Marshal's Refuge is the hub; keep your power crystals for Shaper's Terrace. Searing Gorge (Thorium Point) comes after. <em>The Missing Kor'kron</em> from Eitrigg in Orgrimmar (48) starts the new Alcaz Prison chain.", ["questie", "dj", "bis"], { dungeon: "alcaz" }],
    [50, 54, "Felwood, Western Plaguelands and Burning Steppes", "Quests alone run thin near 50, so mix in dungeons. In Kargath take <em>Warlord's Command</em> from Warlord Goretooth when you can: it starts the Onyxia attunement. Blackrock Depths opens at 52.", ["questie", "dj"], { dungeon: "brd", verify: "No route addon covers 50–60 yet. Zone levels are Warcraft Tavern's; hub names are the Classic ones." }],
    [53, 57, "Winterspring and Eastern Plaguelands", "Everlook and Light's Hope Chapel. Start Argent Dawn reputation now: Tier 0.5 needs Honored.", ["questie"], { dungeon: "blackmaw" }],
    [55, 58, "Silithus and Deadwind Pass", "Level 48+ quests pay extra gold since the 10 November hotfix, which goes toward the 1,000g mount at 60.", ["questie", "auctionator"]],
    [58, 60, "Mount Hyjal and the last dungeons", "Hyjal is reached through Darkwhisper Gorge in Winterspring. From 58 you can also level in the dungeons you will be farming at 60: Shaper's Terrace, Stratholme, Scholomance and Blackrock Spire. Tier 0.5 starts at 58.", ["questie", "dj", "bis", "dbm", "threat"], { dungeon: "shaper", verify: "Wowhead puts Hyjal at 55–60, Warcraft Tavern at 60." }]
  ];

  Object.keys(F.routes).forEach(function (k) {
    var r = F.routes[k];
    r.steps = r.steps.concat(r.faction === "Alliance" ? A : H);
  });

  /* ------------------------------------------------------------------ reminders for every combo, 20-60 (appended) */
  F.common.push(
    [14, "Cozy Sleeping Bag", "A quest chain from level 14 gives a sleeping bag: lie in it for up to three minutes for <strong>+3% XP</strong> for two hours. It stacks with Well Fed (+5% from any cooked meal), and it counts as an inn for rested XP.", []],
    [25, "Route addons past 20", "ForeverWisp's free guide stops at 20; its Alliance and Horde 20–50 routes are paid packs, and so are RestedXP's. Questie plus this page is the free option. Dungeons are worth more than they were: kill XP went up 50% on 8 November, but a group member more than 12 levels above the enemies turns the XP off, so don't get boosted.", ["questie", "dj"]],
    [30, "Level 30 checkpoint", "Train, re-check your Pawn scale, and look at <code>/bis</code> for the next two dungeons. Outdoor enemies have hit 20% harder since 1 December, so keep food and bandages stocked; both heal 25% more now.", ["pawn", "bis", "gearquest"]],
    [35, "Start saving for your mount", "Riding at 40 costs <strong>100g</strong> (60% speed), with 10% off if you are Honored with your own capital. Stop buying gear from the auction house until you have it. Paladins and Warlocks get theirs from a class quest instead.", ["auctionator"]],
    [40, "Mount, and a second spec", "Buy Apprentice Riding from your race's riding trainer; the first mount comes with it. Your class trainer also sells <strong>Dual Specialization</strong> at 40, so healers and tanks can keep a damage spec for questing.", [], { verify: "Dual Specialization at 40 comes from one pre-launch source." }],
    [48, "Quests pay gold now", "From level 48 most quests give extra gold. Finish zones properly from here on: you need 1,000g at 60.", []],
    [55, "Reals start dropping", "Every dungeon boss of level 55 or higher drops a Tarnished Undermine Real for each player. They buy level 60 gear from Pix Xizzix in Booty Bay, so runs you do now are not wasted.", ["dj", "bis"]],
    [58, "Get raid-ready while you level", "Tier 0.5 and Alterac Valley both open at 58. Start your Onyxia attunement in Burning Steppes (Alliance) or Kargath (Horde). The <a href=\"endgame.html\">Level 60 page</a> has the full list.", []],
    [60, "Level 60", "Journeyman Riding is 1,000g. Then: dungeon quests, Tier 0.5, Reals for hit gear, enchants, and Barrow Deeps with nine friends. See the <a href=\"endgame.html\">Level 60 page</a>.", ["bis", "gearquest", "pawn"]]
  );

  F.updated = "11 December 2026";
  F.patch = "1.60.1 build 71346";
})(window.FOREVER);
