// MCU link errors in Mainsail's "System Loads" panel (Machine page).
//
// Under each MCU, adds one line with the bytes Klipper rejected on that link
// (bytes_invalid: bad checksum or garbage) and the bytes it sent again
// (bytes_retransmit). Klipper resets both counters on every restart, and this
// printer restarts Klipper at the end of each print, so the last totals seen
// before a restart are kept in the browser (localStorage) and shown too.
// If Mainsail changes its panel and the MCU names are not found, nothing is
// added and nothing breaks.
(function () {
  "use strict";
  if (window.__k1cMcuErrors) return;
  window.__k1cMcuErrors = true;

  var STORE_KEY = "k1c_mcu_errors";
  var FAST_MS = 5000;        // System Loads panel on screen
  var SLOW_MS = 30000;       // other pages: only to catch the totals before a restart
  var RATE_WINDOW_MS = 5 * 60 * 1000;
  var RED_PER_MIN = 20;      // invalid bytes per minute (about 4 bad packets)

  var fr = /^fr/i.test(navigator.language || "");
  var T = fr ? {
    label: "Erreurs liaison",
    invalid: "octets invalides",
    retrans: "renvoyés",
    perMin: "/min",
    before: "Avant le dernier redémarrage",
    tip: "Octets rejetés par Klipper sur la liaison avec cette carte (somme de contrôle fausse). " +
         "Une liaison saine reste à 0. Environ 5 octets par paquet abîmé. " +
         "Remis à 0 à chaque redémarrage de Klipper (donc à chaque fin d'impression)."
  } : {
    label: "Link errors",
    invalid: "invalid bytes",
    retrans: "retransmitted",
    perMin: "/min",
    before: "Before the last restart",
    tip: "Bytes Klipper rejected on the link to this MCU (bad checksum). " +
         "A healthy link stays at 0. About 5 bytes per bad packet. " +
         "Reset on every Klipper restart (so at every print end)."
  };

  var mcuNames = null;       // Klipper object names: "mcu", "mcu nozzle_mcu", ...
  var samples = {};          // name -> [{t, inv}] for the rate
  var current = {};          // name -> {inv, ret}

  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveStore(s) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
  }

  async function getMcuNames() {
    if (mcuNames) return mcuNames;
    var r = await fetch("/printer/objects/list");
    if (!r.ok) throw new Error("objects/list " + r.status);
    var j = await r.json();
    var objs = (j && j.result && j.result.objects) || [];
    mcuNames = objs.filter(function (n) { return n === "mcu" || n.indexOf("mcu ") === 0; });
    return mcuNames;
  }

  async function readCounters() {
    var names = await getMcuNames();
    if (!names.length) return;
    var q = names.map(function (n) { return encodeURIComponent(n) + "=last_stats"; }).join("&");
    var r = await fetch("/printer/objects/query?" + q);
    if (!r.ok) { mcuNames = null; throw new Error("objects/query " + r.status); }
    var j = await r.json();
    var status = (j && j.result && j.result.status) || {};
    var store = loadStore();
    var now = Date.now();
    names.forEach(function (n) {
      var ls = status[n] && status[n].last_stats;
      if (!ls || typeof ls.bytes_invalid !== "number") return;
      var inv = ls.bytes_invalid, ret = Number(ls.bytes_retransmit) || 0;
      var st = store[n] || {};
      // A counter that went down means Klipper restarted: keep the old totals.
      if (typeof st.inv === "number" && (inv < st.inv || ret < (st.ret || 0))) {
        st.prev = { inv: st.inv, ret: st.ret || 0, at: st.at || now };
        samples[n] = [];
      }
      st.inv = inv; st.ret = ret; st.at = now;
      store[n] = st;
      current[n] = { inv: inv, ret: ret };
      var list = samples[n] || (samples[n] = []);
      list.push({ t: now, inv: inv });
      while (list.length && now - list[0].t > RATE_WINDOW_MS) list.shift();
    });
    saveStore(store);
  }

  function ratePerMin(n) {
    var list = samples[n] || [];
    if (list.length < 2) return null;
    var a = list[0], b = list[list.length - 1];
    var mins = (b.t - a.t) / 60000;
    if (mins < 1) return null;
    return Math.max(0, (b.inv - a.inv) / mins);
  }

  function fmtTime(ms) {
    var d = new Date(ms);
    function p(x) { return (x < 10 ? "0" : "") + x; }
    return p(d.getDate()) + "/" + p(d.getMonth() + 1) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  // Mainsail 2.x: <strong>{mcu.name}</strong> ... <div class="text-body-2">...</div>
  function findTargets() {
    var out = [];
    if (!mcuNames) return out;
    var strongs = document.querySelectorAll("strong");
    for (var i = 0; i < strongs.length; i++) {
      var s = strongs[i];
      var label = (s.textContent || "").trim();
      var key = null;
      for (var k = 0; k < mcuNames.length; k++) {
        var n = mcuNames[k];
        if (label === n || "mcu " + label === n) { key = n; break; }
      }
      if (!key) continue;
      var body = s.parentElement && s.parentElement.querySelector(":scope > .text-body-2");
      if (body) out.push({ key: key, body: body });
    }
    return out;
  }

  function render() {
    var targets = findTargets();
    if (!targets.length) return false;
    var store = loadStore();
    targets.forEach(function (tg) {
      var cur = current[tg.key];
      if (!cur) return;
      var el = tg.body.querySelector(":scope > .k1c-mcu-err");
      if (!el) {
        el = document.createElement("div");
        el.className = "k1c-mcu-err text-no-wrap";
        el.title = T.tip;
        tg.body.appendChild(el);
      }
      var rate = ratePerMin(tg.key);
      var color = cur.inv === 0 ? "#4caf50" : (rate !== null && rate >= RED_PER_MIN ? "#f44336" : "#ff9800");
      var text = T.label + ": " + cur.inv + " " + T.invalid + ", " + cur.ret + " " + T.retrans;
      if (rate !== null && cur.inv > 0) text += " (" + rate.toFixed(1) + T.perMin + ")";
      el.style.color = color;
      if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.nodeValue = text;
      else el.insertBefore(document.createTextNode(text), el.firstChild);

      var prev = store[tg.key] && store[tg.key].prev;
      var pEl = el.querySelector(".k1c-mcu-err-prev");
      if (prev) {
        if (!pEl) {
          pEl = document.createElement("div");
          pEl.className = "k1c-mcu-err-prev text-caption";
          pEl.style.opacity = "0.8";
          el.appendChild(pEl);
        }
        pEl.textContent = T.before + " (" + fmtTime(prev.at) + "): " +
          prev.inv + " " + T.invalid + ", " + prev.ret + " " + T.retrans;
      } else if (pEl) {
        pEl.remove();
      }
    });
    return true;
  }

  var timer = null, fastMode = false, busy = false;
  async function tick() {
    timer = null;
    if (busy) return;
    busy = true;
    var onScreen = false;
    try {
      // Read even in a background tab (one small request every 30 s or more):
      // the end-of-print restart must not be missed.
      await readCounters();
      if (!document.hidden) onScreen = render();
    } catch (e) { /* Klipper not ready: try again later */ }
    busy = false;
    fastMode = onScreen;
    timer = setTimeout(tick, onScreen ? FAST_MS : SLOW_MS);
  }

  // Mainsail re-renders its pages often: check at most every 500 ms whether the
  // System Loads panel is shown and still has our line.
  var pending = false;
  function check() {
    pending = false;
    if (document.hidden || !mcuNames) return;
    var targets = findTargets();
    if (!targets.length) return;
    if (!fastMode && !busy) {           // panel just opened: refresh now
      if (timer) clearTimeout(timer);
      tick();
      return;
    }
    for (var i = 0; i < targets.length; i++) {
      if (!targets[i].body.querySelector(":scope > .k1c-mcu-err")) { render(); break; }
    }
  }
  var mo = new MutationObserver(function () {
    if (pending) return;
    pending = true;
    setTimeout(check, 500);
  });
  function start() {
    mo.observe(document.body, { childList: true, subtree: true });
    tick();
  }
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
})();
