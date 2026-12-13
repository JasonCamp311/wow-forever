// Data checks for the guide: node tools/check.mjs [path/to/WoWState.lua]
// With a WoWState file it also runs the Coach on every character in it (the file is only read).
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
globalThis.window = globalThis;
for (const f of ["guide-data", "leveling60-data", "class60-data", "build-data", "endgame-data", "talent-data"]) require(join(root, f + ".js"));
const F = globalThis.FOREVER, Coach = require(join(root, "coach.js")), LuaSV = require(join(root, "lua-sv.js"));
let bad = 0;
const fail = (m) => { bad++; console.log("FAIL " + m); };

let combos = 0;
for (const race of Object.keys(F.races)) for (const cls of F.races[race].classes) {
  combos++;
  const steps = F.steps(race, cls), ids = new Set(), covered = new Set();
  for (const s of steps) {
    if (ids.has(s.id)) fail(`${race}-${cls}: duplicate step id ${s.id}`);
    ids.add(s.id);
    if (!(s.from >= 1 && s.from <= 60 && s.to >= s.from && s.to <= 60)) fail(`${race}-${cls}: bad levels on "${s.title}"`);
    for (const u of s.use) if (!F.addons[typeof u === "string" ? u : u[0]]) fail(`${race}-${cls}: unknown addon in "${s.title}"`);
    for (const d of [].concat(s.opts.dungeon || [])) if (!F.dungeons[d]) fail(`${race}-${cls}: unknown dungeon ${d}`);
    if (/\{(class|p1|p2|why|race)\}/.test(s.html)) fail(`${race}-${cls}: unfilled placeholder in "${s.title}"`);
    if (s.kind === "route") for (let l = s.from; l <= s.to; l++) covered.add(l);
  }
  for (let l = 1; l <= 60; l++) if (!covered.has(l)) fail(`${race}-${cls}: no route step covers level ${l}`);
  if (!F.classes[cls].tiers[race]) fail(`${race}-${cls}: no race tier`);
}
for (const [k, C] of Object.entries(F.classes)) {
  if (!C.core || !C.rotation) fail(`${k}: no core talents or rotation`);
  if (!F.endgame.classes[k]) fail(`${k}: no level 60 entry`);
  for (const p of C.profs.level.concat(...C.profs.end.map((e) => e[1]))) if (!F.professions[p]) fail(`${k}: unknown profession ${p}`);
  const last = C.talents.rows[C.talents.rows.length - 1][0];
  if (!/60/.test(last)) fail(`${k}: talent rows stop at ${last}`);
}
for (const k of Object.keys(F.classes)) {
  const bs = (F.talentBuilds.classes[k] || []);
  if (bs.length < 2) fail(`${k}: fewer than two talent builds`);
  for (const b of bs) {
    if (b.points.length !== 51) fail(`${b.id}: ${b.points.length} talent points`);
    const n = {}; b.points.forEach((i) => { n[i] = (n[i] || 0) + 1; if (n[i] > b.nodes[i][1]) fail(`${b.id}: ${b.nodes[i][0]} over max rank`); });
  }
}
console.log(`${combos} guides checked, ${bad} problem(s)`);

if (process.argv[2]) {
  const db = LuaSV.parse(readFileSync(process.argv[2], "utf8")).WoWStateDB;
  for (const c of Coach.characters(db)) {
    const r = Coach.analyze(db.characters[c.key], F);
    console.log(`\n== level ${r.level} ${r.raceName} ${r.className} -> guide ${r.race}-${r.cls}, ${r.route.length} route step(s), ${r.classSteps.length} upcoming`);
    for (const s of r.route) console.log(`   route ${s.from}-${s.to}: ${s.title}`);
    r.next.forEach((f, i) => console.log(`   NEXT ${i + 1}. ${f.area}: ${f.text.replace(/<[^>]+>/g, "")}`));
    console.log("   scores: " + r.scores.map((s) => `${s.area} ${s.score} (${s.label})`).join(", ") + (r.nextTalent ? ` | next talent: ${r.nextTalent}` : ""));
    for (const f of r.findings) console.log(`   [${f.sev}] ${f.area}: ${f.text.replace(/<[^>]+>/g, "")}`);
  }
}
process.exit(bad ? 1 : 0);
