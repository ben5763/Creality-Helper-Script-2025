#!/bin/sh

set -e

CF_SRC_DIR="${HS_FILES}/cfs_mainsail/static"

_apply_cf_target() {
  local name="$1" dir="$2"
  [ -f "${dir}/index.html" ] || return 1
  cp -f "${CF_SRC_DIR}/k1c-console-filter.js" "${dir}/k1c-console-filter.js"
  chmod 644 "${dir}/k1c-console-filter.js"
  if [ -f "${CF_SRC_DIR}/k1c-cfs-i18n.js" ]; then
    cp -f "${CF_SRC_DIR}/k1c-cfs-i18n.js" "${dir}/k1c-cfs-i18n.js"
    chmod 644 "${dir}/k1c-cfs-i18n.js"
  fi
  sed -i '/<!-- K1C_CONSOLE_FILTER_START -->/,/<!-- K1C_CONSOLE_FILTER_END -->/d' "${dir}/index.html"
  local blk='<!-- K1C_CONSOLE_FILTER_START -->\n<script>\nif(!window.__k1c_cf_loader){window.__k1c_cf_loader=1;["/k1c-cfs-i18n.js","/k1c-console-filter.js"].forEach(function(u){var s=document.createElement("script");s.src=u+"?ts="+Date.now();document.head.appendChild(s);});}\n</script>\n<!-- K1C_CONSOLE_FILTER_END -->'
  sed -i "s|</head>|${blk}\n</head>|g" "${dir}/index.html"
  ok_msg "Live Console Filter installed into ${name}!"
}

function install_console_filter() {
  if [ ! -f "${MAINSAIL_FOLDER}/index.html" ] && [ ! -f "${FLUIDD_FOLDER}/index.html" ]; then
    error_msg "Neither Mainsail nor Fluidd is installed!"
    return 1
  fi
  [ -f "${MAINSAIL_FOLDER}/index.html" ] && _apply_cf_target "Mainsail" "$MAINSAIL_FOLDER"
  [ -f "${FLUIDD_FOLDER}/index.html" ] && _apply_cf_target "Fluidd" "$FLUIDD_FOLDER"
}

function remove_console_filter() {
  local dir
  for dir in "$MAINSAIL_FOLDER" "$FLUIDD_FOLDER"; do
    [ -d "$dir" ] || continue
    [ -f "${dir}/index.html" ] && sed -i '/<!-- K1C_CONSOLE_FILTER_START -->/,/<!-- K1C_CONSOLE_FILTER_END -->/d' "${dir}/index.html"
    rm -f "${dir}/k1c-console-filter.js"
    [ ! -f "${dir}/k1c-cfs-panel.js" ] && rm -f "${dir}/k1c-cfs-i18n.js"
  done
  ok_msg "Live Console Filter removed from web interfaces!"
}
