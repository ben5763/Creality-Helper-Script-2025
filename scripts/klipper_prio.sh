#!/bin/sh

set -e

KLIPPER_PRIO_SERVICE="/usr/apps/etc/init.d/S99klipper_prio"

function install_klipper_prio() {
  mkdir -p /usr/apps/etc/init.d
  cat << 'EOF' > "$KLIPPER_PRIO_SERVICE"
#!/bin/sh
case "$1" in
  start)
    (sleep 15; PID=$(pgrep -f "klippy.pyc" | head -n 1); [ -n "$PID" ] && renice -n -15 -p "$PID" >/dev/null 2>&1) &
    ;;
esac
EOF
  chmod +x "$KLIPPER_PRIO_SERVICE"
  PID=$(pgrep -f "klippy.pyc" | head -n 1)
  [ -n "$PID" ] && renice -n -15 -p "$PID" >/dev/null 2>&1 || true
  ok_msg "Klipper CPU Priority Boost installed and activated!"
}

function remove_klipper_prio() {
  rm -f "$KLIPPER_PRIO_SERVICE"
  PID=$(pgrep -f "klippy.pyc" | head -n 1)
  [ -n "$PID" ] && renice -n 0 -p "$PID" >/dev/null 2>&1 || true
  ok_msg "Klipper CPU Priority Boost removed and default priority restored!"
}
