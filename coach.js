/* Coach: reads a WoWState.lua export in the browser and turns it into a to-do list.
   The file is parsed on this page and never uploaded. analyze() is also used by tools/check.mjs. */
(function (root) {
  "use strict";

  var RACE = { "Human": "human", "Dwarf": "dwarf", "Gnome": "gnome", "Night Elf": "nightelf", "NightElf": "nightelf",
               "Orc": "orc", "Undead": "undead", "Scourge": "undead", "Tauren": "tauren", "Troll": "troll" };
  var PRIMARY = ["Alchemy", "Blacksmithing", "Enchanting", "Engineering", "Herbalism", "Leatherworking", "Mining", "Skinning", "Tailoring"];
  var SECONDARY = ["Cooking", "First Aid", "Fishing"];
  /* scorecard: label -> the finding areas that count against it */
  var AREAS = [["Gear", ["Gear", "Bags"]], ["Talents", ["Talents"]], ["Spells and bars", ["Class", "Bars", "Buffs"]],
               ["Professions", ["Professions"]], ["Quests", ["Quests"]], ["Gold", ["Gold"]]];

  function raceKey(ch) {
    if (RACE[ch.race]) return RACE[ch.race];
    if (/skyborne|high order|windshaper/i.test(ch.race || "")) return ch.faction === "Alliance" ? "skyA" : "skyH";
    return null;
  }
  function list(v) { // WoWState lists are arrays, but an empty Lua table also parses as []
    if (Array.isArray(v)) return v.filter(function (x) { return x !== undefined && x !== null; });
    if (!v || typeof v !== "object") return [];
    return Object.keys(v).map(function (k) { return v[k]; });
  }
  function gold(copper) {
    var g = Math.floor(copper / 10000), s = Math.floor(copper % 10000 / 100);
    return g ? g + "g " + s + "s" : s + "s";
  }
  function names(a, max) {
    var s = a.slice(0, max).map(function (n) { return "<strong>" + n + "</strong>"; }).join(", ");
    return a.length > max ? s + " and " + (a.length - max) + " more" : s;
  }
  function slotLabel(s) { return s.replace(/([a-z])([A-Z0-9])/g, "$1 $2").toLowerCase(); }

  /* characters in a parsed file: [{ key, name, level, cls }], the one played last first */
  function characters(db) {
    var chars = (db && db.characters) || {};
    return Object.keys(chars).map(function (k) {
      var c = chars[k].character || {};
      return { key: k, name: c.name || k, level: c.level || 0, cls: c.class || "", at: chars[k].collectedAt || chars[k].dataAt || 0 };
    }).sort(function (a, b) { return b.at - a.at || b.level - a.level; });
  }

  /* snapshot + guide data -> { who, next[], scores[], gear[], findings[], route[], classSteps[] } */
  function analyze(snap, F) {
    var K = F.coach;
    var ch = snap.character || {};
    var level = ch.level || 1;
    var cls = String(ch.classFile || ch.class || "").toLowerCase();
    var race = raceKey(ch);
    var C = F.classes[cls], R = race && F.races[race];
    var out = { name: ch.name, level: level, cls: cls, race: race, className: C ? C.name : ch.class, raceName: ch.race,
                faction: ch.faction, zone: (snap.location || {}).zone, gold: ch.money || 0,
                xp: ch.xpMax ? { cur: ch.xp || 0, max: ch.xpMax, rested: ch.restedXP || 0 } : null,
                capturedAt: snap.collectedAt || snap.dataAt, stale: !!snap.degraded,
                findings: [], next: [], scores: [], gear: [], route: [], classSteps: [] };
    /* p ranks findings against each other for "do these first"; higher goes first */
    function add(sev, area, text, p) { out.findings.push({ sev: sev, area: area, text: text, p: p || (sev === "do" ? 50 : sev === "tip" ? 20 : 0) }); }
    var steps = R && C && F.steps ? F.steps(race, cls) : [];

    /* ---- class spells that come from a quest */
    var known = {};
    list(snap.knownSpellIDs).forEach(function (n) { if (typeof n === "string") known[n] = true; });
    list(snap.spellbook).forEach(function (s) { if (s && s.name) known[s.name] = true; });
    var hasSpells = Object.keys(known).length > 3;
    if (hasSpells) ((K.learn || {})[cls] || []).forEach(function (l) {
      if (level < l[0] || known[l[1]]) return;
      var step = steps.filter(function (s) { return s.kind === "class" && s.from === l[0]; })[0];
      add("do", "Class", "You're level " + level + " and don't have <strong>" + l[1] + "</strong> (level " + l[0] + "). " + (step ? step.html : "It comes from a class quest: ask your class trainer."), 95 - (level - l[0] > 20 ? 20 : 0));
    });

    /* ---- talents */
    var nodes = list((snap.talents || {}).nodes);
    var spent = nodes.reduce(function (n, t) { return n + (t.rank || 0); }, 0);
    var earned = Math.max(0, level - (K.firstTalentLevel - 1));
    var unspent = typeof (snap.talents || {}).unspentPoints === "number" ? snap.talents.unspentPoints : earned - spent;
    out.talentsSpent = spent;
    if (level >= K.firstTalentLevel && unspent > 0) add("do", "Talents", "You have <strong>" + unspent + " unspent talent point" + (unspent > 1 ? "s" : "") + "</strong>. Spend " + (unspent > 1 ? "them" : "it") + " before the next pull.", 90);
    if (C && C.core && level >= K.firstTalentLevel) {
      var have = {};
      nodes.forEach(function (t) { have[t.name] = t.rank || 0; });
      var due = C.core.filter(function (t) { return level >= t[2]; });
      var missing = due.filter(function (t) { return (have[t[0]] || 0) < t[1]; });
      if (missing.length) {
        add("tip", "Talents", "For leveling as " + C.level + ", the guides fill these by now: " + missing.map(function (t) {
          return "<strong>" + t[0] + "</strong> " + (have[t[0]] || 0) + "/" + t[1];
        }).join(", ") + ". Yours differ, which is fine if it's on purpose; a respec costs gold.", 30);
      } else if (due.length) add("ok", "Talents", "Your talents match the " + C.level + " leveling order so far.");
      /* the next point: find the build these talents follow best, then its first point not yet taken */
      var builds = (F.talentBuilds && F.talentBuilds.classes[cls]) || [], best = null, bestFit = -1;
      builds.forEach(function (b) {
        var want = {}, fit = 0;
        b.points.forEach(function (ni) { want[b.nodes[ni][0]] = (want[b.nodes[ni][0]] || 0) + 1; });
        Object.keys(have).forEach(function (n) { fit += Math.min(have[n], want[n] || 0); });
        if (fit > bestFit) { bestFit = fit; best = b; }
      });
      if (best && level < K.cap) {
        var got = {};
        for (var pi = 0; pi < best.points.length; pi++) {
          var node = best.nodes[best.points[pi]];
          got[node[0]] = (got[node[0]] || 0) + 1;
          if (got[node[0]] > (have[node[0]] || 0)) { out.nextTalent = node[0] + " " + got[node[0]] + "/" + node[1]; out.talentBuild = best.title; break; }
        }
      }
    }

    /* ---- gear */
    var eq = {}, ilvls = [];
    var equipment = list(snap.equipment);
    equipment.forEach(function (it) { eq[it.slotName] = it; });
    var gearKnown = equipment.length >= 3; // a snapshot with no gear section says nothing about empty slots
    var empty = !gearKnown ? [] : K.slots.filter(function (s) { return level >= s[1] && !eq[s[0]] && !(s[0] === "OffHand" || s[0] === "Ranged"); });
    if (empty.length) add("do", "Gear", "Empty slot" + (empty.length > 1 ? "s" : "") + ": <strong>" + empty.map(function (s) { return s[2]; }).join(", ") + "</strong>. " + K.emptyHint, 70);
    var old = [];
    Object.keys(eq).forEach(function (s) {
      var it = eq[s];
      if (s === "Shirt" || s === "Tabard" || !it.itemLevel) return;
      ilvls.push(it.itemLevel);
      var behind = level - it.itemLevel, grey = it.quality === "Poor" && level >= 6, junk = grey || (it.quality === "Common" && level >= 15);
      var weak = behind >= K.oldGearGap || (junk && behind >= 3) || grey;
      out.gear.push({ slot: s, label: slotLabel(s), name: it.name, ilvl: it.itemLevel, quality: it.quality, behind: behind, weak: weak });
      if (weak) old.push([behind + (grey ? 20 : 0) + (s === "MainHand" ? 30 : 0), "<strong>" + it.name + "</strong> (" + slotLabel(s) + ", item level " + it.itemLevel + (junk ? ", " + (grey ? "grey" : "white") : "") + ")"]);
    });
    empty.forEach(function (s) { out.gear.push({ slot: s[0], label: s[2], name: null, ilvl: 0, behind: level, weak: true }); });
    out.gear.sort(function (a, b) { return b.behind - a.behind; });
    old.sort(function (a, b) { return b[0] - a[0]; });
    if (old.length) add("do", "Gear", "Replace first: " + old.slice(0, 4).map(function (o) { return o[1]; }).join("; ") + ". " + K.gearHint, old[0][0] >= 30 ? 72 : 55);
    else if (ilvls.length >= 8) add("ok", "Gear", "No slot is badly behind your level.");
    var broken = equipment.filter(function (it) { return it.durabilityMax && it.durability / it.durabilityMax < 0.25; });
    if (broken.length) add("do", "Gear", "Repair soon: " + broken.length + " item" + (broken.length > 1 ? "s are" : " is") + " under 25% durability.", 80);
    if (level >= 8 && typeof snap.equippedBagCount === "number" && snap.equippedBagCount < 4) add("tip", "Bags", "Only " + snap.equippedBagCount + " of 4 bag slots filled. " + K.bagHint, 45);

    /* ---- action bars and buffs */
    var bars = list(snap.actionBars);
    if (bars.length >= 4 && list(snap.spellbook).length) {
      var onBar = {}, barIds = {}, macroText = list(snap.macros).map(function (m) { return m.body || ""; }).join("\n");
      bars.forEach(function (b) {
        if (!b.name) return;
        onBar[b.name] = true;
        if (b.type === "spell") (barIds[b.name] = barIds[b.name] || []).push(b.id);
      });
      var top = {}; // spell name -> its highest rank in the spellbook
      list(snap.spellbook).forEach(function (s) {
        if (s.passive || /passive/i.test(s.subName || "") || s.tab === "General") return;
        var r = +((/Rank (\d+)/.exec(s.subName || "") || [0, 0])[1]);
        if (!top[s.name] || r >= top[s.name].r) top[s.name] = { r: r, id: s.id };
      });
      var skip = K.barSkip || [];
      var off = Object.keys(top).filter(function (n) { return !onBar[n] && skip.indexOf(n) === -1 && macroText.indexOf(n) === -1; });
      var lowRank = Object.keys(top).filter(function (n) { return barIds[n] && top[n].r > 1 && barIds[n].indexOf(top[n].id) === -1; });
      if (lowRank.length) add("do", "Bars", "Your bars still cast an old rank of " + names(lowRank, 5) + ". Drag the newest rank from the spellbook over the old button.", 78);
      if (off.length) add("tip", "Bars", "Known but not on any action bar: " + names(off, 6) + ". Give " + (off.length > 1 ? "them" : "it") + " a button, even on a side bar.", 40);
      if (!lowRank.length && !off.length) add("ok", "Bars", "Every spell you know is on your bars at its newest rank.");
    }
    if (hasSpells && snap.buffs) {
      var up = {};
      list(snap.buffs).forEach(function (b) { up[b.name] = true; });
      var down = ((K.buffs || {})[cls] || []).filter(function (n) { return known[n] && !up[n]; });
      if (down.length) add("tip", "Buffs", names(down, 4) + " " + (down.length > 1 ? "were" : "was") + " not up when this snapshot was taken. Keep " + (down.length > 1 ? "them" : "it") + " on while you quest.", 25);
    }

    /* ---- professions */
    var skills = {};
    list(snap.skills).forEach(function (s) { skills[s.name] = s; });
    var prim = PRIMARY.filter(function (p) { return skills[p]; });
    if (level >= K.profLevel) {
      if (prim.length < 2 && C && C.profs) {
        add("do", "Professions", "You have " + prim.length + " of 2 primary professions. For a " + C.name + " the leveling pair is <strong>" +
          C.profs.level.map(function (p) { return F.professions[p].name; }).join(" + ") + "</strong>: " + C.profs.levelWhy, 65);
      }
      SECONDARY.forEach(function (p) {
        if (!skills[p]) add("do", "Professions", "You haven't learned <strong>" + p + "</strong>. " + K.secondary[p], 48);
        else if (skills[p].rank <= 1 && level >= 10 && p !== "Fishing") add("tip", "Professions", "<strong>" + p + "</strong> is still at 1. " + K.secondary[p], 22);
      });
      prim.concat(SECONDARY).forEach(function (p) {
        var s = skills[p];
        if (!s) return;
        if (s.maxRank && s.rank >= s.maxRank - 5 && s.maxRank < K.profMax) {
          var next = K.profRanks.filter(function (r) { return r[0] > s.maxRank; })[0];
          if (next && level >= next[2]) add("do", "Professions", "<strong>" + p + "</strong> is capped at " + s.rank + "/" + s.maxRank + ". Train " + next[1] + " at a trainer to keep skilling.", 66);
          else if (next) add("tip", "Professions", "<strong>" + p + "</strong> is capped at " + s.rank + "/" + s.maxRank + " until level " + next[2] + " (" + next[1] + ").", 5);
        } else if (PRIMARY.indexOf(p) !== -1 && s.rank < level * K.profBehind) {
          add("tip", "Professions", "<strong>" + p + "</strong> (" + s.rank + ") is behind your level. Around " + Math.round(level * 5) + " keeps crafts and nodes useful where you quest.", 24);
        }
      });
    }

    /* ---- quests */
    var quests = list(snap.questLog);
    var grey = quests.filter(function (q) { return q.level && q.level <= level - K.greyGap; });
    var red = quests.filter(function (q) { return q.level && q.level >= level + 4; });
    var ready = quests.filter(function (q) { return q.complete; });
    if (ready.length) add("do", "Quests", ready.length + " quest" + (ready.length > 1 ? "s are" : " is") + " ready to hand in: " + ready.slice(0, 5).map(function (q) { return "<em>" + q.title + "</em>"; }).join(", ") + ".", 85);
    if (grey.length) add("tip", "Quests", "Low quests giving little XP now: " + grey.slice(0, 5).map(function (q) { return "<em>" + q.title + "</em> (" + q.level + ")"; }).join(", ") + ". Finish them only if they're on your way or part of a chain; otherwise drop them.", 18);
    if (red.length) add("tip", "Quests", "Too high for now: " + red.slice(0, 4).map(function (q) { return "<em>" + q.title + "</em> (" + q.level + ")"; }).join(", ") + ". Leave them in the log and come back.", 12);
    if (quests.length >= K.questCap - 2) add("tip", "Quests", "Quest log is nearly full (" + quests.length + " of " + K.questCap + ").", 16);
    if (snap.questLog && quests.length < 6 && level >= 6 && level < K.cap) add("tip", "Quests", "Only " + quests.length + " quest" + (quests.length === 1 ? "" : "s") + " in your log. Pick up every quest at the next hub so each trip out pays for several.", 35);

    /* ---- gold and mount */
    K.mounts.forEach(function (m) {
      if (level >= m.level - 6 && level < m.level + 3 && out.gold < m.cost * 10000) {
        add(level >= m.level ? "do" : "tip", "Gold", m.name + " at level " + m.level + " costs about <strong>" + m.cost + "g</strong> all in; you have " + gold(out.gold) + ". " + m.hint, level >= m.level ? 75 : 38);
      }
    });
    if (ch.restedXP && ch.xpMax && ch.restedXP > ch.xpMax * 0.5) add("ok", "XP", "You have a lot of rested XP. Kill-heavy quests and dungeons use it best.");

    /* ---- level 60 */
    if (level >= K.cap) add("tip", "Level 60", 'You\'re at the cap. The <a href="endgame.html#' + cls + '">Level 60 page</a> has your pre-raid checklist.', 60);

    /* ---- route and class steps around this level */
    if (steps.length) {
      out.route = steps.filter(function (s) { return s.kind === "route" && s.from <= level && s.to >= level; });
      if (!out.route.length) out.route = steps.filter(function (s) { return s.kind === "route" && s.from > level; }).slice(0, 1);
      out.classSteps = steps.filter(function (s) { return s.kind !== "route" && s.kind !== "setup" && s.from > level - 2 && s.from <= level + 4; });
    }
    /* a different zone from the route is fine; say so rather than leave the reader wondering */
    if (out.zone && out.route.length && !out.route.some(function (s) { return (s.title + " " + s.html).indexOf(out.zone) !== -1; })) {
      add("tip", "Route", "You're in <strong>" + out.zone + "</strong>, which isn't this route's stop for level " + level + ". That's fine: stay while the quests are yellow, then rejoin the route at the step below.", 3);
    }
    var order = { "do": 0, tip: 1, ok: 2 };
    out.findings.sort(function (a, b) { return order[a.sev] - order[b.sev] || b.p - a.p; });

    /* ---- do these first: the three that matter most, whatever their colour */
    out.next = out.findings.filter(function (f) { return f.sev !== "ok" && f.p >= 20; })
      .sort(function (a, b) { return b.p - a.p; }).slice(0, 3);

    /* ---- scorecard: 100 minus what the findings cost, weakest area first */
    AREAS.forEach(function (a) {
      var name = a[0];
      if (name === "Talents" && level < K.firstTalentLevel) return;
      if (name === "Gear" && !gearKnown) return;
      if (name === "Spells and bars" && !hasSpells) return;
      if (name === "Professions" && level < K.profLevel) return;
      if (name === "Quests" && (!snap.questLog || level >= K.cap)) return;
      var mine = out.findings.filter(function (f) { return a[1].indexOf(f.area) !== -1; });
      if (name === "Gold" && !mine.length) return;
      var score = 100;
      mine.forEach(function (f) { score -= f.sev === "do" ? (f.p >= 60 ? 30 : 18) : f.sev === "tip" ? (f.p >= 20 ? 10 : 4) : 0; });
      if (name === "Gear" && ilvls.length) {
        var avg = ilvls.reduce(function (n, v) { return n + v; }, 0) / ilvls.length;
        score = Math.min(score, Math.round(Math.min(1, (avg + 2) / level) * 100));
      }
      score = Math.max(10, score);
      var worst = mine.filter(function (f) { return f.sev !== "ok"; })[0];
      out.scores.push({ area: name, score: score, label: score >= 85 ? "Strong" : score >= 60 ? "Okay" : "Needs work",
                        tone: score >= 85 ? "ok" : score >= 60 ? "tip" : "do", why: worst ? worst.area : "" });
    });
    out.scores.sort(function (a, b) { return a.score - b.score; });
    return out;
  }

  var api = { analyze: analyze, characters: characters, raceKey: raceKey, gold: gold };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Coach = api;
})(typeof window !== "undefined" ? window : globalThis);
