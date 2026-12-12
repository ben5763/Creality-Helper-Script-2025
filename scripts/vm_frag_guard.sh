#!/bin/sh

set -e

VM_FRAG_GUARD_SERVICE="/usr/apps/etc/init.d/S10vm_frag_guard"

function install_vm_frag_guard() {
  mkdir -p /usr/apps/etc/init.d
  cat << 'EOF' > "$VM_FRAG_GUARD_SERVICE"
#!/bin/sh
case "$1" in
  start)
    [ -w /proc/sys/vm/min_free_kbytes ] && echo 12288 > /proc/sys/vm/min_free_kbytes
    [ -w /proc/sys/vm/vfs_cache_pressure ] && echo 200 > /proc/sys/vm/vfs_cache_pressure
    ;;
esac
EOF
  chmod +x "$VM_FRAG_GUARD_SERVICE"
  "$VM_FRAG_GUARD_SERVICE" start
  ok_msg "Kernel Wi-Fi DMA Fragmentation Guard installed and activated!"
  echo -e " ${cyan}Current /proc/buddyinfo:${white}"
  cat /proc/buddyinfo 2>/dev/null || true
}

function remove_vm_frag_guard() {
  rm -f "$VM_FRAG_GUARD_SERVICE"
  [ -w /proc/sys/vm/min_free_kbytes ] && echo 1800 > /proc/sys/vm/min_free_kbytes
  [ -w /proc/sys/vm/vfs_cache_pressure ] && echo 100 > /proc/sys/vm/vfs_cache_pressure
  ok_msg "Kernel Wi-Fi DMA Fragmentation Guard removed and kernel defaults restored!"
}
