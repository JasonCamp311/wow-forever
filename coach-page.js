/* Coach page: file drop -> LuaSV.parse -> Coach.analyze -> cards. Nothing is sent anywhere. */
(function () {
  "use strict";
  var F = window.FOREVER, out = document.getElementById("coach-out"), err = document.getElementById("coach-error");
  var drop = document.getElementById("drop"), input = document.getElementById("file");
  var db = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fail(msg) { err.textContent = msg; err.hidden = false; out.innerHTML = ""; }

  function read(file) {
    err.hidden = true;
    if (!file) return;
    if (file.size > 30e6) return fail("That file is over 30 MB, which is not a WoWState export.");
    var r = new FileReader();
    r.onerror = function () { fail("The browser could not read that file."); };
    r.onload = function () {
      var parsed;
      try { parsed = window.LuaSV.parse(String(r.result)); }
      catch (e) { return fail("That file is not a readable SavedVariables file (" + e.message + ")."); }
      db = parsed.WoWStateDB;
      if (!db || !db.characters || !Object.keys(db.characters).length) {
        return fail("No WoWState data in that file. Pick WoWState.lua from the SavedVariables folder, after a /reload in game.");
      }
      show(window.Coach.characters(db)[0].key);
    };
    r.readAsText(file);
  }

  function stepHtml(s) {
    var lv = s.from === s.to ? s.from : s.from + "–" + s.to;
    return '<li class="step step-' + s.kind + '"><div class="step-body"><p class="step-meta"><span class="lv">' + lv + "</span></p><h4>" + s.title + "</h4><p>" + s.html + "</p>" +
      (s.opts && s.opts.verify ? '<p class="verify">Verify in game: ' + s.opts.verify + "</p>" : "") + "</div></li>";
  }

  function show(key) {
    var chars = window.Coach.characters(db);
    var snap = db.characters[key];
    var r = window.Coach.analyze(snap, F);
    var C = F.classes[r.cls];
    var picker = chars.length > 1 ? '<p class="pick-row">' + chars.map(function (c) {
      return '<button type="button" class="pick" data-char="' + esc(c.key) + '" aria-pressed="' + (c.key === key) + '">' + esc(c.name) + " · " + c.level + " " + esc(c.cls) + "</button>";
    }).join("") + "</p>" : "";
    var when = r.capturedAt ? new Date(r.capturedAt * 1000) : null;
    var age = when ? Math.round((Date.now() - when) / 36e5) : null;
    var guideLink = r.race && C ? "leveling.html#" + r.race + "-" + r.cls : null;
    if (guideLink) { try { localStorage.setItem("forever-guide:me", JSON.stringify({ race: r.race, cls: r.cls, level: r.level })); } catch (e) { /* storage off */ } }

    var icon = { "do": "Fix", tip: "Tip", ok: "Good" };
    var findings = r.findings.map(function (f) {
      return '<li class="finding sev-' + f.sev + '"><span class="sev">' + icon[f.sev] + '</span><span class="area">' + f.area + "</span><span>" + f.text + "</span></li>";
    }).join("");

    var xp = r.xp && r.level < F.coach.cap ? r.xp : null;
    var xpLine = xp ? '<p class="xpline"><span class="xpbar"><i style="width:' + Math.round(xp.cur / xp.max * 100) + '%"></i></span>' +
      (xp.max - xp.cur).toLocaleString() + " XP to level " + (r.level + 1) + (xp.rested ? " · " + xp.rested.toLocaleString() + " rested" : "") +
      (r.nextTalent ? " · next talent point: <strong>" + esc(r.nextTalent) + "</strong>" + (r.talentBuild ? " (" + esc(r.talentBuild) + ")" : "") : "") + "</p>" : "";
    var next = r.next.map(function (f) {
      return '<li class="sev-' + f.sev + '"><span class="area">' + f.area + "</span><span>" + f.text + "</span></li>";
    }).join("");
    var now = r.route[r.route.length - 1];
    var then = now ? '<p class="then">Then keep questing: <strong>' + now.title + "</strong> (levels " + now.from + "–" + now.to + "), below.</p>" : "";
    var scores = r.scores.map(function (s) {
      return '<li class="score sev-' + s.tone + '"><span class="score-area">' + s.area + '</span><span class="score-bar"><i style="width:' + s.score + '%"></i></span><span class="score-label">' + s.label + "</span></li>";
    }).join("");
    var gear = r.gear.map(function (g) {
      return '<li class="' + (g.weak ? "weak" : "") + '"><span class="gslot">' + esc(g.label) + '</span><span class="gname q-' + esc(String(g.quality || "none").toLowerCase()) + '">' + (g.name ? esc(g.name) : "empty") + '</span><span class="gilvl">' + (g.name ? "item level " + g.ilvl : "") + "</span></li>";
    }).join("");

    out.innerHTML = '<div class="frame coach-card" style="--cc:' + (C ? C.color : "#ffd479") + '">' + picker +
      '<p class="kicker">' + esc(r.faction || "") + (r.zone ? " · in " + esc(r.zone) : "") + " · " + window.Coach.gold(r.gold) + "</p>" +
      "<h2>" + esc(r.name || "Your character") + ' <small>level ' + r.level + " " + esc(r.raceName || "") + " " + esc(r.className || "") + "</small></h2>" + xpLine +
      (age !== null ? '<p class="note">Snapshot from ' + when.toLocaleString() + (age >= 24 ? ". That is " + Math.round(age / 24) + " day" + (age >= 48 ? "s" : "") + " old: /wowstate and /reload in game for a fresh one." : ".") + (r.stale ? " Parts of it were kept from an earlier snapshot." : "") + "</p>" : "") +
      (guideLink ? '<p><a class="pick" href="' + guideLink + '">Open my ' + esc(r.className) + " guide at level " + r.level + "</a></p>" :
        '<p class="verify">This race and class is not in the guide, so there is no route for it.</p>') +
      "</div>" +
      '<div class="frame coach-card do-next"><h3>Do these first</h3>' + (next ? '<ol class="nextlist">' + next + "</ol>" : "<p>Nothing is holding this character back. Keep questing.</p>") + then + "</div>" +
      (scores ? '<div class="frame coach-card"><h3>Where you stand</h3><p class="note">Weakest first. Each bar drops for every open item in that area below.</p><ul class="scores">' + scores + "</ul></div>" : "") +
      '<div class="frame coach-card"><h3>Everything the snapshot shows</h3>' + (findings ? '<ul class="findings">' + findings + "</ul>" : "<p>Nothing to fix.</p>") + "</div>" +
      (gear ? '<div class="frame coach-card"><h3>Gear, weakest slot first</h3><ul class="gearlist">' + gear + "</ul></div>" : "") +
      (r.route.length ? '<div class="coach-steps"><h3 class="bracket-h"><span>Level ' + r.level + '</span> Where to quest now</h3><ol class="steps">' + r.route.map(stepHtml).join("") + "</ol></div>" : "") +
      (r.classSteps.length ? '<div class="coach-steps"><h3 class="bracket-h"><span>Soon</span> Coming up in the next few levels</h3><ol class="steps">' + r.classSteps.map(stepHtml).join("") + "</ol></div>" : "");
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  input.addEventListener("change", function () { read(input.files[0]); });
  ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
  drop.addEventListener("drop", function (e) { read(e.dataTransfer.files[0]); });
  out.addEventListener("click", function (e) { var b = e.target.closest("[data-char]"); if (b) show(b.getAttribute("data-char")); });
})();
