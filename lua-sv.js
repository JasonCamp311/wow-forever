/* Reads a WoW SavedVariables file (a Lua table literal) into plain JS values.
   Handles what the game writes: nested tables, ["key"] = value, [n] = value, positional
   entries, strings with escapes, numbers, true/false/nil and -- comments.
   Runs in the browser (window.LuaSV) and in node (module.exports). Nothing leaves the page. */
(function (root) {
  "use strict";

  function parse(text) {
    var i = 0, n = text.length;

    function fail(msg) { throw new Error(msg + " at character " + i); }
    function ws() {
      for (;;) {
        var c = text.charCodeAt(i);
        if (c === 32 || c === 9 || c === 10 || c === 13 || c === 0xFEFF) { i++; continue; }
        if (c === 45 && text.charCodeAt(i + 1) === 45) { // -- comment to end of line
          var e = text.indexOf("\n", i);
          i = e === -1 ? n : e + 1;
          continue;
        }
        return;
      }
    }
    function str() {
      var q = text[i++], out = "", start = i;
      for (;;) {
        if (i >= n) fail("Unclosed string");
        var c = text[i];
        if (c === q) { out += text.slice(start, i); i++; return out; }
        if (c === "\\") {
          out += text.slice(start, i);
          var d = text[i + 1];
          if (d >= "0" && d <= "9") {
            var m = /^\d{1,3}/.exec(text.slice(i + 1, i + 4))[0];
            out += String.fromCharCode(parseInt(m, 10)); i += 1 + m.length;
          } else {
            out += ({ n: "\n", r: "\r", t: "\t", a: "", b: "", f: "", v: "" })[d];
            if (out.slice(-9) === "undefined") out = out.slice(0, -9) + d; // \" \\ \' and newline
            i += 2;
          }
          start = i;
          continue;
        }
        i++;
      }
    }
    var NUM = /-?(?:0[xX][0-9a-fA-F]+|\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?)/y;
    function value() {
      ws();
      var c = text[i];
      if (c === "{") return table();
      if (c === '"' || c === "'") return str();
      if (text.startsWith("true", i)) { i += 4; return true; }
      if (text.startsWith("false", i)) { i += 5; return false; }
      if (text.startsWith("nil", i)) { i += 3; return null; }
      if (text.startsWith("-inf", i)) { i += 4; return -Infinity; }
      if (text.startsWith("inf", i)) { i += 3; return Infinity; }
      if (text.startsWith("nan", i)) { i += 3; return NaN; }
      NUM.lastIndex = i;
      var m = NUM.exec(text);
      if (!m) fail("Unexpected '" + (c === undefined ? "end of file" : c) + "'");
      i = NUM.lastIndex;
      return Number(m[0]);
    }
    function table() {
      i++; // {
      var arr = [], obj = null, pos = 0;
      for (;;) {
        ws();
        var c = text[i];
        if (c === "}") { i++; break; }
        if (c === undefined) fail("Unclosed table");
        var key = null;
        if (c === "[") {
          i++; key = value(); ws();
          if (text[i] !== "]") fail("Expected ]");
          i++; ws();
          if (text[i] !== "=") fail("Expected =");
          i++;
        } else {
          var id = /[A-Za-z_][A-Za-z0-9_]*(?=\s*=[^=])/y;
          id.lastIndex = i;
          var m = id.exec(text);
          if (m && m[0] !== "true" && m[0] !== "false" && m[0] !== "nil") {
            key = m[0]; i = id.lastIndex; ws(); i++; // skip =
          }
        }
        var v = value();
        if (key === null) { arr.push(v); pos++; }
        else if (typeof key === "number" && key === pos + 1 && !obj) { arr.push(v); pos++; }
        else { if (!obj) obj = {}; obj[key] = v; }
        ws();
        if (text[i] === "," || text[i] === ";") i++;
      }
      if (!obj) return arr;
      for (var k = 0; k < arr.length; k++) obj[k + 1] = arr[k];
      return obj;
    }

    /* top level: one or more  Name = value  assignments */
    var out = {};
    for (;;) {
      ws();
      if (i >= n) break;
      var idm = /[A-Za-z_][A-Za-z0-9_]*/y;
      idm.lastIndex = i;
      var name = idm.exec(text);
      if (!name) fail("Expected a variable name");
      i = idm.lastIndex; ws();
      if (text[i] !== "=") fail("Expected =");
      i++;
      out[name[0]] = value();
    }
    return out;
  }

  var api = { parse: parse };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.LuaSV = api;
})(typeof window !== "undefined" ? window : this);
