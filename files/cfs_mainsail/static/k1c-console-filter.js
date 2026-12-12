(function () {
  if (window.__k1cConsoleFilterLoaded) return;
  window.__k1cConsoleFilterLoaded = true;
  var KEY = "k1c_console_filters_v1";
  var DEF = [
    { id: "cfs_spam", name: "CFS-Spam", pattern: "address:\\d+.*料槽.*余量|zszzzzzzz", enabled: true, pinned: true, builtin: true },
    { id: "bed_mesh", name: "Bed Mesh", pattern: "(probe at |Probe Result|Mesh Bed Leveling|Bed Mesh state|BED_MESH_|prtouch|\\[(PROBE_|PRES_|STEP_TIME)|mesh_min|mesh_max|mesh_[xy]_pps|(x|y)_count\\s*=|(min|max)_[xy]\\s*=|algo\\s*=\\s*(bicubic|lagrange)|tension\\s*=|\\|\\s*[-+]?\\d+\\.\\d+\\s*\\||\\[\\s*[-+]?\\d+(?:\\.\\d+)?\\s*(?:,\\s*[-+]?\\d+(?:\\.\\d+)?\\s*){5,}\\])", enabled: true, pinned: true, builtin: true },
    { id: "dbg_log", name: "Debug", pattern: "\\[DEBUG\\]|Second Z homing", enabled: true, pinned: true, builtin: true },
    { id: "temp_ok", name: "Stats / Temp", pattern: "(?:^|\\s|//\\s*)(Stats |ok$|B:|T:)", enabled: false, pinned: true, builtin: true },
    { id: "tl_cam", name: "Timelapse / Cam", pattern: "TIMELAPSE_|_OBICO_|HYPERLAPSE", enabled: true, pinned: false, builtin: true },
    { id: "heat_fan", name: "Heating / Fan", pattern: "(?:^|\\s|//\\s*)(M104|M109|M140|M190|M106|M107|SET_HEATER_TEMPERATURE)\\b", enabled: false, pinned: false, builtin: true },
    { id: "move_cfg", name: "Homing / Move", pattern: "(?:^|\\s|//\\s*)(G28|G90|G91|G92|M82|M83|M204|SET_VELOCITY_LIMIT)\\b", enabled: false, pinned: false, builtin: true },
    { id: "cfs_swap", name: "CFS Toolchange", pattern: "(?:^|\\s|//\\s*)(BOX_|T[0-3]\\b)|extrude_process|retrude_process", enabled: false, pinned: false, builtin: true }
  ];
  function tr(k, fb) { return (window.__k1cI18n && window.__k1cI18n.t) ? window.__k1cI18n.t(k) : (fb || k); }
  function rLbl(r) { var k = "cf_" + r.id, v = tr(k, ""); return (r.builtin && v && v !== k) ? v : r.name; }
  function load() {
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || "null");
      if (Array.isArray(r) && r.length) {
        var c = false;
        DEF.forEach(function (d) { var ex = r.find(function (x) { return x && x.id === d.id; }); if (!ex) { r.push(JSON.parse(JSON.stringify(d))); c = true; } else if (ex.builtin && ex.pattern !== d.pattern) { ex.pattern = d.pattern; c = true; } });
        if (c) save(r);
        return r;
      }
    } catch (e) {}
    return JSON.parse(JSON.stringify(DEF));
  }
  function save(r) { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {} }
  var st = { rules: load(), search: "", warn: false }, busy = false, tmr = null, lastLang = "";
  function rx(p) { if (!p) return null; try { return new RegExp(p, "i"); } catch (e) { return new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"); } }
  function getBox() {
    var main = document.querySelector(".v-main");
    if (!main) return null;
    var cards = Array.from(main.querySelectorAll(".v-card"));
    var byTitle = cards.find(function (c) {
      var h = c.querySelector(".v-card__title, .v-card-title, .v-toolbar-title, header");
      return h && /KONSOLE|CONSOLE|CONSOLA|KONSOLA|КОНСОЛЬ|控制台|主控台|コンソール|콘솔|KONZOL|KONSOL|KONSOLU|КОНСОЛІ|التحكم/i.test(h.textContent || "");
    });
    if (byTitle) return byTitle;
    return cards.find(function (c) {
      return !!c.querySelector(".consoleTable, .console, .console-item, .console-table, .v-virtual-scroll");
    }) || null;
  }
  function apply() {
    var box = getBox(); if (!box) return;
    var regs = st.rules.filter(function (r) { return r.enabled && r.pattern; }).map(function (r) { return rx(r.pattern); }).filter(Boolean);
    var sRx = st.search ? rx(st.search) : null;
    var rows = box.querySelectorAll(".consoleTable > div, .v-virtual-scroll__container > div, .v-virtual-scroll__item, tr, .console-row, .console-table .row, .console-item, .console-line, .v-table__wrapper tr");
    var hid = 0;
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i]; if (row.closest("#k1c-cf-bar") || row.children.length > 3) continue;
      var txt = (row.textContent || "").trim(); if (!txt) continue;
      var isErr = /(^|\s)(!!|Error|MCU|Shutdown|⚠️|🚨)|"code"\s*:\s*"[A-Z]+\d+"/i.test(txt) || !!row.querySelector(".error--text, [class*='error']");
      var hide = st.warn && !isErr;
      for (var j = 0; !hide && j < regs.length; j++) if (regs[j].test(txt)) hide = true;
      if (!hide && sRx && !sRx.test(txt)) hide = true;
      var want = hide ? "none" : "";
      if (row.style.display !== want) row.style.display = want;
      if (hide) hid++;
    }
    var cnt = document.getElementById("k1c-cf-count");
    var lbl = hid > 0 ? (hid + " " + tr("cf_hid", "hidden")) : "";
    if (cnt && cnt.textContent !== lbl) cnt.textContent = lbl;
  }
  function openMgr() {
    var old = document.getElementById("k1c-cf-modal"); if (old) old.remove();
    var ov = document.createElement("div"); ov.id = "k1c-cf-modal";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;";
    var card = document.createElement("div");
    card.style.cssText = "background:#1e1e24;color:#f3f4f6;border:1px solid rgba(255,255,255,.15);border-radius:12px;max-width:520px;width:100%;padding:16px;";
    function draw() {
      var list = st.rules.map(function (r, i) {
        return '<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;background:rgba(255,255,255,.05);border-radius:6px;margin-bottom:6px;">' +
          '<label title="' + tr("cf_act", "Filter active") + '" style="font-size:11px;cursor:pointer;display:flex;align-items:center;gap:2px;"><input type="checkbox" data-i="' + i + '" class="k1c-cf-c" ' + (r.enabled ? "checked" : "") + '>⚡</label>' +
          '<label title="' + tr("cf_pin", "Show in bar") + '" style="font-size:11px;cursor:pointer;display:flex;align-items:center;gap:2px;"><input type="checkbox" data-p="' + i + '" class="k1c-cf-pin" ' + (r.pinned !== false ? "checked" : "") + '>📌</label>' +
          '<div style="flex:1;min-width:0;"><div style="font-weight:600;font-size:13px;">' + rLbl(r) + '</div><div style="font-size:11px;opacity:.7;font-family:monospace;">' + r.pattern + '</div></div>' +
          (r.builtin ? "" : '<button type="button" data-d="' + i + '" style="background:#7f1d1d;color:#fecaca;border:none;border-radius:5px;padding:3px 8px;cursor:pointer;">✕</button>') + '</div>';
      }).join("");
      card.innerHTML = '<div style="display:flex;justify-content:space-between;margin-bottom:10px;"><strong>' + tr("cf_title", "Console Hide Filters") + '</strong><button id="k1c-cf-x" style="background:none;border:none;color:#aaa;font-size:18px;cursor:pointer;">✕</button></div>' +
        '<div style="max-height:230px;overflow-y:auto;margin-bottom:10px;">' + list + '</div>' +
        '<div style="display:flex;gap:6px;margin-bottom:10px;"><input id="k1c-cf-n" placeholder="Name" style="flex:1;background:#121216;color:#fff;border:1px solid #444;border-radius:6px;padding:6px;font-size:12px;"><input id="k1c-cf-p" placeholder="Text / Regex..." style="flex:2;background:#121216;color:#fff;border:1px solid #444;border-radius:6px;padding:6px;font-size:12px;"><button id="k1c-cf-a" style="background:#2563eb;color:#fff;border:none;border-radius:6px;padding:6px 12px;cursor:pointer;">+ ' + tr("cf_add", "Add") + '</button></div>' +
        '<div style="display:flex;justify-content:space-between;"><button id="k1c-cf-r" style="background:rgba(255,255,255,.08);color:#ccc;border:1px solid #444;border-radius:6px;padding:5px 10px;font-size:11px;cursor:pointer;">' + tr("cf_reset", "Reset") + '</button><button id="k1c-cf-ok" style="background:#16a34a;color:#fff;border:none;border-radius:6px;padding:6px 14px;cursor:pointer;">OK</button></div>';
      card.querySelector("#k1c-cf-x").onclick = card.querySelector("#k1c-cf-ok").onclick = function () { ov.remove(); bar(true); apply(); };
      card.querySelector("#k1c-cf-r").onclick = function () { st.rules = JSON.parse(JSON.stringify(DEF)); save(st.rules); draw(); apply(); };
      card.querySelector("#k1c-cf-a").onclick = function () {
        var nm = (card.querySelector("#k1c-cf-n").value || "").trim(), pt = (card.querySelector("#k1c-cf-p").value || "").trim();
        if (!pt) return;
        st.rules.push({ id: "u_" + Date.now(), name: nm || pt.slice(0, 16), pattern: pt, enabled: true, pinned: false, builtin: false });
        save(st.rules); draw(); apply();
      };
      card.querySelectorAll(".k1c-cf-c").forEach(function (el) { el.onchange = function () { st.rules[+el.dataset.i].enabled = el.checked; save(st.rules); apply(); }; });
      card.querySelectorAll(".k1c-cf-pin").forEach(function (el) { el.onchange = function () { st.rules[+el.dataset.p].pinned = el.checked; save(st.rules); }; });
      card.querySelectorAll("[data-d]").forEach(function (el) { el.onclick = function () { st.rules.splice(+el.dataset.d, 1); save(st.rules); draw(); apply(); }; });
    }
    draw(); ov.onclick = function (e) { if (e.target === ov) { ov.remove(); bar(true); apply(); } }; ov.appendChild(card); document.body.appendChild(ov);
  }
  function bar(force) {
    var box = getBox(); if (!box) return;
    var curL = (window.__k1cI18n && window.__k1cI18n.lang) ? window.__k1cI18n.lang() : "";
    var old = document.getElementById("k1c-cf-bar"); if (old && !force && curL === lastLang) return; if (old) old.remove();
    lastLang = curL;
    var b = document.createElement("div"); b.id = "k1c-cf-bar";
    b.style.cssText = "display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 10px;background:rgba(255,255,255,.04);border-bottom:1px solid rgba(255,255,255,.1);font-size:12px;";
    var inp = document.createElement("input"); inp.type = "text"; inp.value = st.search;
    inp.placeholder = tr("cf_ph", "🔍 Filter console...");
    inp.style.cssText = "flex:1 1 140px;min-width:110px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(255,255,255,.18);border-radius:6px;padding:4px 8px;font-size:12px;";
    inp.oninput = function () { st.search = inp.value; apply(); }; b.appendChild(inp);
    st.rules.filter(function (r) { return r.pinned !== false; }).forEach(function (r) {
      var btn = document.createElement("button"); btn.type = "button"; btn.textContent = (r.enabled ? "✕ " : "○ ") + rLbl(r);
      btn.style.cssText = "padding:3px 8px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid " + (r.enabled ? "rgba(59,130,246,.6)" : "rgba(255,255,255,.16)") + ";background:" + (r.enabled ? "rgba(37,99,235,.28)" : "rgba(0,0,0,.25)") + ";color:inherit;";
      btn.onclick = function () { r.enabled = !r.enabled; save(st.rules); bar(true); apply(); }; b.appendChild(btn);
    });
    var wb = document.createElement("button"); wb.type = "button"; wb.textContent = tr("cf_warn", "⚠️ Only !!");
    wb.style.cssText = "padding:3px 8px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid " + (st.warn ? "rgba(234,179,8,.7)" : "rgba(255,255,255,.16)") + ";background:" + (st.warn ? "rgba(202,138,4,.3)" : "rgba(0,0,0,.25)") + ";color:inherit;";
    wb.onclick = function () { st.warn = !st.warn; bar(true); apply(); }; b.appendChild(wb);
    var cb = document.createElement("button"); cb.type = "button"; cb.textContent = "⚙"; cb.style.cssText = "padding:3px 8px;border-radius:6px;font-size:12px;cursor:pointer;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.25);color:inherit;"; cb.onclick = openMgr; b.appendChild(cb);
    var cnt = document.createElement("span"); cnt.id = "k1c-cf-count"; cnt.style.cssText = "font-size:11px;opacity:.75;margin-left:auto;width:115px;display:inline-block;text-align:right;white-space:nowrap;flex-shrink:0;"; b.appendChild(cnt);
    var body = box.querySelector(".v-card__text, .v-card-text");
    var hdr = box.querySelector(".v-card__title, .v-card-title, .v-toolbar, header");
    if (body) body.insertBefore(b, body.firstChild); else if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(b, hdr.nextSibling); else box.insertBefore(b, box.firstChild); apply();
  }
  function tick() {
    if (busy || tmr) return;
    tmr = setTimeout(function () { tmr = null; busy = true; try { bar(false); apply(); } finally { busy = false; } }, 150);
  }
  function init() { tick(); new MutationObserver(tick).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
