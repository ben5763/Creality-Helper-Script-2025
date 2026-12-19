#!/bin/sh

CFG_DIR="/usr/data/printer_data/config/Helper-Script"
SRC_DIR="/usr/data/helper-script/files/cfs_mainsail/static"

heal_target() {
  local dir="$1" marker="$2"
  [ -d "$dir" ] && [ -f "$dir/index.html" ] && [ -f "$CFG_DIR/$marker" ] || return 0
  if ! grep -q "K1C_CFS_INJECT_START" "$dir/index.html" 2>/dev/null; then
    for f in k1c-cfs-i18n.js k1c-cfs-panel.js k1c-cfs-map.js k1c-mcu-errors.js; do
      [ -f "$SRC_DIR/$f" ] && cp -f "$SRC_DIR/$f" "$dir/$f" && chmod 644 "$dir/$f"
    done
    if [ -f "/usr/data/mainsail/k1c-console-filter.js" ] || [ -f "$SRC_DIR/k1c-console-filter.js" ]; then
      src_cf="/usr/data/mainsail/k1c-console-filter.js"
      [ -f "$src_cf" ] || src_cf="$SRC_DIR/k1c-console-filter.js"
      cp -f "$src_cf" "$dir/k1c-console-filter.js" && chmod 644 "$dir/k1c-console-filter.js"
    fi
    python3 - "$dir/index.html" << 'PY'
import sys
p = sys.argv[1]
t = open(p, encoding="utf-8").read()
if "K1C_CFS_INJECT_START" not in t and "</head>" in t:
    blk = '<!-- K1C_CFS_INJECT_START -->\n<script>\nwindow.K1C_CFS_WS_URL = "ws://" + window.location.hostname + ":9999";\nif (!window.__k1c_cfs_loader_loaded) {\n  window.__k1c_cfs_loader_loaded = true;\n  ["/k1c-cfs-i18n.js","/k1c-cfs-panel.js","/k1c-console-filter.js"].forEach(function(u){var s=document.createElement("script");s.src=u+"?ts="+Date.now();document.head.appendChild(s);});\n}\n</script>\n<!-- K1C_CFS_INJECT_END -->\n'
    open(p, "w", encoding="utf-8").write(t.replace("</head>", blk + "</head>", 1))
PY
  fi
}

heal_all() {
  heal_target "/usr/data/mainsail" ".cfs_addon_mainsail"
  heal_target "/usr/data/fluidd" ".cfs_addon_fluidd"
}

case "$1" in
  once)
    heal_all
    ;;
  loop)
    while true; do
      heal_all
      sleep 60
    done
    ;;
  *)
    heal_all
    ;;
esac
