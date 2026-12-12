/* Coach: reads a WoWState.lua export in the browser and turns it into a to-do list.
   The file is parsed on this page and never uploaded. analyze() is also used by tools/check.mjs. */
(function (root) {
  "use strict";

  var RACE = { "Human": "human", "Dwarf": "dwarf", "Gnome": "gnome", "Night Elf": "nightelf", "NightElf": "nightelf",
               "Orc": "orc", "Undead": "undead", "Scourge": "undead", "Tauren": "tauren", "Troll": "troll" };
  var PRIMARY = ["Alchemy", "Blacksmithing", "Enchanting", "Engineering", "Herbalism", "Leatherworking", "Mining", "Skinning", "Tailoring"];
  var SECONDARY = ["Cooking", "First Aid", "Fishing"];

  function raceKey(ch) {
    if (RACE[ch.race]) return RACE[ch.race];
    if (/skyborne|high order|windshaper/i.test(ch.race || "")) return ch.faction === "Alliance" ? "skyA" : "skyH";
    return null;
  }
  function list(v) { // WoWState lists are arrays, but an empty Lua table also parses as []
    if (Array.isArray(v)) return v;
    if (!v || typeof v !== "object") return [];
    return Object.keys(v).map(function (k) { return v[k]; });
  }
  function gold(copper) {
    var g = Math.floor(copper / 10000), s = Math.floor(copper % 10000 / 100);
    return g ? g + "g " + s + "s" : s + "s";
  }

  /* characters in a parsed file: [{ key, name, level, cls, race }] newest first */
  function characters(db) {
    var chars = (db && db.characters) || {};
    return Object.keys(chars).map(function (k) {
      var c = chars[k].character || {};
      return { key: k, name: c.name || k, level: c.level || 0, cls: c.class || "", at: chars[k].dataAt || chars[k].collectedAt || 0 };
    }).sort(function (a, b) { return b.level - a.level || b.at - a.at; });
  }

  /* snapshot + guide data -> { who, findings[], route[], class[] } */
  function analyze(snap, F) {
    var K = F.coach;
    var ch = snap.character || {};
    var level = ch.level || 1;
    var cls = String(ch.classFile || ch.class || "").toLowerCase();
    var race = raceKey(ch);
    var C = F.classes[cls], R = race && F.races[race];
    var out = { name: ch.name, level: level, cls: cls, race: race, className: C ? C.name : ch.class, raceName: ch.race,
                faction: ch.faction, zone: (snap.location || {}).zone, gold: ch.money || 0,
                capturedAt: snap.dataAt || snap.collectedAt, stale: !!snap.degraded, findings: [], route: [], classSteps: [] };
    function add(sev, area, text) { out.findings.push({ sev: sev, area: area, text: text }); }

    /* ---- talents */
    var nodes = list((snap.talents || {}).nodes);
    var spent = nodes.reduce(function (n, t) { return n + (t.rank || 0); }, 0);
    var earned = Math.max(0, level - (K.firstTalentLevel - 1));
    var unspent = typeof (snap.talents || {}).unspentPoints === "number" ? snap.talents.unspentPoints : earned - spent;
    out.talentsSpent = spent;
    if (level >= K.firstTalentLevel && unspent > 0) add("do", "Talents", "You have <strong>" + unspent + " unspent talent point" + (unspent > 1 ? "s" : "") + "</strong>. Spend " + (unspent > 1 ? "them" : "it") + " before the next pull.");
    if (C && C.core && level >= K.firstTalentLevel) {
      var have = {};
      nodes.forEach(function (t) { have[t.name] = t.rank || 0; });
      var due = C.core.filter(function (t) { return level >= t[2]; });
      var missing = due.filter(function (t) { return (have[t[0]] || 0) < t[1]; });
      if (missing.length) {
        add("tip", "Talents", "For leveling as " + C.level + ", the guides fill these by now: " + missing.map(function (t) {
          return "<strong>" + t[0] + "</strong> " + (have[t[0]] || 0) + "/" + t[1];
        }).join(", ") + ". Yours differ, which is fine if it's on purpose; a respec costs gold.");
      } else if (due.length) add("ok", "Talents", "Your talents match the " + C.level + " leveling order so far.");
    }

    /* ---- gear */
    var eq = {}, ilvls = [];
    list(snap.equipment).forEach(function (it) { eq[it.slotName] = it; });
    var empty = K.slots.filter(function (s) { return level >= s[1] && !eq[s[0]] && !(s[0] === "OffHand" || s[0] === "Ranged"); }).map(function (s) { return s[2]; });
    if (list(snap.equipment).length < 3) empty = []; // a snapshot with no gear section says nothing about empty slots
    if (empty.length) add("do", "Gear", "Empty slot" + (empty.length > 1 ? "s" : "") + ": <strong>" + empty.join(", ") + "</strong>. " + K.emptyHint);
    var old = [];
    Object.keys(eq).forEach(function (s) {
      var it = eq[s];
      if (s === "Shirt" || s === "Tabard" || !it.itemLevel) return;
      ilvls.push(it.itemLevel);
      var behind = level - it.itemLevel, junk = it.quality === "Poor" || (it.quality === "Common" && level >= 15);
      if (behind >= K.oldGearGap || (junk && behind >= 3)) old.push([behind, "<strong>" + it.name + "</strong> (" + s.replace(/([a-z])([A-Z0-9])/g, "$1 $2").toLowerCase() + ", item level " + it.itemLevel + (junk ? ", " + it.quality.toLowerCase() : "") + ")"]);
    });
    old.sort(function (a, b) { return b[0] - a[0]; });
    if (old.length) add("do", "Gear", "Oldest pieces to replace first: " + old.slice(0, 4).map(function (o) { return o[1]; }).join("; ") + ". " + K.gearHint);
    else if (ilvls.length >= 8) add("ok", "Gear", "No slot is badly behind your level.");
    var broken = list(snap.equipment).filter(function (it) { return it.durabilityMax && it.durability / it.durabilityMax < 0.25; });
    if (broken.length) add("do", "Gear", "Repair soon: " + broken.length + " item" + (broken.length > 1 ? "s are" : " is") + " under 25% durability.");
    if (level >= 8 && typeof snap.equippedBagCount === "number" && snap.equippedBagCount < 4) add("tip", "Bags", "Only " + snap.equippedBagCount + " of 4 bag slots filled. " + K.bagHint);

    /* ---- professions */
    var skills = {};
    list(snap.skills).forEach(function (s) { skills[s.name] = s; });
    var prim = PRIMARY.filter(function (p) { return skills[p]; });
    if (level >= K.profLevel) {
      if (prim.length < 2 && C && C.profs) {
        add("do", "Professions", "You have " + prim.length + " of 2 primary professions. For a " + C.name + " the leveling pair is <strong>" +
          C.profs.level.map(function (p) { return F.professions[p].name; }).join(" + ") + "</strong>: " + C.profs.levelWhy);
      }
      SECONDARY.forEach(function (p) {
        if (!skills[p]) add("do", "Professions", "You haven't learned <strong>" + p + "</strong>. " + K.secondary[p]);
        else if (skills[p].rank <= 1 && level >= 10 && p !== "Fishing") add("tip", "Professions", "<strong>" + p + "</strong> is still at 1. " + K.secondary[p]);
      });
      prim.concat(SECONDARY).forEach(function (p) {
        var s = skills[p];
        if (!s) return;
        if (s.maxRank && s.rank >= s.maxRank - 5 && s.maxRank < K.profMax) {
          var next = K.profRanks.filter(function (r) { return r[0] > s.maxRank; })[0];
          if (next && level >= next[2]) add("do", "Professions", "<strong>" + p + "</strong> is capped at " + s.rank + "/" + s.maxRank + ". Train " + next[1] + " at a trainer to keep skilling.");
          else if (next) add("tip", "Professions", "<strong>" + p + "</strong> is capped at " + s.rank + "/" + s.maxRank + " until level " + next[2] + " (" + next[1] + ").");
        } else if (PRIMARY.indexOf(p) !== -1 && s.rank < level * K.profBehind) {
          add("tip", "Professions", "<strong>" + p + "</strong> (" + s.rank + ") is behind your level. Around " + Math.round(level * 5) + " keeps crafts and nodes useful where you quest.");
        }
      });
    }

    /* ---- quests */
    var quests = list(snap.questLog);
    var grey = quests.filter(function (q) { return q.level && q.level <= level - K.greyGap; });
    var red = quests.filter(function (q) { return q.level && q.level >= level + 4; });
    var ready = quests.filter(function (q) { return q.complete; });
    if (ready.length) add("do", "Quests", ready.length + " quest" + (ready.length > 1 ? "s are" : " is") + " ready to hand in: " + ready.slice(0, 5).map(function (q) { return "<em>" + q.title + "</em>"; }).join(", ") + ".");
    if (grey.length) add("tip", "Quests", "Low quests giving little XP now: " + grey.slice(0, 5).map(function (q) { return "<em>" + q.title + "</em> (" + q.level + ")"; }).join(", ") + ". Finish them only if they're on your way or part of a chain; otherwise drop them.");
    if (red.length) add("tip", "Quests", "Too high for now: " + red.slice(0, 4).map(function (q) { return "<em>" + q.title + "</em> (" + q.level + ")"; }).join(", ") + ". Leave them in the log and come back.");
    if (quests.length >= K.questCap - 2) add("tip", "Quests", "Quest log is nearly full (" + quests.length + " of " + K.questCap + ").");

    /* ---- gold and mount */
    K.mounts.forEach(function (m) {
      if (level >= m.level - 6 && level < m.level + 3 && out.gold < m.cost * 10000) {
        add(level >= m.level ? "do" : "tip", "Gold", m.name + " at level " + m.level + " costs about <strong>" + m.cost + "g</strong> all in; you have " + gold(out.gold) + ". " + m.hint);
      }
    });
    if (ch.restedXP && ch.xpMax && ch.restedXP > ch.xpMax * 0.5) add("ok", "XP", "You have a lot of rested XP. Kill-heavy quests and dungeons use it best.");

    /* ---- level 60 */
    if (level >= K.cap) add("tip", "Level 60", 'You\'re at the cap. The <a href="endgame.html#' + cls + '">Level 60 page</a> has your pre-raid checklist.');

    /* ---- route and class steps around this level */
    if (R && C && F.steps) {
      var steps = F.steps(race, cls);
      out.route = steps.filter(function (s) { return s.kind === "route" && s.from <= level && s.to >= level; });
      if (!out.route.length) out.route = steps.filter(function (s) { return s.kind === "route" && s.from > level; }).slice(0, 1);
      out.classSteps = steps.filter(function (s) { return s.kind !== "route" && s.kind !== "setup" && s.from > level - 2 && s.from <= level + 4; });
    }
    /* a different zone from the route is fine; say so rather than leave the reader wondering */
    if (out.zone && out.route.length && !out.route.some(function (s) { return (s.title + " " + s.html).indexOf(out.zone) !== -1; })) {
      add("tip", "Route", "You're in <strong>" + out.zone + "</strong>, which isn't this route's stop for level " + level + ". That's fine: stay while the quests are yellow, then rejoin the route at the step below.");
    }
    var order = { "do": 0, tip: 1, ok: 2 };
    out.findings.sort(function (a, b) { return order[a.sev] - order[b.sev]; });
    return out;
  }

  var api = { analyze: analyze, characters: characters, raceKey: raceKey, gold: gold };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Coach = api;
})(typeof window !== "undefined" ? window : globalThis);
