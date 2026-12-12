-- ForeverCoach: reads the character snapshot that the WoWState addon keeps in WoWStateDB and
-- shows where to quest next, what your class unlocks soon, and what is holding your character back.
-- Guide text comes from Data.lua, which is generated from the Forever Field Guide website
-- (tools/build_addon.mjs). Do not edit Data.lua by hand.
--
-- /coach          open or close the window
-- /coach now      print the short version to chat
-- /coach reset    put the window back in the middle of the screen

local ADDON = ...
local D = ForeverCoachData
local K = D and D.rules

ForeverCoachDB = ForeverCoachDB or {}

local GOLD, DIM, RED, GREEN, BLUE = "|cffffd479", "|cffb8a98a", "|cffff6b5a", "|cff6fe07a", "|cff6fb7ff"
local END = "|r"

local PRIMARY = { "Alchemy", "Blacksmithing", "Enchanting", "Engineering", "Herbalism", "Leatherworking", "Mining", "Skinning", "Tailoring" }
local SECONDARY = { "Cooking", "First Aid", "Fishing" }

local function say(msg) DEFAULT_CHAT_FRAME:AddMessage(GOLD .. "Coach:" .. END .. " " .. msg) end

-- WoWState writes lists as arrays; walk them without assuming there are no holes.
local function each(t, fn)
  if type(t) ~= "table" then return end
  for _, v in pairs(t) do if type(v) == "table" then fn(v) end end
end

local function coins(copper)
  local g, s = math.floor(copper / 10000), math.floor(copper % 10000 / 100)
  if g > 0 then return g .. "g " .. s .. "s" end
  return s .. "s"
end

-- ---------------------------------------------------------------- snapshot
local function snapshot()
  local db = WoWStateDB
  if type(db) ~= "table" or type(db.characters) ~= "table" then return nil, "nodb" end
  local name, realm = UnitName("player"), GetRealmName and GetRealmName()
  local snap = (realm and realm ~= "" and db.characters[name .. " - " .. realm]) or db.characters[name]
  if not snap then
    -- match on the character name alone in case the realm part is spelled differently
    for key, s in pairs(db.characters) do
      if type(s) == "table" and type(s.character) == "table" and s.character.name == name then snap = s break end
    end
  end
  if not snap then return nil, "nochar" end
  return snap
end

local function raceKey(race, faction)
  local r = D.races[race]
  if r then return r end
  if race and race:lower():find("skyborne", 1, true) then return D.skyborne[faction] end
end

-- ---------------------------------------------------------------- analysis
-- Returns { level=, class=, guide=, findings = { {sev, area, text} }, route = {step}, soon = {step} }
local function analyze(snap)
  local ch = snap.character or {}
  -- level, gold and class are cheap to read live, so they are never stale
  local level = UnitLevel("player") or ch.level or 1
  local _, classFile = UnitClass("player")
  classFile = classFile or ch.classFile
  local faction = UnitFactionGroup("player") or ch.faction
  local race = raceKey(ch.race or UnitRace("player"), faction)
  local C = D.classes[classFile]
  local money = (GetMoney and GetMoney()) or ch.money or 0
  local out = { level = level, class = C, findings = {}, route = {}, soon = {} }
  local function add(sev, area, text) table.insert(out.findings, { sev = sev, area = area, text = text }) end

  -- talents
  local spent, have = 0, {}
  each(snap.talents and snap.talents.nodes, function(n)
    spent = spent + (n.rank or 0)
    if n.name then have[n.name] = n.rank or 0 end
  end)
  local unspent = snap.talents and tonumber(snap.talents.unspentPoints)
  if not unspent then unspent = math.max(0, level - (K.firstTalentLevel - 1)) - spent end
  if level >= K.firstTalentLevel and unspent > 0 then
    add("do", "Talents", unspent .. " unspent talent point" .. (unspent > 1 and "s" or "") .. ". Spend before the next pull.")
  end
  if C and C.core and level >= K.firstTalentLevel then
    local missing = {}
    for _, t in ipairs(C.core) do
      if level >= t[3] and (have[t[1]] or 0) < t[2] then
        table.insert(missing, t[1] .. " " .. (have[t[1]] or 0) .. "/" .. t[2])
      end
    end
    if #missing > 0 then
      add("tip", "Talents", "The " .. C.spec .. " leveling order has these by now: " .. table.concat(missing, ", ") .. ".")
    end
  end

  -- gear
  local eq, count = {}, 0
  each(snap.equipment, function(it) if it.slotName then eq[it.slotName] = it count = count + 1 end end)
  local empty = {}
  for _, s in ipairs(K.slots) do
    if level >= s[2] and not eq[s[1]] then table.insert(empty, s[3]) end
  end
  -- a snapshot with no gear section says nothing about empty slots
  if count >= 3 and #empty > 0 then add("do", "Gear", "Empty: " .. table.concat(empty, ", ") .. ". " .. K.emptyHint) end
  local old = {}
  for slot, it in pairs(eq) do
    if slot ~= "Shirt" and slot ~= "Tabard" and (it.itemLevel or 0) > 0 then
      local behind = level - it.itemLevel
      local junk = it.quality == "Poor" or (it.quality == "Common" and level >= 15)
      if behind >= K.oldGearGap or (junk and behind >= 3) then
        table.insert(old, { behind, (it.name or slot) .. " (" .. slot .. ", ilvl " .. it.itemLevel .. ")" })
      end
    end
    if it.durabilityMax and it.durabilityMax > 0 and (it.durability or 0) / it.durabilityMax < 0.25 then out.repair = true end
  end
  table.sort(old, function(a, b) return a[1] > b[1] end)
  if #old > 0 then
    local names = {}
    for i = 1, math.min(4, #old) do names[i] = old[i][2] end
    add("do", "Gear", "Replace first: " .. table.concat(names, "; ") .. ". " .. K.gearHint)
  end
  if out.repair then add("do", "Gear", "Something you wear is under 25% durability. Repair.") end
  if level >= 8 and tonumber(snap.equippedBagCount) and snap.equippedBagCount < 4 then
    add("tip", "Bags", snap.equippedBagCount .. " of 4 bag slots filled. " .. K.bagHint)
  end

  -- professions
  local skills = {}
  each(snap.skills, function(s) if s.name then skills[s.name] = s end end)
  if level >= K.profLevel then
    local prim = {}
    for _, p in ipairs(PRIMARY) do if skills[p] then table.insert(prim, p) end end
    if #prim < 2 and C then
      add("do", "Professions", #prim .. " of 2 primary professions. Leveling pair for a " .. C.name .. ": " .. C.profs .. ".")
    end
    for _, p in ipairs(SECONDARY) do
      if not skills[p] then add("do", "Professions", "Learn " .. p .. ". " .. (K.secondary[p] or "")) end
    end
    local all = {}
    for _, p in ipairs(prim) do table.insert(all, p) end
    for _, p in ipairs(SECONDARY) do if skills[p] then table.insert(all, p) end end
    for _, p in ipairs(all) do
      local s = skills[p]
      local rank, max = s.rank or 0, s.maxRank or 0
      if max > 0 and rank >= max - 5 and max < K.profMax then
        for _, r in ipairs(K.profRanks) do
          if r[1] > max then
            if level >= r[3] then add("do", "Professions", p .. " is capped at " .. rank .. "/" .. max .. ". Train " .. r[2] .. ".")
            else add("tip", "Professions", p .. " is capped at " .. rank .. "/" .. max .. " until level " .. r[3] .. ".") end
            break
          end
        end
      end
    end
  end

  -- quests
  local ready, grey, total = {}, {}, 0
  each(snap.questLog, function(q)
    total = total + 1
    if q.complete == true then table.insert(ready, q.title or "?") end
    if q.level and q.level > 0 and q.level <= level - K.greyGap then table.insert(grey, (q.title or "?") .. " (" .. q.level .. ")") end
  end)
  if #ready > 0 then add("do", "Quests", "Ready to hand in: " .. table.concat(ready, ", ", 1, math.min(5, #ready)) .. ".") end
  if #grey > 0 then add("tip", "Quests", "Low XP now: " .. table.concat(grey, ", ", 1, math.min(5, #grey)) .. ". Finish only if on your way.") end

  -- mount money
  for _, m in ipairs(K.mounts) do
    if level >= m.level - 6 and level < m.level + 3 and money < m.cost * 10000 then
      add(level >= m.level and "do" or "tip", "Gold", m.name .. " at " .. m.level .. " costs about " .. m.cost .. "g. You have " .. coins(money) .. ". " .. m.hint)
    end
  end

  -- route and upcoming steps
  local guide = race and classFile and D.guides[race .. "-" .. classFile:lower()]
  if guide then
    for _, id in ipairs(guide) do
      local s = D.steps[id]
      if s.kind == "route" then
        if s.from <= level and s.to >= level then table.insert(out.route, s) end
      elseif s.kind ~= "setup" and s.from > level - 2 and s.from <= level + 4 then
        table.insert(out.soon, s)
      end
    end
    if #out.route == 0 then
      for _, id in ipairs(guide) do
        local s = D.steps[id]
        if s.kind == "route" and s.from > level then table.insert(out.route, s) break end
      end
    end
  end
  -- a different zone from the route is fine; say so
  local zone = (GetRealZoneText and GetRealZoneText()) or (snap.location and snap.location.zone)
  if zone and zone ~= "" and #out.route > 0 then
    local onRoute = false
    for _, s in ipairs(out.route) do
      if (s.title .. " " .. s.text):find(zone, 1, true) then onRoute = true end
    end
    if not onRoute then
      add("tip", "Route", "You're in " .. zone .. ", not this route's stop for level " .. level .. ". Fine while quests are yellow; rejoin at the step above.")
    end
  end
  out.stale = snap.degraded == true
  out.at = snap.dataAtText or snap.collectedAtText
  return out
end

-- ---------------------------------------------------------------- text
local SEV = { ["do"] = RED .. "!" .. END, tip = BLUE .. "+" .. END }

local function levels(s)
  if s.from == s.to then return tostring(s.from) end
  return s.from .. "-" .. s.to
end

local function render(r)
  local L = {}
  local function line(t) table.insert(L, t) end
  line(GOLD .. "Where to quest (level " .. r.level .. ")" .. END)
  if #r.route == 0 then line(DIM .. "No route for this character. Pick your race and class on the website." .. END) end
  for _, s in ipairs(r.route) do
    line("|cffffffff" .. levels(s) .. "  " .. s.title .. END)
    line(s.text)
    line(" ")
  end
  if #r.soon > 0 then
    line(GOLD .. "Coming up" .. END)
    for _, s in ipairs(r.soon) do
      line("|cffffffff" .. s.from .. "  " .. s.title .. END)
      line(s.text)
      line(" ")
    end
  end
  line(GOLD .. "Get stronger" .. END)
  if #r.findings == 0 then line(GREEN .. "Nothing to fix. Go kill things." .. END) end
  for _, f in ipairs(r.findings) do
    line((SEV[f.sev] or "") .. " " .. DIM .. f.area .. ":" .. END .. " " .. f.text)
  end
  if r.class then
    line(" ")
    line(GOLD .. r.class.name .. ": " .. r.class.spec .. END)
    -- only the next few bands: a row is past once its last level is below yours
    local shown = 0
    for _, row in ipairs(r.class.talents) do
      local last = tonumber(row[1]:match("(%d+)%D*$")) or 60
      if last >= r.level and shown < 4 then
        line(DIM .. row[1] .. END .. "  " .. row[2])
        shown = shown + 1
      end
    end
    if r.level >= K.cap and r.class.endgame then line(" ") line(r.class.endgame) end
  end
  line(" ")
  line(DIM .. "Snapshot from WoWState" .. (r.at and (", " .. r.at) or "") .. ". Type /wowstate then Refresh if gear or quests look old. Guide data: " .. D.updated .. "." .. END)
  return table.concat(L, "\n")
end

-- ---------------------------------------------------------------- window
local frame, body, child

local function build()
  frame = CreateFrame("Frame", "ForeverCoachFrame", UIParent, BackdropTemplateMixin and "BackdropTemplate" or nil)
  frame:SetSize(380, 460)
  frame:SetFrameStrata("MEDIUM")
  frame:SetClampedToScreen(true)
  frame:SetMovable(true)
  frame:EnableMouse(true)
  frame:RegisterForDrag("LeftButton")
  frame:SetScript("OnDragStart", frame.StartMoving)
  frame:SetScript("OnDragStop", function(self)
    self:StopMovingOrSizing()
    local point, _, rel, x, y = self:GetPoint(1)
    ForeverCoachDB.pos = { point, rel, x, y }
  end)
  if frame.SetBackdrop then
    frame:SetBackdrop({
      bgFile = "Interface\\ChatFrame\\ChatFrameBackground",
      edgeFile = "Interface\\Tooltips\\UI-Tooltip-Border",
      edgeSize = 14, insets = { left = 3, right = 3, top = 3, bottom = 3 },
    })
    frame:SetBackdropColor(0.05, 0.04, 0.03, 0.92)
    frame:SetBackdropBorderColor(0.79, 0.64, 0.29, 1)
  end
  local p = ForeverCoachDB.pos
  if p then frame:SetPoint(p[1], UIParent, p[2], p[3], p[4]) else frame:SetPoint("CENTER") end

  local title = frame:CreateFontString(nil, "OVERLAY", "GameFontNormalLarge")
  title:SetPoint("TOPLEFT", 14, -12)
  title:SetText("Forever Coach")

  local close = CreateFrame("Button", nil, frame, "UIPanelCloseButton")
  close:SetPoint("TOPRIGHT", -2, -2)

  local refresh = CreateFrame("Button", nil, frame, "UIPanelButtonTemplate")
  refresh:SetSize(80, 22)
  refresh:SetPoint("TOPRIGHT", -34, -9)
  refresh:SetText("Refresh")
  refresh:SetScript("OnClick", function() ForeverCoach_Refresh() end)

  local scroll = CreateFrame("ScrollFrame", "ForeverCoachScroll", frame, "UIPanelScrollFrameTemplate")
  scroll:SetPoint("TOPLEFT", 12, -40)
  scroll:SetPoint("BOTTOMRIGHT", -32, 12)
  child = CreateFrame("Frame", nil, scroll)
  child:SetSize(330, 10)
  scroll:SetScrollChild(child)
  body = child:CreateFontString(nil, "OVERLAY", "GameFontHighlight")
  body:SetPoint("TOPLEFT")
  body:SetWidth(330)
  body:SetJustifyH("LEFT")
  body:SetJustifyV("TOP")
  if body.SetSpacing then body:SetSpacing(3) end
  frame:Hide()
end

local function report()
  local snap, why = snapshot()
  if not snap then
    if why == "nodb" then return nil, "The WoWState addon isn't loaded. Install and enable it, then /reload." end
    return nil, "WoWState has no snapshot of this character yet. Type /wowstate, wait a second, then press Refresh."
  end
  local ok, r = pcall(analyze, snap)
  if not ok then return nil, "Could not read the snapshot: " .. tostring(r) end
  return r
end

function ForeverCoach_Refresh()
  if not frame then build() end
  local r, err = report()
  body:SetText(r and render(r) or (RED .. err .. END))
  child:SetHeight(math.max(10, body:GetStringHeight() + 10))
end

local function toggle()
  if not frame then build() end
  if frame:IsShown() then frame:Hide() else ForeverCoach_Refresh() frame:Show() end
end

local function brief()
  local r, err = report()
  if not r then say(err) return end
  if r.route[1] then say("Level " .. r.level .. ": " .. r.route[1].title .. ".") end
  local n = 0
  for _, f in ipairs(r.findings) do
    if f.sev == "do" and n < 4 then say(f.area .. ": " .. f.text) n = n + 1 end
  end
  if n == 0 then say("Nothing urgent to fix.") end
end

SLASH_FOREVERCOACH1 = "/coach"
SLASH_FOREVERCOACH2 = "/fcoach"
SlashCmdList["FOREVERCOACH"] = function(msg)
  msg = (msg or ""):lower():match("^%s*(.-)%s*$")
  if msg == "now" then brief()
  elseif msg == "reset" then
    ForeverCoachDB.pos = nil
    if frame then frame:ClearAllPoints() frame:SetPoint("CENTER") end
  else toggle() end
end

-- A level-up changes the route and usually adds a talent point: say so once WoWState has re-collected.
local events = CreateFrame("Frame")
events:RegisterEvent("PLAYER_LEVEL_UP")
events:RegisterEvent("PLAYER_LOGIN")
events:SetScript("OnEvent", function(_, event)
  if not D then
    if event == "PLAYER_LOGIN" then say("Data.lua is missing. Reinstall ForeverCoach.") end
    return
  end
  if event == "PLAYER_LOGIN" then
    say("type /coach for your route and a list of what to fix.")
  elseif C_Timer and C_Timer.After then
    C_Timer.After(4, function()
      if frame and frame:IsShown() then ForeverCoach_Refresh() else brief() end
    end)
  end
end)
