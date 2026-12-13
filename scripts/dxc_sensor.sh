#!/bin/sh

set -e

SOURCE_FILE="$HS_FILES/dxc-filament-sensor/dxc_sensor.cfg"
TARGET_FILE="$HS_CONFIG_FOLDER/dxc_sensor.cfg"
INCLUDE_LINE="[include Helper-Script/dxc_sensor.cfg]"

dxc_sensor_message() {
  top_line
  title 'DXC Filament Sensor Setup:' "${yellow}"
  inner_line
  hr
  echo -e " │ ${cyan}This patch installs the custom DXC Filament Sensor macro.      ${white}│"
  echo -e " │ ${cyan}It injects the proper include into your printer.cfg and        ${white}│"
  echo -e " │ ${cyan}safely disables the factory filament switch sensor entries     ${white}│"
  echo -e " │ ${cyan}to prevent system conflicts.                                   ${white}│"
  hr
  bottom_line
}

install_dxc_sensor() {
  dxc_sensor_message
  local yn
  while true; do
    install_msg "DXC Filament Sensor" yn
    case "${yn}" in
      Y|y)
        echo "=== Starte Installation des DXC Filament Sensors ==="
        if [ ! -f "$SOURCE_FILE" ]; then
            echo "Error: Source macro dxc_sensor.cfg not found at $SOURCE_FILE!"
            break
        fi
        
        mkdir -p "$HS_CONFIG_FOLDER"
        chmod 755 "$HS_CONFIG_FOLDER"
        
        # 1. COPY DXC CONFIGURATION
        cp -f "$SOURCE_FILE" "$TARGET_FILE"
        chmod 644 "$TARGET_FILE"
        
        # 2. CLEAN UP OLD INCLUDE ENTRIES
        sed -i '/\[include Helper-Script\/dxc_sensor.cfg\]/d' "$PRINTER_CFG"
        
        # 3. INSERT THE NEW INCLUDE AT THE VERY TOP ON LINE 2
        sed -i "/^[[:space:]]*#[[:space:]]*CreateDate:.*/a $INCLUDE_LINE" "$PRINTER_CFG"
        
        # 4. SECTION-AWARE DEACTIVATION (Comments out entire stock filament_sensor block incl. pause_on_runout & runout_gcode)
        python3 - "$PRINTER_CFG" << 'PYEOF'
import sys
cfg = sys.argv[1]
lines = open(cfg, encoding="utf-8", errors="replace").readlines()
out, in_sec = [], False
for ln in lines:
    st = ln.strip()
    if st.startswith("[filament_switch_sensor filament_sensor]") or st.startswith("# [filament_switch_sensor filament_sensor]") or st.startswith("#[filament_switch_sensor filament_sensor]"):
        in_sec = True
        out.append(ln if ln.lstrip().startswith("#") else "# " + ln)
        continue
    if in_sec:
        if st.startswith("[") or st.startswith("#*#"):
            in_sec = False
            out.append(ln)
        elif st == "":
            out.append(ln)
        elif ln.lstrip().startswith("#"):
            out.append(ln)
        else:
            out.append("# " + ln)
        continue
    out.append(ln)
open(cfg, "w", encoding="utf-8").writelines(out)
PYEOF
        
        echo "[OK] DXC Sensor successfully installed at the top of printer.cfg."
        echo "Info: Restarting Klipper service..."
        restart_klipper
        break;;
      N|n)
        error_msg "Installation canceled!"
        break;;
      *)
        error_msg "Please select a correct choice!";;
    esac
  done
}

remove_dxc_sensor() {
  dxc_sensor_message
  local yn
  while true; do
    remove_msg "DXC Filament Sensor" yn
    case "${yn}" in
      Y|y)
        if grep -q "^\[include Helper-Script/cfs_lll_safety\.cfg\]" "$PRINTER_CFG" 2>/dev/null; then
          error_msg "REMOVE LOCKED: FLY-LLL Plus Safety & Auto-Switch (PD7) is still active!"
          echo -e "  Please uninstall FLY-LLL Plus (Option 16) first before removing DXC,"
          echo -e "  otherwise pin PD7 would be claimed twice!"
          echo
          break
        fi
        echo "=== Starte Deinstallation des DXC Filament Sensors ==="
        
        # 1. REMOVE DXC-INCLUDE
        sed -i '/\[include Helper-Script\/dxc_sensor.cfg\]/d' "$PRINTER_CFG"
        
        # 2. SECTION-AWARE RESTORE OF FACTORY filament_sensor BLOCK
        python3 - "$PRINTER_CFG" << 'PYEOF'
import sys, re
cfg = sys.argv[1]
lines = open(cfg, encoding="utf-8", errors="replace").readlines()
out, in_sec = [], False
for ln in lines:
    st = ln.strip()
    if re.match(r'^#\s*\[filament_switch_sensor filament_sensor\]', st):
        in_sec = True
        out.append(re.sub(r'^(\s*)#\s?', r'', ln, count=1))
        continue
    if in_sec:
        if st.startswith("[") or st.startswith("#*#"):
            in_sec = False
            out.append(ln)
        elif st == "":
            in_sec = False
            out.append(ln)
        elif st.startswith("#"):
            out.append(re.sub(r'^(\s*)#\s?', r'', ln, count=1))
        else:
            out.append(ln)
        continue
    out.append(ln)
open(cfg, "w", encoding="utf-8").writelines(out)
PYEOF
        
        # 3. DELETE FILE
        rm -f "$TARGET_FILE"
        
        echo "[OK] Deinstallation abgeschlossen. Info: Restarting Klipper service..."
        restart_klipper
        break;;
      N|n)
        error_msg "Deletion canceled!"
        break;;
      *)
        error_msg "Please select a correct choice!";;
    esac
  done
}