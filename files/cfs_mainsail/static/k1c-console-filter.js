(function () {
  if (window.__k1cConsoleFilterLoaded) return;
  window.__k1cConsoleFilterLoaded = true;
  var STORE_KEY = "k1c_console_filters_v1";
  var DEFAULT_RULES = [
    { id: "cfs_spam", name: "CFS-Spam", pattern: "address:\\d+\\s*料槽.*余量|zszzzzzzz", enabled: true, builtin: true },
    { id: "temp_ok", name: "Stats / Temp", pattern: "^(Stats |ok$|B:|T:)", enabled: false, builtin: true }
  ];
  function loadRules() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (Array.isArray(raw) && raw.length) return raw;
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEFAULT_RULES));
  }
  function saveRules(r) { try { localStorage.setItem(STORE_KEY, JSON.stringify(r)); } catch (e) {} }
  var state = { rules: loadRules(), search: "", onlyWarn: false };
  function isDe() {
    var t = (document.body && document.body.innerText) || "";
    return t.indexOf("KONSOLE") !== -1 || t.indexOf("MASCHINE") !== -1;
  }
  function buildRegex(p) {
    if (!p) return null;
    try { return new RegExp(p, "i"); } catch (e) {
      return new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    }
  }
  function getConsoleContainer() {
    return document.querySelector(".consoleTable, .console-table, [class*='console'] .v-data-table__wrapper") ||
      Array.from(document.querySelectorAll(".v-card")).find(function (c) {
        var h = c.querySelector(".v-card__title, header");
        return h && /KONSOLE|CONSOLE/i.test(h.textContent || "");
      });
  }
  function applyFilters() {
    var box = getConsoleContainer();
    if (!box) return;
    var regs = state.rules.filter(function (r) { return r.enabled && r.pattern; }).map(function (r) { return buildRegex(r.pattern); }).filter(Boolean);
    var sReg = state.search ? buildRegex(state.search) : null;
    var cands = Array.from(box.querySelectorAll(".v-virtual-scroll__item, tr, .console-row, .row, div")).filter(function (r) {
      if (r.closest("#k1c-cf-bar") || r.closest("#k1c-cf-modal") || r.querySelector("#k1c-cf-bar")) return false;
      var t = (r.textContent || "").trim();
      return /^\d{1,2}:\d{2}/.test(t) && r.children.length >= 1 && r.children.length <= 4;
    });
    var rows = cands.filter(function (r) { return !cands.some(function (p) { return p !== r && p.contains(r); }); });
    var hidden = 0;
    rows.forEach(function (row) {
      var txt = (row.textContent || "").trim();
      var hide = state.onlyWarn && !/(^|\s)(!!|Error|MCU|Shutdown|⚠️|🚨)/i.test(txt);
      for (var i = 0; !hide && i < regs.length; i++) if (regs[i].test(txt)) hide = true;
      if (!hide && sReg && !sReg.test(txt)) hide = true;
      row.style.display = hide ? "none" : "";
      if (hide) hidden++;
    });
    var cnt = document.getElementById("k1c-cf-count");
    if (cnt) cnt.textContent = hidden > 0 ? (hidden + (isDe() ? " ausgeblendet" : " hidden")) : "";
  }
  function openManager() {
    var old = document.getElementById("k1c-cf-modal"); if (old) old.remove();
    var de = isDe();
    var ov = document.createElement("div"); ov.id = "k1c-cf-modal";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
    var card = document.createElement("div");
    card.style.cssText = "background:#1e1e24;color:#f3f4f6;border:1px solid rgba(255,255,255,.15);border-radius:12px;max-width:500px;width:100%;padding:16px;box-shadow:0 16px 40px rgba(0,0,0,.6);";
    function draw() {
      var list = state.rules.map(function (r, i) {
        return '<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;background:rgba(255,255,255,.05);border-radius:6px;margin-bottom:6px;">' +
          '<input type="checkbox" data-i="' + i + '" class="k1c-cf-c" ' + (r.enabled ? "checked" : "") + ' style="width:16px;height:16px;">' +
          '<div style="flex:1;min-width:0;"><div style="font-weight:600;font-size:13px;">' + r.name + '</div><div style="font-size:11px;opacity:.7;font-family:monospace;">' + r.pattern + '</div></div>' +
          (r.builtin ? "" : '<button type="button" data-d="' + i + '" style="background:#7f1d1d;color:#fecaca;border:none;border-radius:5px;padding:3px 8px;cursor:pointer;">✕</button>') + '</div>';
      }).join("");
      card.innerHTML = '<div style="display:flex;justify-content:space-between;margin-bottom:10px;"><strong>' + (de ? "Konsolen-Filter (Ausblenden)" : "Console Hide Filters") + '</strong><button id="k1c-cf-x" style="background:none;border:none;color:#aaa;font-size:18px;cursor:pointer;">✕</button></div>' +
        '<div style="max-height:220px;overflow-y:auto;margin-bottom:10px;">' + list + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;"><input id="k1c-cf-n" placeholder="Name" style="flex:1;background:#121216;color:#fff;border:1px solid #444;border-radius:6px;padding:6px;font-size:12px;"><input id="k1c-cf-p" placeholder="Text / Regex..." style="flex:2;background:#121216;color:#fff;border:1px solid #444;border-radius:6px;padding:6px;font-size:12px;font-family:monospace;"><button id="k1c-cf-a" style="background:#2563eb;color:#fff;border:none;border-radius:6px;padding:6px 12px;font-weight:600;cursor:pointer;">+</button></div>' +
        '<div style="display:flex;justify-content:space-between;"><button id="k1c-cf-r" style="background:rgba(255,255,255,.08);color:#ccc;border:1px solid #444;border-radius:6px;padding:5px 10px;font-size:11px;cursor:pointer;">Reset</button><button id="k1c-cf-ok" style="background:#16a34a;color:#fff;border:none;border-radius:6px;padding:6px 14px;font-weight:600;cursor:pointer;">OK</button></div>';
      card.querySelector("#k1c-cf-x").onclick = card.querySelector("#k1c-cf-ok").onclick = function () { ov.remove(); injectBar(true); applyFilters(); };
      card.querySelector("#k1c-cf-r").onclick = function () { state.rules = JSON.parse(JSON.stringify(DEFAULT_RULES)); saveRules(state.rules); draw(); applyFilters(); };
      card.querySelector("#k1c-cf-a").onclick = function () {
        var nm = (card.querySelector("#k1c-cf-n").value || "").trim(), pt = (card.querySelector("#k1c-cf-p").value || "").trim();
        if (!pt) return;
        state.rules.push({ id: "u_" + Date.now(), name: nm || pt.slice(0, 16), pattern: pt, enabled: true, builtin: false });
        saveRules(state.rules); draw(); applyFilters();
      };
      card.querySelectorAll(".k1c-cf-c").forEach(function (el) { el.onchange = function () { state.rules[+el.dataset.i].enabled = el.checked; saveRules(state.rules); applyFilters(); }; });
      card.querySelectorAll("[data-d]").forEach(function (el) { el.onclick = function () { state.rules.splice(+el.dataset.d, 1); saveRules(state.rules); draw(); applyFilters(); }; });
    }
    draw(); ov.onclick = function (e) { if (e.target === ov) { ov.remove(); injectBar(true); applyFilters(); } }; ov.appendChild(card); document.body.appendChild(ov);
  }
  function injectBar(force) {
    var box = getConsoleContainer(); if (!box) return;
    var old = document.getElementById("k1c-cf-bar"); if (old && !force) return; if (old) old.remove();
    var de = isDe(), bar = document.createElement("div"); bar.id = "k1c-cf-bar";
    bar.style.cssText = "display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 10px;background:rgba(255,255,255,.04);border-bottom:1px solid rgba(255,255,255,.1);font-size:12px;";
    var inp = document.createElement("input"); inp.type = "text"; inp.value = state.search;
    inp.placeholder = de ? "🔍 Konsole filtern..." : "🔍 Filter console...";
    inp.style.cssText = "flex:1 1 140px;min-width:110px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(255,255,255,.18);border-radius:6px;padding:4px 8px;font-size:12px;";
    inp.oninput = function () { state.search = inp.value; applyFilters(); }; bar.appendChild(inp);
    state.rules.forEach(function (r) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = (r.enabled ? "🚫 " : "👁 ") + r.name;
      b.style.cssText = "padding:3px 8px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid " + (r.enabled ? "rgba(59,130,246,.6)" : "rgba(255,255,255,.16)") + ";background:" + (r.enabled ? "rgba(37,99,235,.28)" : "rgba(0,0,0,.25)") + ";color:inherit;";
      b.onclick = function () { r.enabled = !r.enabled; saveRules(state.rules); injectBar(true); applyFilters(); }; bar.appendChild(b);
    });
    var wb = document.createElement("button"); wb.type = "button"; wb.textContent = de ? "⚠️ Nur !!" : "⚠️ Only !!";
    wb.style.cssText = "padding:3px 8px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid " + (state.onlyWarn ? "rgba(234,179,8,.7)" : "rgba(255,255,255,.16)") + ";background:" + (state.onlyWarn ? "rgba(202,138,4,.3)" : "rgba(0,0,0,.25)") + ";color:inherit;";
    wb.onclick = function () { state.onlyWarn = !state.onlyWarn; injectBar(true); applyFilters(); }; bar.appendChild(wb);
    var cb = document.createElement("button"); cb.type = "button"; cb.textContent = "⚙"; cb.style.cssText = "padding:3px 8px;border-radius:6px;font-size:12px;cursor:pointer;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.25);color:inherit;"; cb.onclick = openManager; bar.appendChild(cb);
    var cnt = document.createElement("span"); cnt.id = "k1c-cf-count"; cnt.style.cssText = "font-size:11px;opacity:.75;margin-left:auto;"; bar.appendChild(cnt);
    (box.querySelector(".v-card__text") || box).insertBefore(bar, (box.querySelector(".v-card__text") || box).firstChild);
  }
  function start() { injectBar(false); applyFilters(); new MutationObserver(function () { injectBar(false); applyFilters(); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
