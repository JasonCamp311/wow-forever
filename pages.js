/* Shared script for classes.html and leveling.html. Reads window.FOREVER from guide-data.js. */
(function () {
  "use strict";
  var F = window.FOREVER;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var page = document.body.getAttribute("data-page");

  function load(key, fallback) {
    try { var v = localStorage.getItem("forever-guide:" + key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem("forever-guide:" + key, JSON.stringify(value)); } catch (e) { /* storage off: progress lasts this visit */ }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ---------------- floating text + sparks ---------------- */
  var fct = $(".fct");
  function floatText(x, y, text, cls) {
    if (!fct) return;
    var el = document.createElement("span");
    el.className = "fct-text" + (cls ? " " + cls : "");
    el.textContent = text; el.style.left = x + "px"; el.style.top = y + "px";
    fct.appendChild(el);
    setTimeout(function () { el.remove(); }, 1400);
  }
  function sparks(x, y, n) {
    if (!fct || reduceMotion || !fct.animate) return;
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span");
      s.className = "spark"; s.style.left = x + "px"; s.style.top = y + "px";
      fct.appendChild(s);
      var a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 50;
      s.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 },
                 { transform: "translate(" + Math.cos(a) * d + "px," + (Math.sin(a) * d + 20) + "px) scale(0)", opacity: 0 }],
                { duration: 600 + Math.random() * 400, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = (function (el) { return function () { el.remove(); }; })(s);
    }
  }
  function centerOf(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

  var banner = $(".banner"), bannerText = banner && $(".banner-text", banner);
  function showBanner(text) {
    if (!banner) return;
    bannerText.textContent = text;
    banner.classList.remove("show"); void banner.offsetWidth; banner.classList.add("show");
  }

  /* copy any [data-cmd] button */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-cmd]");
    if (!btn) return;
    var cmd = btn.getAttribute("data-cmd");
    var c = centerOf(btn);
    navigator.clipboard.writeText(cmd).then(function () {
      floatText(c[0], c[1] - 16, "Copied!"); sparks(c[0], c[1], 10);
    }, function () { floatText(c[0], c[1] - 16, "Select it and press Ctrl+C"); });
  });

  /* ---------------- shared bits ---------------- */
  var ROLE = { tank: "Tank", heal: "Healer", dps: "Damage" };
  function roleBadges(roles) {
    return roles.split(" ").map(function (r) { return '<span class="role role-' + r + '">' + ROLE[r] + "</span>"; }).join("");
  }
  function addonChip(u) {
    var id = typeof u === "string" ? u : u[0];
    var cmd = typeof u === "string" ? null : u[1];
    var a = F.addons[id];
    if (!a) return "";
    var shown = cmd || a.cmd;
    var tip = a.name + ": " + a.what + (a.installed ? "" : " (not in the installer script; get it from CurseForge)");
    return '<span class="chip q-' + a.q + (a.installed ? "" : " missing") + '" title="' + esc(tip) + '">' +
      '<span class="chip-name">' + esc(a.name) + "</span>" +
      (shown ? '<button type="button" class="chip-cmd" data-cmd="' + esc(shown) + '" aria-label="Copy ' + esc(shown) + '">' + esc(shown) + "</button>" : "") +
      "</span>";
  }
  function raceList(cls) {
    return Object.keys(F.races).filter(function (r) { return F.races[r].classes.indexOf(cls) !== -1; });
  }
  function raceName(r) { return F.races[r].name; }

  /* ---------------- scroll reveal ---------------- */
  function reveal(root) {
    var els = (root || document).querySelectorAll("[data-reveal]:not(.in)");
    /* guide pages show everything immediately (see pages.css); scroll-reveal hid content twice */
    if (true) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); obs.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* =================================================================== classes page */
  function renderClasses() {
    var nav = $(".class-nav"), out = $("#class-list");
    var keys = Object.keys(F.classes);
    nav.innerHTML = keys.map(function (k) {
      var c = F.classes[k];
      return '<a href="#' + k + '" style="--cc:' + c.color + '">' + c.name + "</a>";
    }).join("");

    out.innerHTML = keys.map(function (k) {
      var c = F.classes[k];
      var specs = c.specs.map(function (s) {
        var star = s[0] === c.level ? ' <span class="lvl-pick">Level as this</span>' : "";
        return '<li class="spec' + (s[0] === c.level ? " picked" : "") + '"><h4>' + s[0] + star + "</h4><p class=\"roles\">" + roleBadges(s[1]) + "</p><p>" + s[2] + "</p></li>";
      }).join("");
      var talents = talentPlan(k, 10);
      var E = F.endgame && F.endgame.classes[k];
      var allRaces = raceList(k);
      var raceLinks = allRaces.map(function (r) {
        return '<a class="race-link" href="leveling.html#' + r + "-" + k + '">' + raceName(r) + (F.races[r].newCombo.indexOf(k) !== -1 ? ' <span class="new">new</span>' : "") + "</a>";
      }).join("");
      var picks = tierList(k);
      var profs = profBlock(c);
      var spells = c.milestones.map(function (m) { return "<li><span class=\"lv\">" + m[0] + "</span> <strong>" + m[1] + "</strong>: " + m[2] + "</li>"; }).join("");
      return '<article class="frame classcard" id="' + k + '" style="--cc:' + c.color + '" data-reveal>' +
        '<header class="classcard-head"><h2>' + c.name + '</h2><p class="roles">' + uniqueRoles(c) + "</p></header>" +
        '<ul class="specs">' + specs + "</ul>" +
        '<div class="classcard-grid">' +
          '<section><h3>Leveling as ' + c.level + "</h3><p>" + c.levelWhy + "</p>" +
            talents +
            (c.rotation ? "<h3>How to fight</h3><ol class=\"miles\">" + c.rotation.map(function (r) { return "<li>" + r + "</li>"; }).join("") + "</ol>" : "") +
          "</section>" +
          "<section><h3>At level 60</h3><p>" + c.endgame + "</p>" +
            (E ? '<ul class="endpairs">' + E.picks.map(function (p) { return "<li><strong>" + p[0] + ":</strong> " + p[1] + (p[2] ? " <code>" + p[2] + "</code>" : "") + "<br><span>" + p[3] + "</span></li>"; }).join("") + '</ul><p class="note"><a href="endgame.html#' + k + '">Full level 60 checklist</a></p>' : "") +
            "<h3>Class milestones</h3><ul class=\"miles\">" + spells + "</ul>" +
          "</section>" +
        "</div>" +
        '<div class="classcard-grid build-grid">' +
          "<section><h3>Best races</h3><ul class=\"tiers\">" + picks + "</ul></section>" +
          "<section><h3>Professions</h3>" + profs + "</section>" +
        "</div>" +
        '<footer class="classcard-foot"><span>Leveling guide for:</span> ' + raceLinks + "</footer>" +
      "</article>";
    }).join("");
    reveal(out);
  }
  /* ---------------- talents for every level, several builds per class (talent-data.js) ---------------- */
  function talentBuildsFor(cls) { return (F.talentBuilds && F.talentBuilds.classes[cls]) || []; }
  function pickedBuild(cls) {
    var bs = talentBuildsFor(cls), id = load("tb:" + cls, null);
    return bs.filter(function (b) { return b.id === id; })[0] || bs[0];
  }
  /* [{ level, name, rank, max, tree, why }], one per level from 10 */
  function talentPoints(b) {
    var have = {};
    return b.points.map(function (ni, i) {
      var n = b.nodes[ni];
      have[ni] = (have[ni] || 0) + 1;
      return { level: F.talentBuilds.first + i, name: n[0], rank: have[ni], max: n[1], tree: b.trees[n[2]], why: n[3] };
    });
  }
  function talentPlanInner(cls, shown) {
    var c = F.classes[cls], bs = talentBuildsFor(cls), T = F.talentBuilds;
    if (!bs.length) return talentTable(c, shown);
    var b = pickedBuild(cls);
    var rows = talentPoints(b).map(function (p) {
      return "<tr><td>" + p.level + "</td><td><strong>" + esc(p.name) + '</strong> <span class="trank">' + p.rank + "/" + p.max + "</span>" +
        (p.rank === 1 ? '<br><span class="twhy">' + esc(p.tree) + ": " + esc(p.why) + "</span>" : "") + "</td></tr>";
    });
    var head = '<table class="talents tlevels"><tbody>';
    var split = b.split.map(function (n, i) { return n ? n + " " + esc(b.trees[i]) : ""; }).filter(Boolean).join(" / ");
    return '<p class="pick-row tbuilds" role="group" aria-label="Talent build">' + bs.map(function (x) {
        return '<button type="button" class="pick" data-tbuild="' + x.id + '" aria-pressed="' + (x === b) + '">' + esc(x.title) + "</button>";
      }).join("") + "</p>" +
      '<p class="tsum"><strong>' + split + "</strong> at 60. " + esc(b.style) + ". Solo: " + esc(b.solo) + " Group: " + esc(b.group) +
      (b.needs.length ? " You need: " + esc(b.needs.join("; ").toLowerCase()) + "." : "") + "</p>" +
      head + rows.slice(0, shown).join("") + "</tbody></table>" +
      '<details class="more-talents"><summary>Levels ' + (T.first + shown) + "–60</summary>" + head + rows.slice(shown).join("") + "</tbody></table></details>" +
      '<p class="note">One point per level from 10; the Legacy perk Talented moves them up to 5 levels earlier. Orders are <a href="' + T.url + '">' + T.src + "</a>’s plans, written for client build " + T.build + " on " + T.reviewed +
      ". Blizzard has tuned talents since: if a talent is gone or has moved in your tree, take the nearest one in the same tree and carry on." +
      (b.unknowns.length ? " Open question from the source: " + esc(b.unknowns.join(" ")) : "") + "</p>" +
      '<details class="more-talents"><summary>Another published ' + c.level + " order</summary>" + talentTable(c, 99) + "</details>";
  }
  function talentPlan(cls, shown) {
    return '<div class="tplan" data-tplan="' + cls + '" data-shown="' + shown + '">' + talentPlanInner(cls, shown) + "</div>";
  }
  /* the picked build's points for levels from..to, for a step in the leveling guide */
  function talentStepHtml(cls, from, to) {
    var b = pickedBuild(cls);
    return '<span class="tl-build">' + esc(b.title) + ' <a class="small" href="#talent-plan">change build</a></span>' + talentPoints(b).filter(function (p) { return p.level >= from && p.level <= to; }).map(function (p) {
      return '<span class="tl"><b>' + p.level + "</b> " + esc(p.name) + ' <span class="trank">' + p.rank + "/" + p.max + "</span></span>";
    }).join("");
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-tbuild]");
    if (!btn) return;
    var box = btn.closest("[data-tplan]"), cls = box.getAttribute("data-tplan");
    save("tb:" + cls, btn.getAttribute("data-tbuild"));
    var open = Array.prototype.map.call(box.querySelectorAll("details"), function (d) { return d.open; });
    box.innerHTML = talentPlanInner(cls, +box.getAttribute("data-shown"));
    Array.prototype.forEach.call(box.querySelectorAll("details"), function (d, i) { d.open = !!open[i]; });
    var again = box.querySelector('[aria-pressed="true"]');
    if (again) again.focus();
    Array.prototype.forEach.call(document.querySelectorAll("[data-tstep]"), function (el) {
      var r = el.getAttribute("data-tstep").split("-");
      el.innerHTML = talentStepHtml(cls, +r[0], +r[1]);
    });
  });

  /* talent order as a table; rows past `shown` fold away so a 10-60 order doesn't bury the page */
  function talentTable(c, shown) {
    var rows = c.talents.rows.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>"; });
    var head = '<table class="talents"><tbody>';
    var html = head + rows.slice(0, shown).join("") + "</tbody></table>";
    if (rows.length > shown) html += '<details class="more-talents"><summary>Levels ' + c.talents.rows[shown][0].split("–")[0] + "–60</summary>" + head + rows.slice(shown).join("") + "</tbody></table></details>";
    html += '<p class="note">' + (c.talents.exact ? "" : "Published as bands, not point by point: fill each band in the order shown. ") +
      (c.talents.src ? "Order: " + c.talents.src + ". " : "") + "Levels assume your first point at 10; the Legacy perk Talented moves them up to 5 levels earlier." + "</p>" +
      (c.talents.alt ? '<p class="note">' + c.talents.alt + "</p>" : "");
    return html;
  }

  /* ---------------- races, tiers and professions (build-data.js) ---------------- */
  function tierBadge(t) { return '<span class="tier tier-' + t + '">' + F.TIER[t] + "</span>"; }
  function sortedTiers(cls) {
    var t = F.classes[cls].tiers;
    return Object.keys(t).sort(function (a, b) { return t[b][0] - t[a][0]; });
  }
  function tierList(cls, current) {
    var t = F.classes[cls].tiers;
    return sortedTiers(cls).map(function (r) {
      return '<li class="tier-row' + (r === current ? " is-current" : "") + '">' + tierBadge(t[r][0]) +
        ' <a href="leveling.html#' + r + "-" + cls + '">' + raceName(r) + "</a>" +
        '<span class="faction-dot ' + F.races[r].faction.toLowerCase() + '" title="' + F.races[r].faction + '"></span>' +
        "<span class=\"why\">" + t[r][1] + "</span></li>";
    }).join("");
  }
  function profLink(id) {
    var p = F.professions[id];
    return '<a class="prof prof-' + p.type + '" href="professions.html#' + id + '"><span aria-hidden="true">' + p.icon + "</span> " + p.name + "</a>";
  }
  function profPair(ids) { return ids.map(profLink).join('<span class="plus">+</span>'); }
  function profBlock(c, race) {
    var P = c.profs;
    var html = '<p class="pair-label">Level with</p><p class="pair">' + profPair(P.level) + "</p><p>" + P.levelWhy + "</p>" +
      '<p class="pair-label">At 60</p><ul class="endpairs">' + P.end.map(function (e) {
        return "<li><strong>" + e[0] + ":</strong> " + profPair(e[1]) + "<br><span>" + e[2] + "</span></li>";
      }).join("") + "</ul>";
    if (race && F.raceProf[race]) html += '<p class="racenote"><strong>' + F.races[race].name + " bonus:</strong> " + F.raceProf[race][1] + " Worth taking " + profLink(F.raceProf[race][0]) + " if it fits.</p>";
    return html;
  }

  function renderMatrix() {
    var box = $("#matrix");
    if (!box) return;
    var raceKeys = ["human", "dwarf", "gnome", "nightelf", "skyA", "orc", "undead", "tauren", "troll", "skyH"];
    var head = raceKeys.map(function (r) {
      var R = F.races[r];
      return '<th scope="col" class="' + R.faction.toLowerCase() + '">' + (R.short ? R.short + "<small>" + (R.faction === "Alliance" ? "Alliance" : "Horde") + "</small>" : R.name) + "</th>";
    }).join("");
    var rows = Object.keys(F.classes).map(function (c) {
      var C = F.classes[c];
      return '<tr><th scope="row" style="color:' + C.color + '"><a href="#' + c + '" style="color:inherit">' + C.name + "</a></th>" + raceKeys.map(function (r) {
        var t = C.tiers[r];
        if (!t) return '<td class="nope" aria-label="not available">·</td>';
        return '<td><a class="cell tier-' + t[0] + '" href="leveling.html#' + r + "-" + c + '" title="' + esc(F.races[r].name + " " + C.name + ": " + F.TIER[t[0]] + ". " + t[1]) + '">' +
          "★★★".slice(0, t[0]) + '<span class="sr">' + F.TIER[t[0]] + "</span></a></td>";
      }).join("") + "</tr>";
    }).join("");
    box.innerHTML = '<div class="matrix-scroll"><table class="matrix"><thead><tr><td></td>' + head + "</tr></thead><tbody>" + rows + "</tbody></table></div>" +
      '<p class="legend"><span class="cell tier-3">★★★</span> Top pick <span class="cell tier-2">★★</span> Strong <span class="cell tier-1">★</span> Fine · <span class="nope">·</span> not available. Click a cell for its leveling guide; hover for the reason.</p>';
  }

  /* =================================================================== professions page */
  function renderProfessions() {
    var byClass = Object.keys(F.classes).map(function (k) {
      var C = F.classes[k], P = C.profs;
      return '<tr><th scope="row" style="color:' + C.color + '"><a href="classes.html#' + k + '" style="color:inherit">' + C.name + "</a></th>" +
        "<td>" + profPair(P.level) + '<br><span class="why">' + P.levelWhy + "</span></td>" +
        "<td>" + P.end.map(function (e) { return "<div><strong>" + e[0] + ":</strong> " + profPair(e[1]) + "</div>"; }).join("") + "</td></tr>";
    }).join("");
    $("#pairs").innerHTML = '<table class="pairs"><thead><tr><th scope="col">Class</th><th scope="col">Level with</th><th scope="col">At 60</th></tr></thead><tbody>' + byClass + "</tbody></table>";

    var note = document.getElementById("prof-end-note");
    if (note) note.textContent = F.profEndNote;
    var groups = [["gather", "Gathering"], ["craft", "Crafting"], ["secondary", "Secondary: take all three"]];
    $("#proflist").innerHTML = groups.map(function (g) {
      var ids = Object.keys(F.professions).filter(function (id) { return F.professions[id].type === g[0]; });
      return '<h3 class="group-h">' + g[1] + '</h3><div class="profcards">' + ids.map(function (id) {
        var p = F.professions[id];
        var users = Object.keys(F.classes).filter(function (c) {
          var P = F.classes[c].profs; return P.level.indexOf(id) !== -1 || P.end.some(function (e) { return e[1].indexOf(id) !== -1; });
        });
        return '<article class="frame profcard prof-' + p.type + '" id="' + id + '" data-reveal>' +
          '<h4><span aria-hidden="true">' + p.icon + "</span> " + p.name + "</h4>" +
          '<p class="makes">' + p.makes + "</p><p>" + p.why + "</p>" +
          (p.forever.length ? '<p class="pair-label">New in Forever</p><ul>' + p.forever.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>" : "") +
          '<p class="pair-label">Camp objects</p><p class="camp"><span>' + p.camp[0] + "</span> → <span>" + p.camp[1] + "</span> → <span>" + p.camp[2] + '</span><br><em>' + p.camp[3] + "</em></p>" +
          (p.route ? '<p class="pair-label">Cheap route</p><table class="talents"><tbody>' + p.route.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>"; }).join("") + "</tbody></table>" : "") +
          (users.length ? '<p class="users">Suggested for: ' + users.map(function (c) { return '<a href="classes.html#' + c + '" style="color:' + F.classes[c].color + '">' + F.classes[c].name + "</a>"; }).join(", ") + "</p>" : "") +
          (p.verify ? '<p class="verify">Verify in game: ' + p.verify + "</p>" : "") +
          "</article>";
      }).join("") + "</div>";
    }).join("");
    reveal($("#proflist"));
  }

  /* =================================================================== level 60 page */
  function renderEndgame() {
    var E = F.endgame;
    function rows(list) { return list.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td></tr>"; }).join(""); }
    function tbl(list) { return '<table class="talents wide"><tbody>' + rows(list) + "</tbody></table>"; }
    function fill(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }

    fill("eg-raids", E.raids.map(function (r) {
      return '<article class="frame profcard"><h4>' + r.name + ' <span class="lv">' + r.size + " players</span></h4><p class=\"makes\">" + r.bosses + (r.bosses > 1 ? " bosses" : " boss") + " · " + r.where + "</p><p>" + r.note + '</p><p class="pair-label">Attunement</p><p>' + r.attune + "</p></article>";
    }).join(""));
    fill("eg-rules", E.raidRules.map(function (r) { return "<li>" + r + "</li>"; }).join(""));
    fill("eg-attune", ["Alliance", "Horde"].map(function (f) {
      return '<section><h3 class="' + f.toLowerCase() + '-h">' + f + "</h3><ol class=\"miles\">" + E.attune[f].map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol></section>";
    }).join(""));
    fill("eg-dungeons", '<table class="talents wide"><thead><tr><th scope="col">Dungeon</th><th scope="col">Level</th><th scope="col">Where</th><th scope="col">Why go</th></tr></thead><tbody>' +
      E.dungeons.map(function (d) { return "<tr><td>" + d[0] + "</td><td>" + d[1] + "</td><td>" + d[2] + "</td><td>" + d[3] + "</td></tr>"; }).join("") + "</tbody></table>");
    fill("eg-ladder", E.ladder.map(function (l, i) {
      return '<li class="step step-gear"><div class="step-body"><p class="step-meta"><span class="lv">' + (i + 1) + "</span></p><h4>" + l[0] + "</h4><p>" + l[1] + "</p>" + (l[2] ? '<p class="verify">' + l[2] + "</p>" : "") + "</div></li>";
    }).join(""));
    fill("eg-ladder-src", E.ladderSrc);
    fill("eg-stats", tbl(E.stats) + '<p class="verify">' + E.statsVerify + "</p>");
    fill("eg-consumables", tbl(E.consumables));
    fill("eg-enchants", tbl(E.enchants));
    fill("eg-reps", tbl(E.reps) + '<p class="verify">' + E.repsVerify + "</p>");
    fill("eg-mount", E.mount);
    fill("eg-pvp", E.pvp.map(function (p) { return "<li>" + p + "</li>"; }).join(""));
    fill("eg-tiers", '<p class="verify">' + E.tiers.note + '</p><div class="guide-grid">' + E.tiers.dps.map(function (t) {
      return "<section><h3>Raid damage: " + t[0] + "</h3>" + '<table class="talents tierlist"><tbody>' + t[1].map(function (r) { return '<tr><td><span class="tier tier-' + r[0] + '">' + r[0] + "</span></td><td>" + r[1] + "</td></tr>"; }).join("") + "</tbody></table></section>";
    }).join("") + "</div><p>" + E.tiers.agree + "</p><p><strong>Tanks:</strong> " + E.tiers.tanks + "</p><p><strong>Healers:</strong> " + E.tiers.healers + "</p><p><strong>Leveling:</strong> " + E.tiers.leveling + "</p>");

    var keys = Object.keys(E.classes);
    fill("eg-classnav", keys.map(function (k) { return '<a href="#' + k + '" style="--cc:' + F.classes[k].color + '">' + F.classes[k].name + "</a>"; }).join(""));
    fill("eg-classes", keys.map(function (k) {
      var c = E.classes[k], C = F.classes[k], P = C.profs;
      return '<article class="frame classcard" id="' + k + '" style="--cc:' + C.color + '"><header class="classcard-head"><h2>' + C.name + '</h2><p class="roles">' + uniqueRoles(C) + "</p></header>" +
        "<p>" + c.summary + '</p><div class="classcard-grid"><section><h3>Specs</h3><ul class="endpairs">' +
        c.picks.map(function (p) { return "<li><strong>" + p[0] + ":</strong> " + p[1] + (p[2] ? " <code>" + p[2] + "</code>" : "") + "<br><span>" + p[3] + "</span></li>"; }).join("") + "</ul></section>" +
        "<section><h3>Stats</h3><p>" + c.stats + '</p><h3>Professions at 60</h3><ul class="endpairs">' + P.end.map(function (e) {
          return "<li><strong>" + e[0] + ":</strong> " + profPair(e[1]) + "<br><span>" + e[2] + "</span></li>"; }).join("") + "</ul></section></div>" +
        '<footer class="classcard-foot"><a class="race-link" href="classes.html#' + k + '">Leveling build and talent order</a></footer></article>';
    }).join("") + '<p class="note" style="text-align:center">' + E.classNote + "</p>");
    fill("eg-sources", E.sources.map(function (s) { return '<li><a href="' + s[1] + '">' + s[0] + "</a></li>"; }).join(""));
    fill("eg-checked", E.checked);
  }

  function uniqueRoles(c) {
    var seen = {};
    c.specs.forEach(function (s) { s[1].split(" ").forEach(function (r) { seen[r] = 1; }); });
    return roleBadges(Object.keys(seen).sort(function (a, b) { return "tank heal dps".indexOf(a) - "tank heal dps".indexOf(b); }).join(" "));
  }

  /* =================================================================== leveling page */
  function renderPicker() {
    var factions = { Alliance: [], Horde: [] };
    Object.keys(F.races).forEach(function (r) { factions[F.races[r].faction].push(r); });
    $(".race-pick").innerHTML = Object.keys(factions).map(function (f) {
      return '<div class="faction faction-' + f.toLowerCase() + '"><h3>' + f + '</h3><div class="pick-row">' +
        factions[f].map(function (r) {
          return '<button type="button" class="pick" data-race="' + r + '" aria-pressed="false">' + raceName(r) + "</button>";
        }).join("") + "</div></div>";
    }).join("");
  }

  var state = { race: null, cls: null };
  function setFromHash() {
    var h = decodeURIComponent(location.hash.slice(1)).split("-");
    var r = h[0], c = h[1];
    if (F.races[r]) {
      state.race = r;
      state.cls = c && F.races[r].classes.indexOf(c) !== -1 ? c : null;
    }
    renderClassPick(); renderGuide();
  }
  function go(race, cls) {
    var h = race + (cls ? "-" + cls : "");
    if (location.hash.slice(1) !== h) history.replaceState(null, "", "#" + h);
    state.race = race; state.cls = cls;
    renderClassPick(); renderGuide();
  }
  function renderClassPick() {
    document.querySelectorAll("[data-race]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-race") === state.race)); });
    var box = $(".class-pick");
    if (!state.race) { box.innerHTML = '<p class="hint">Choose a race first.</p>'; return; }
    var race = F.races[state.race];
    box.innerHTML = race.classes.map(function (c) {
      var cl = F.classes[c];
      return '<button type="button" class="pick pick-class" style="--cc:' + cl.color + '" data-class="' + c + '" aria-pressed="' + (c === state.cls) + '">' +
        cl.name + (race.newCombo.indexOf(c) !== -1 ? ' <span class="new">new</span>' : "") +
        '<span class="pickstars tier-' + cl.tiers[state.race][0] + '" title="' + F.TIER[cl.tiers[state.race][0]] + '">' + "★★★".slice(0, cl.tiers[state.race][0]) + "</span></button>";
    }).join("") + '<p class="hint">Stars show how well this race suits each class: ★★★ top pick, ★★ strong, ★ fine. Full grid on the <a href="classes.html">class page</a>.</p>';
  }

  var buildSteps = F.steps; /* lives in build-data.js so the Coach and the addon builder share it */

  var BRACKETS = [[1, 5, "The first steps"], [6, 10, "Talents unlock"], [11, 15, "Leaving home"], [16, 20, "First dungeons"],
    [21, 25, "Out into the world"], [26, 30, "Contested ground"], [31, 35, "The long middle"], [36, 40, "Earning your mount"],
    [41, 45, "Deserts and jungles"], [46, 50, "The last old zones"], [51, 55, "Endgame zones"], [56, 60, "The road to 60"]];
  var CAP = BRACKETS[BRACKETS.length - 1][1];
  function bracketOf(level) {
    for (var i = 0; i < BRACKETS.length; i++) if (level >= BRACKETS[i][0] && level <= BRACKETS[i][1]) return i;
    return level > CAP ? BRACKETS.length - 1 : 0;
  }

  function renderGuide() {
    var out = $("#guide");
    if (!state.race || !state.cls) {
      out.innerHTML = state.race ? '<p class="hint big">Now choose a class.</p>' : "";
      updateBar(null);
      return;
    }
    var race = state.race, cls = state.cls;
    var R = F.races[race], C = F.classes[cls], route = F.routes[R.start];
    var key = race + "-" + cls;
    var steps = buildSteps(race, cls);
    /* one talent step per bracket, filled from the build picked in the planner above */
    if (talentBuildsFor(cls).length) {
      BRACKETS.forEach(function (b, bi) {
        var from = Math.max(b[0], F.talentBuilds.first);
        if (from > b[1]) return;
        steps.push({ id: "t" + bi, from: from, to: b[1], title: "Talent points: level " + (from === b[1] ? from : from + "–" + b[1]),
                     html: '<span class="tstep" data-tstep="' + from + "-" + b[1] + '">' + talentStepHtml(cls, from, b[1]) + "</span>", use: [], opts: {}, kind: "talent", order: 1.2 });
      });
      steps.sort(function (a, b) {
        if (a.kind === "setup") return -1; if (b.kind === "setup") return 1;
        return a.from - b.from || a.order - b.order;
      });
    }
    var done = load("lvl:" + key, []);

    var racials = R.racials.map(function (r) { return "<li><strong>" + r[0] + "</strong>: " + r[1] + "</li>"; }).join("");

    // addon loadout: every addon this guide calls for
    var used = {};
    steps.forEach(function (s) { s.use.forEach(function (u) { used[typeof u === "string" ? u : u[0]] = 1; }); });
    ["questie", "wisp", "pawn", "dj", "bis", "atlas", "gearquest"].forEach(function (k) { used[k] = 1; });
    var loadout = Object.keys(used).map(function (k) {
      var a = F.addons[k];
      return '<li class="q-' + a.q + '"><strong>' + a.name + "</strong>" + (a.cmd ? " <code>" + a.cmd + "</code>" : "") +
        (a.installed ? ' <span class="have">in installer</span>' : ' <a class="get" href="' + a.url + '">CurseForge</a>') +
        "<br><span>" + a.what + "</span></li>";
    }).join("");

    var html = '<div class="guide-head frame" style="--cc:' + C.color + '" data-reveal>' +
      '<p class="kicker">' + R.faction + " · " + route.name + "</p>" +
      "<h2>" + (R.short || R.name) + " " + C.name + (R.newCombo.indexOf(cls) !== -1 ? ' <span class="new">new in Forever</span>' : "") + "</h2>" +
      (R.pack ? '<p class="note">Skyborne need the Skyborne Heroic Pack or a higher edition.</p>' : "") +
      '<div class="guide-grid">' +
        "<section><h3>Racials that matter</h3><ul>" + racials + "</ul></section>" +
        '<section id="talent-plan"><h3>Level as ' + C.level + ' <a class="small" href="classes.html#' + cls + '">class guide</a></h3><p>' + C.levelWhy + "</p>" +
          talentPlan(cls, 6) + "</section>" +
      "</div></div>" +
      buildCard(race, cls) +
      '<details class="frame loadout" data-reveal open><summary>Addon loadout for this guide</summary><ul>' + loadout + "</ul>" +
      '<p class="note">Missing ones install with <code>tools/install_addons.py</code> on the <a href="index.html#addons">main page</a>, or from CurseForge with WoW Forever selected.</p></details>';

    var me = load("me", null);
    var myLevel = me && me.race === race && me.cls === cls ? me.level : null;
    html += '<form class="frame levelset" data-reveal><label for="mylevel">I’m level</label> <input id="mylevel" type="number" inputmode="numeric" min="1" max="' + CAP + '" value="' + (myLevel || "") + '" placeholder="?"> ' +
      '<button type="submit" class="pick">Jump there</button> <span class="hint">Ticks off everything below your level and opens your bracket. ' +
      'Or let the <a href="coach.html">Coach</a> read it from the game.</span></form>';

    steps.forEach(function (s) { s.bracket = bracketOf(s.from); });
    BRACKETS.forEach(function (b, bi) {
      var inB = steps.filter(function (s) { return s.bracket === bi; });
      if (!inB.length) return;
      html += '<details class="bracket" data-bracket="' + bi + '"><summary class="bracket-h"><span>Level ' + b[0] + "–" + b[1] + "</span> " + b[2] + '<em class="bracket-count"></em></summary><ol class="steps">';
      inB.forEach(function (s) {
        var lv = s.from === s.to ? s.from : s.from + "–" + s.to;
        var ds = [].concat(s.opts.dungeon || []).map(function (k) { return F.dungeons[k]; });
        html += '<li class="step step-' + s.kind + '"><label class="step-check"><input type="checkbox" data-step="' + s.id + '"' + (done.indexOf(s.id) !== -1 ? " checked" : "") + '><span class="sr">Done</span></label>' +
          '<div class="step-body"><p class="step-meta"><span class="lv">' + lv + "</span>" + kindLabel(s.kind) + "</p>" +
          "<h4>" + s.title + "</h4><p>" + s.html + "</p>" +
          ds.map(function (d) {
            return '<div class="dungeon"><p><strong>' + d.name + "</strong>" + (d.isNew ? ' <span class="new">new</span>' : "") + " · level " + d.lvl + " · " + d.where + "</p>" +
               (d.quests ? "<p>Quests: " + d.quests + "</p>" : "") + (d.loot ? "<p>" + d.loot + "</p>" : "") + (d.verify ? '<p class="verify">' + d.verify + "</p>" : "") + "</div>";
          }).join("") +
          (s.opts.verify ? '<p class="verify">Verify in game: ' + s.opts.verify + "</p>" : "") +
          (s.use.length ? '<p class="chips">' + s.use.map(addonChip).join("") + "</p>" : "") +
          "</div></li>";
      });
      html += "</ol></details>";
    });
    html += '<div class="frame next20" data-reveal><h3>Level ' + CAP + '</h3><p>That’s the leveling done. The <a href="endgame.html#' + cls + '">Level 60 page</a> covers what to do next as a ' + C.name + ": dungeons to run, gear to chase, and the raid checklist.</p></div>";
    out.innerHTML = html;
    reveal(out);

    var boxes = Array.prototype.slice.call(out.querySelectorAll("[data-step]"));
    var byId = {};
    steps.forEach(function (s) { byId[s.id] = s; });
    var sections = Array.prototype.slice.call(out.querySelectorAll("details.bracket"));
    function sync(announce, box) {
      done = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.getAttribute("data-step"); });
      save("lvl:" + key, done);
      var lastLevel = 1;
      boxes.forEach(function (b) {
        b.closest(".step").classList.toggle("is-done", b.checked);
        if (b.checked) lastLevel = Math.max(lastLevel, byId[b.getAttribute("data-step")].to);
      });
      sections.forEach(function (sec) {
        var inSec = sec.querySelectorAll("[data-step]"), n = sec.querySelectorAll("[data-step]:checked").length;
        sec.querySelector(".bracket-count").textContent = n + " / " + inSec.length;
        sec.classList.toggle("all-done", n === inSec.length);
      });
      updateBar({ n: done.length, total: boxes.length, level: Math.min(Math.max(myLevel || 1, lastLevel), CAP) });
      if (announce && box && box.checked) {
        var c = centerOf(box); sparks(c[0], c[1], 10); floatText(c[0] + 30, c[1] - 10, "+1", "xp");
        if (done.length === boxes.length) showBanner("Level " + CAP + "!");
      }
    }
    boxes.forEach(function (b) { b.addEventListener("change", function () { sync(true, b); }); });
    sync(false);

    /* open the bracket you are in: your saved level if you gave one, else the first with an unticked step */
    function openAt(bi, scroll) {
      sections.forEach(function (sec) { sec.open = Number(sec.getAttribute("data-bracket")) === bi; });
      var target = out.querySelector('details.bracket[data-bracket="' + bi + '"]');
      if (target && scroll) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
    var firstOpen = sections.filter(function (sec) { return !sec.classList.contains("all-done"); })[0];
    openAt(myLevel ? bracketOf(myLevel) : firstOpen ? Number(firstOpen.getAttribute("data-bracket")) : 0, false);

    $(".levelset", out).addEventListener("submit", function (e) {
      e.preventDefault();
      var lv = Math.max(1, Math.min(CAP, parseInt($("#mylevel", out).value, 10) || 0));
      if (!lv) return;
      save("me", { race: race, cls: cls, level: lv });
      myLevel = lv;
      /* a step counts as behind you when its whole level range is below your level */
      boxes.forEach(function (b) { var s = byId[b.getAttribute("data-step")]; if (s.to < lv || (s.kind === "setup" && lv > 1)) b.checked = true; });
      sync(false);
      openAt(bracketOf(lv), true);
    });
  }
  function buildCard(race, cls) {
    var C = F.classes[cls], t = C.tiers[race];
    var tops = sortedTiers(cls).filter(function (r) { return C.tiers[r][0] === 3 && r !== race; });
    var verdict = t[0] === 3 ? "One of the best races for a " + C.name + "." :
      "A solid pick. The top picks for " + C.name + " are " + tops.map(function (r) { return '<a href="#' + r + "-" + cls + '">' + raceName(r) + "</a>"; }).join(", ") + ".";
    return '<div class="frame buildcard" style="--cc:' + C.color + '" data-reveal><h3>Your build</h3><div class="guide-grid">' +
      "<section><p class=\"pair-label\">Race fit</p><p>" + tierBadge(t[0]) + " " + t[1] + "</p><p>" + verdict + "</p>" +
        '<details><summary>Every race for ' + C.name + "</summary><ul class=\"tiers\">" + tierList(cls, race) + "</ul></details></section>" +
      "<section>" + profBlock(C, race) +
        '<p class="note">' + F.goldPair[2] + "</p></section>" +
      "</div></div>";
  }
  function kindLabel(k) {
    return { talent: '<span class="kind kind-talent">Talents</span>', prof: '<span class="kind kind-prof">Professions</span>', setup: '<span class="kind">Setup</span>',route: '<span class="kind kind-route">Questing</span>', "class": '<span class="kind kind-class">Class</span>', gear: '<span class="kind kind-gear">Gear &amp; addons</span>' }[k] || "";
  }

  function updateBar(p) {
    var bar = $(".xpbar");
    if (!bar) return;
    bar.hidden = !p;
    if (!p) return;
    var pct = Math.round(p.n / p.total * 100);
    $(".xp-fill", bar).style.width = pct + "%";
    bar.setAttribute("aria-valuenow", pct);
    $(".xp-level b", bar).textContent = p.level;
    $(".xp-text", bar).textContent = p.n + " / " + p.total + " steps";
  }

  reveal(document); // static frames (picker, explainer) fade in too

  if (page === "endgame") renderEndgame();
  if (page === "professions") {
    renderProfessions();
    if (location.hash) { var pt = document.getElementById(location.hash.slice(1)); if (pt) setTimeout(function () { pt.scrollIntoView(); }, 0); }
  }
  if (page === "classes") {
    renderMatrix();
    renderClasses();
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 0); }
  }
  if (page === "leveling") {
    renderPicker();
    document.addEventListener("click", function (e) {
      var r = e.target.closest("[data-race]"), c = e.target.closest("[data-class]");
      if (r) go(r.getAttribute("data-race"), state.cls && F.races[r.getAttribute("data-race")].classes.indexOf(state.cls) !== -1 ? state.cls : null);
      if (c) { go(state.race, c.getAttribute("data-class")); var g = $("#guide"); if (g) g.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }
    });
    window.addEventListener("hashchange", setFromHash);
    setFromHash();
  }
  $(".updated") && ($(".updated").textContent = F.updated + " (patch " + F.patch + ")");
})();
