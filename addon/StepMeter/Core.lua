-- Step Meter: a pedometer for your character.
-- Counts the ground you cover on your own feet (and swimming), turns it into steps using your
-- race's stride, and measures it against real-world walks: your state, the country, the world,
-- the bottom of the ocean, the Moon.
--
-- /steps                 show or hide the meter
-- /steps list            open or close the list of walks (or right-click the meter)
-- /steps state Ohio      pick the state for "Across <state>" (name or two letters)
-- /steps brag            tell your party (or /say) how far you have walked
-- /steps reset           put the meter back in the middle of the screen
--
-- Mounts and flight paths are tracked too, but they are not your steps and do not count.

local GOLD, DIM, GREEN, END = "|cffffd479", "|cffb8a98a", "|cff6fe07a", "|r"
local YARDS_PER_MILE = 1760.0
local BASE_STRIDE = 2.5 / 3 -- yards: the 2.5 ft step most pedometers assume

-- Stride relative to a human, by race file name (second return of UnitRace).
local STRIDE = {
  Human = 1.0, Orc = 1.05, Dwarf = 0.75, NightElf = 1.15, Scourge = 0.95, Tauren = 1.3,
  Gnome = 0.55, Troll = 1.15, Goblin = 0.6, BloodElf = 1.0, Draenei = 1.2,
}

-- Real distances in miles. "up"/"down" ones are straight lines, because walking is the joke.
local GOALS = {
  { id = "field",    miles = 100 / 1760, name = "A football field" },
  { id = "5k",       miles = 3.107,      name = "A 5K" },
  { id = "everest",  miles = 5.498,      name = "Up Mount Everest" },
  { id = "trench",   miles = 6.794,      name = "Down to the bottom of the ocean" },
  { id = "marathon", miles = 26.219,     name = "A marathon" },
  { id = "space",    miles = 62.137,     name = "Up to the edge of space" },
  { id = "iss",      miles = 254,        name = "Up to the Space Station" },
  { id = "500",      miles = 500,        name = "500 miles" },
  { id = "1000",     miles = 1000,       name = "500 more (1,000 miles)" },
  { id = "mordor",   miles = 1779,       name = "The Shire to Mount Doom" },
  { id = "at",       miles = 2198,       name = "The Appalachian Trail" },
  { id = "usa",      miles = 2800,       name = "Across the USA, coast to coast" },
  { id = "earth",    miles = 7918,       name = "Straight through the Earth" },
  { id = "wall",     miles = 13171,      name = "The Great Wall of China" },
  { id = "world",    miles = 24901,      name = "Around the world" },
  { id = "moon",     miles = 238855,     name = "To the Moon" },
  { id = "sun",      miles = 92955807,   name = "To the Sun" },
}

-- Longest dimension of each state, in miles (rounded).
local STATES = {
  AL = { "Alabama", 330 }, AK = { "Alaska", 1480 }, AZ = { "Arizona", 400 }, AR = { "Arkansas", 260 },
  CA = { "California", 770 }, CO = { "Colorado", 380 }, CT = { "Connecticut", 110 }, DE = { "Delaware", 100 },
  FL = { "Florida", 500 }, GA = { "Georgia", 300 }, HI = { "Hawaii's Big Island", 93 }, ID = { "Idaho", 480 },
  IL = { "Illinois", 390 }, IN = { "Indiana", 270 }, IA = { "Iowa", 310 }, KS = { "Kansas", 400 },
  KY = { "Kentucky", 380 }, LA = { "Louisiana", 380 }, ME = { "Maine", 320 }, MD = { "Maryland", 250 },
  MA = { "Massachusetts", 190 }, MI = { "Michigan", 490 }, MN = { "Minnesota", 400 }, MS = { "Mississippi", 340 },
  MO = { "Missouri", 300 }, MT = { "Montana", 630 }, NE = { "Nebraska", 430 }, NV = { "Nevada", 490 },
  NH = { "New Hampshire", 190 }, NJ = { "New Jersey", 170 }, NM = { "New Mexico", 370 }, NY = { "New York", 330 },
  NC = { "North Carolina", 500 }, ND = { "North Dakota", 340 }, OH = { "Ohio", 220 }, OK = { "Oklahoma", 400 },
  OR = { "Oregon", 360 }, PA = { "Pennsylvania", 283 }, RI = { "Rhode Island", 48 }, SC = { "South Carolina", 260 },
  SD = { "South Dakota", 380 }, TN = { "Tennessee", 440 }, TX = { "Texas", 790 }, UT = { "Utah", 350 },
  VT = { "Vermont", 160 }, VA = { "Virginia", 430 }, WA = { "Washington", 360 }, WV = { "West Virginia", 240 },
  WI = { "Wisconsin", 310 }, WY = { "Wyoming", 360 },
}

local db, me          -- account table, this character's table
local stride = BASE_STRIDE
local session = 0     -- yards on foot since login
local pace = 0        -- smoothed yards per second on foot
local main, list, dirty

local function say(msg) DEFAULT_CHAT_FRAME:AddMessage(GOLD .. "Step Meter:" .. END .. " " .. msg) end

-- ---------------------------------------------------------------- formatting
local function commas(n)
  local s = string.format("%.0f", n)
  local k
  repeat s, k = s:gsub("^(%d+)(%d%d%d)", "%1,%2") until k == 0
  return s
end

local function big(n)
  if n >= 1e12 then return string.format("%.1f trillion", n / 1e12) end
  if n >= 1e9 then return string.format("%.1f billion", n / 1e9) end
  if n >= 1e7 then return string.format("%.1f million", n / 1e6) end
  return commas(n)
end

local function miles(yards)
  local mi = yards / YARDS_PER_MILE
  if mi < 0.1 then return commas(yards) .. " yd" end
  if mi < 100 then return string.format("%.1f mi", mi) end
  return commas(mi) .. " mi"
end

local function pct(p)
  if p >= 100 then return "done" end
  if p >= 10 then return string.format("%.0f%%", p) end
  if p >= 0.1 then return string.format("%.1f%%", p) end
  if p >= 0.0001 then return string.format("%.4f%%", p) end
  if p > 0 then return "<0.0001%" end
  return "0%"
end

-- Play time, from hours.
local function playtime(h)
  if h < 1 then return string.format("%d min", math.max(1, math.floor(h * 60))) end
  if h < 48 then return string.format("%.0f hours", h) end
  if h < 24 * 365 then return string.format("%.0f days", h / 24) end
  local years = h / (24 * 365.25)
  if years < 100 then return string.format("%.1f years", years) end
  return big(years) .. " years"
end

-- ---------------------------------------------------------------- numbers
local function own() return me.foot + me.swim end            -- yards under your own power
local function steps(yards) return yards / stride end

local function goals()
  local t = {}
  for _, g in ipairs(GOALS) do t[#t + 1] = g end
  local st = db.state and STATES[db.state]
  if st then t[#t + 1] = { id = "state:" .. db.state, miles = st[2], name = "Across " .. st[1] } end
  table.sort(t, function(a, b) return a.miles < b.miles end)
  return t
end

local function nextGoal()
  local have = own()
  for _, g in ipairs(goals()) do
    if g.miles * YARDS_PER_MILE > have then return g end
  end
end

local function today() return date("%Y-%m-%d") end

local function checkGoals()
  local have = own()
  for _, g in ipairs(goals()) do
    if have >= g.miles * YARDS_PER_MILE and not me.hit[g.id] then
      me.hit[g.id] = true
      local msg = "You have walked " .. g.name:sub(1, 1):lower() .. g.name:sub(2) .. "! (" .. commas(steps(have)) .. " steps)"
      say(GREEN .. msg .. END)
      if UIErrorsFrame then UIErrorsFrame:AddMessage(msg, 1, 0.83, 0.47) end
      if PlaySound then pcall(PlaySound, 888) end
    end
  end
end

-- ---------------------------------------------------------------- tracking
local lastX, lastY, lastMap
local acc = 0

local function track(dt)
  if dt > 2 then lastX = nil return end -- loading screen or a long hitch
  local speed = GetUnitSpeed and GetUnitSpeed("player") or 0
  local y, x, _, map
  if UnitPosition then y, x, _, map = UnitPosition("player") end

  local moved
  if x and lastX and map == lastMap then
    moved = math.sqrt((x - lastX) ^ 2 + (y - lastY) ^ 2)
  end
  lastX, lastY, lastMap = x, y, map

  local d = 0
  local taxi = UnitOnTaxi and UnitOnTaxi("player")
  if taxi then
    d = math.min(moved or speed * dt, 120 * dt)
  elseif speed > 0 then
    -- Position says how far you really got (running into a wall is not a step); your speed caps it
    -- so boats, lifts and teleports do not count. No position inside dungeons: fall back to speed.
    d = moved and math.min(moved, speed * dt * 1.5) or speed * dt
  end

  local mode = taxi and "taxi" or (IsMounted and IsMounted()) and "mount" or (IsSwimming and IsSwimming()) and "swim" or "foot"
  me.time = me.time + dt
  local footRate = 0
  if d > 0 then
    me[mode] = me[mode] + d
    if mode == "foot" or mode == "swim" then
      local day = today()
      me.days[day] = (me.days[day] or 0) + d
      session = session + d
      footRate = d / dt
      dirty = true
    end
  end
  pace = pace * 0.85 + footRate * 0.15
  if pace < 0.01 then pace = 0 end
end

-- ---------------------------------------------------------------- windows
local function panel(name, parent)
  local f = CreateFrame("Frame", name, parent)
  local bg = f:CreateTexture(nil, "BACKGROUND")
  bg:SetAllPoints()
  if bg.SetColorTexture then bg:SetColorTexture(0.04, 0.03, 0.02, 0.82) else bg:SetTexture(0.04, 0.03, 0.02, 0.82) end
  return f
end

local function text(f, font, justify)
  local s = f:CreateFontString(nil, "OVERLAY", font)
  s:SetJustifyH(justify or "LEFT")
  s:SetJustifyV("TOP")
  return s
end

local function refreshList()
  if not list or not list:IsShown() then return end
  local have = own()
  local rate = me.time > 60 and steps(have) / (me.time / 3600) or 0 -- steps per hour played
  local names, need, done, eta = {}, {}, {}, {}
  for _, g in ipairs(goals()) do
    local yards = g.miles * YARDS_PER_MILE
    local finished = have >= yards
    local c = finished and GREEN or ""
    names[#names + 1] = c .. g.name .. (finished and END or "")
    need[#need + 1] = big(steps(yards))
    done[#done + 1] = c .. pct(have / yards * 100) .. (finished and END or "")
    eta[#eta + 1] = finished and "" or rate > 0 and playtime(steps(yards - have) / rate) or "-"
  end
  list.names:SetText(table.concat(names, "\n"))
  list.need:SetText(table.concat(need, "\n"))
  list.done:SetText(table.concat(done, "\n"))
  list.eta:SetText(table.concat(eta, "\n"))

  local all, chars = 0, 0
  for _, c in pairs(db.chars) do all = all + (c.foot + c.swim) / (c.stride or BASE_STRIDE) chars = chars + 1 end
  local foot = {
    "Swam " .. miles(me.swim) .. "  -  mount carried you " .. miles(me.mount) .. "  -  flight paths " .. miles(me.taxi),
    "Your stride: " .. string.format("%.1f ft", stride * 3) .. "  -  about " .. commas(steps(have) * 0.04) .. " calories",
  }
  if chars > 1 then foot[#foot + 1] = "All " .. chars .. " characters: " .. commas(all) .. " steps" end
  if not db.state then foot[#foot + 1] = GOLD .. "Add your state: /steps state Ohio" .. END end
  list.foot:SetText(table.concat(foot, "\n"))
  list:SetHeight(58 + list.names:GetStringHeight() + list.foot:GetStringHeight())
end

local function refresh()
  if not main or not main:IsShown() then return end
  local have = own()
  main.count:SetText(commas(steps(have)))
  main.sub:SetText(string.format("today %s  -  %s  -  %s/min",
    commas(steps(me.days[today()] or 0)), miles(have), commas(steps(pace) * 60)))
  local g = nextGoal()
  if g then
    local p = have / (g.miles * YARDS_PER_MILE)
    main.bar:SetValue(p)
    main.barText:SetText(g.name .. "  " .. pct(p * 100))
  else
    main.bar:SetValue(1)
    main.barText:SetText("You walked to the Sun. Go outside.")
  end
  refreshList()
end

local function toggleList()
  if list:IsShown() then list:Hide() else list:Show() end
  db.list = list:IsShown() and true or false
  refresh()
end

local function build()
  main = panel("StepMeterFrame", UIParent)
  main:SetSize(250, 78)
  main:SetFrameStrata("LOW")
  main:SetClampedToScreen(true)
  main:SetMovable(true)
  main:EnableMouse(true)
  main:RegisterForDrag("LeftButton")
  main:SetScript("OnDragStart", main.StartMoving)
  main:SetScript("OnDragStop", function(self)
    self:StopMovingOrSizing()
    local point, _, rel, x, y = self:GetPoint(1)
    db.pos = { point, rel, x, y }
  end)
  main:SetScript("OnMouseUp", function(_, button) if button == "RightButton" then toggleList() end end)
  main:SetScript("OnEnter", function(self)
    if not GameTooltip then return end
    GameTooltip:SetOwner(self, "ANCHOR_TOP")
    GameTooltip:AddLine("Step Meter")
    GameTooltip:AddLine("Drag to move. Right-click for the list of walks.", 1, 1, 1)
    GameTooltip:Show()
  end)
  main:SetScript("OnLeave", function() if GameTooltip then GameTooltip:Hide() end end)
  local p = db.pos
  if p then main:SetPoint(p[1], UIParent, p[2], p[3], p[4]) else main:SetPoint("CENTER", 0, -200) end

  local title = text(main, "GameFontNormalSmall")
  title:SetPoint("TOPLEFT", 8, -6)
  title:SetText("Step Meter")
  main.count = text(main, "GameFontHighlightLarge", "RIGHT")
  main.count:SetPoint("TOPRIGHT", -8, -5)
  main.sub = text(main, "GameFontHighlightSmall")
  main.sub:SetPoint("TOPLEFT", 8, -28)
  main.sub:SetTextColor(0.72, 0.66, 0.54)

  local bar = CreateFrame("StatusBar", nil, main)
  bar:SetPoint("BOTTOMLEFT", 8, 8)
  bar:SetPoint("BOTTOMRIGHT", -8, 8)
  bar:SetHeight(16)
  bar:SetStatusBarTexture("Interface\\TargetingFrame\\UI-StatusBar")
  bar:SetStatusBarColor(0.79, 0.55, 0.16)
  bar:SetMinMaxValues(0, 1)
  local barBg = bar:CreateTexture(nil, "BACKGROUND")
  barBg:SetAllPoints()
  if barBg.SetColorTexture then barBg:SetColorTexture(1, 1, 1, 0.08) else barBg:SetTexture(1, 1, 1, 0.08) end
  main.bar = bar
  main.barText = text(bar, "GameFontHighlightSmall", "CENTER")
  main.barText:SetPoint("CENTER", 0, 1)

  list = panel("StepMeterList", main)
  list:SetWidth(520)
  list:SetPoint("TOPLEFT", main, "BOTTOMLEFT", 0, -4)
  list:EnableMouse(true)
  list:SetScript("OnMouseUp", function(_, button) if button == "RightButton" then toggleList() end end)
  local function head(label, justify, point, x)
    local h = text(list, "GameFontNormalSmall", justify)
    h:SetPoint(point, x, -8)
    h:SetText(label)
    local col = text(list, "GameFontHighlightSmall", justify)
    col:SetPoint(point, x, -26)
    col:SetSpacing(3)
    return col
  end
  list.names = head("How many steps to walk...", "LEFT", "TOPLEFT", 10)
  list.need = head("Steps", "RIGHT", "TOPRIGHT", -200)
  list.done = head("You", "RIGHT", "TOPRIGHT", -120)
  list.eta = head("Play time left", "RIGHT", "TOPRIGHT", -10)
  list.foot = text(list, "GameFontHighlightSmall")
  list.foot:SetPoint("BOTTOMLEFT", 10, 10)
  list.foot:SetSpacing(3)
  list.foot:SetTextColor(0.72, 0.66, 0.54)
  if not db.list then list:Hide() end
  if db.hidden then main:Hide() end
end

-- ---------------------------------------------------------------- commands
local function findState(q)
  q = q:lower():gsub("^%s+", ""):gsub("%s+$", "")
  if STATES[q:upper()] then return q:upper() end
  for code, st in pairs(STATES) do
    if st[1]:lower() == q or (code == "HI" and q == "hawaii") then return code end
  end
end

local function brag()
  local have = own()
  local line = string.format("%s steps on foot (%s).", commas(steps(have)), miles(have))
  local g = nextGoal()
  if g then
    line = line .. " Next: " .. g.name:sub(1, 1):lower() .. g.name:sub(2) .. " (" .. pct(have / (g.miles * YARDS_PER_MILE) * 100) .. ")."
  end
  local moon = 238855 * YARDS_PER_MILE
  if have < moon then line = line .. " Only " .. big(steps(moon - have)) .. " more to the Moon." end
  SendChatMessage(line, IsInGroup and IsInGroup() and "PARTY" or "SAY")
end

SLASH_STEPMETER1 = "/steps"
SLASH_STEPMETER2 = "/stepmeter"
SlashCmdList.STEPMETER = function(msg)
  if not main then return end
  local cmd, rest = (msg or ""):match("^%s*(%S*)%s*(.-)%s*$")
  cmd = cmd:lower()
  if cmd == "" then
    if main:IsShown() then main:Hide() else main:Show() end
    db.hidden = not main:IsShown() or nil
    refresh()
  elseif cmd == "list" then
    main:Show() db.hidden = nil
    toggleList()
  elseif cmd == "state" then
    local code = findState(rest)
    if not code then say("I don't know that state. Try /steps state Ohio or /steps state OH.") return end
    db.state = code
    say("Across " .. STATES[code][1] .. " is " .. commas(STATES[code][2]) .. " miles: "
      .. commas(steps(STATES[code][2] * YARDS_PER_MILE)) .. " steps.")
    checkGoals() refresh()
  elseif cmd == "brag" then
    brag()
  elseif cmd == "reset" then
    db.pos = nil
    main:ClearAllPoints() main:SetPoint("CENTER", 0, -200) main:Show() db.hidden = nil
    refresh()
  else
    say("/steps  -  /steps list  -  /steps state <name>  -  /steps brag  -  /steps reset")
  end
end

-- ---------------------------------------------------------------- startup
local function init()
  StepMeterDB = StepMeterDB or {}
  db = StepMeterDB
  db.chars = db.chars or {}
  local key = UnitName("player") .. " - " .. (GetRealmName and GetRealmName() or "")
  me = db.chars[key] or {}
  db.chars[key] = me
  for _, k in ipairs({ "foot", "swim", "mount", "taxi", "time" }) do me[k] = me[k] or 0 end
  me.days = me.days or {}
  me.hit = me.hit or {}

  local _, race = UnitRace("player")
  stride = BASE_STRIDE * (STRIDE[race] or 1)
  me.stride = stride

  -- keep a month of daily totals
  local cutoff = date("%Y-%m-%d", time() - 31 * 86400)
  for day in pairs(me.days) do if day < cutoff then me.days[day] = nil end end

  build()
  refresh()
end

local driver = CreateFrame("Frame")
driver:RegisterEvent("PLAYER_LOGIN")
driver:SetScript("OnEvent", function(self)
  init()
  local shown = 0
  self:SetScript("OnUpdate", function(_, elapsed)
    acc = acc + elapsed
    shown = shown + elapsed
    if acc >= 0.2 then
      local dt = acc
      acc = 0
      track(dt)
    end
    if shown >= 0.5 then
      shown = 0
      if dirty then dirty = false checkGoals() end
      refresh()
    end
  end)
end)
