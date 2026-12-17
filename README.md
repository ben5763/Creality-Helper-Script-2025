
THIS REPO IS FOR PERSONNAL USE (TESTS ANS DEBUG) - You can use it but at your own risk.

All credits are to be given to hmsghostship/creality-helper-script-2025 / codebrained/creality-helper-script-2025 / and  Copyright © Cyril Guislain (Guilouz)  of course !!

***********************************************************************************************************

## Changes in this fork

Compared to [hmsGhostship/Creality-Helper-Script-2025](https://github.com/hmsGhostship/Creality-Helper-Script-2025) v1.1.0 (commit `bfbde93`). Tested on a K1 Max 2025 with CFS-C, DXC toolhead sensor and FLY-LLL Plus, firmware 1.1.0.27.

**1. Spool Holder could not be saved from the CFS panel**
- Problem: saving the Spool Holder failed and the entry was lost; a manual entry was also wiped a few seconds later; the "Map & Print" button opened the wrong dialog.
- Cause: a variable was used before it was declared; the external-spool timer reset entries that had no Spoolman ID.
- Fix: save inside the try block, keep manual entries, open the Map & Print dialog. File: `files/cfs_mainsail/static/k1c-cfs-panel.js`.

**2. Missing "Map & Print" translation**
- Problem/cause: the `map_print` label was missing, so the raw key was shown.
- Fix: label added for en/de/fr/es/it/nl. File: `files/cfs_mainsail/static/k1c-cfs-i18n.js`.

**3. FR0122 when printing from the external spool (FLY-LLL Plus)**
- Problem: an external spool print stopped with FR0122.
- Cause: the slicer start G-code sends `BOX_ENABLE_CFS_PRINT ENABLE=1`, so the firmware tried to use the CFS-C.
- Fix: send `BOX_ENABLE_CFS_PRINT ENABLE=0` after the boot lock and in `NEXUSP_OFF_EXTERNAL_SPOOL`. Files: `files/macros/lll-plus-nexusp-switch.cfg` (+ copy in `files/cfs-lll-plus-safety/`).

**4. Menu 8 (module updates) exited silently**
- Problem: picking a module and answering y closed the script without installing anything.
- Cause: with `set -e`, `backup_user_configs` returned the status of its last `[ -f ]` test (1 when the file is missing).
- Fix: `return 0` at the end of the function. File: `scripts/menu/update_modules_menu.sh`.

**5. "Unable to open config file" after installing a module**
- Problem: Klipper refused to start after a module install.
- Cause: root's umask on the printer is 0077, so new files were created with mode 600; Klipper runs as user `creality` and could not read them.
- Fix: `umask 022` at the start of `helper.sh`.

**6. Map & Print mapping was overridden by the slicer**
- Problem: the slot chosen in Map & Print was replaced by the slicer's `BOX_MODIFY_TN` line.
- Cause: the lock was cleared by `ENABLE=1`, and it compared `T0` (slicer) with `T1A` (Map & Print) as different tools.
- Fix: clear the lock only on `ENABLE=0` or at print end; compare both notations as the same tool (T0 = T1A, T5 = T2B). Now in `files/cfs_mainsail/klipper/cfs_print_guard.cfg` (see 12).

**7. Every loaded CFS slot was read-only in the panel**
- Problem: the pencil became an eye on every slot holding a spool, RFID or not.
- Cause: the `rfid` field holds the material code, set on any manual spool too.
- Fix: a slot is read-only only when the box data shows a real RFID tag (not editable or vendor set, and a length read). File: `k1c-cfs-panel.js`.

**8. Map & Print auto-open ("Open on Print") did not work**
- Problem: the dialog never opened, or only every other print; "Only on Mismatch" behaved like "Off"; the setting was not kept.
- Cause: the CFS check used firmware commands the K1 Max 2025 lacks; a bypass flag stuck; relative `/cfs-gate` URLs hit Mainsail instead of the editor on port 8088; the server stored on/off only.
- Fix: read the CFS-C state from Klipper; drop the bypass flag; call port 8088; store the 3-way mode on the server. Files: `k1c-cfs-panel.js`, `files/cfs-material-editor/server.py`.

**9. No runout pause in external spool mode**
- Problem: the FLY-LLL Plus sensor stayed disabled after switching to the external spool.
- Fix: `SET_FILAMENT_SENSOR SENSOR=lll_plus_sensor ENABLE=1` when switching. File: `files/macros/lll-plus-nexusp-switch.cfg`.

**10. Map & Print without a source in external spool mode**
- Problem: with nexusp paused, Map & Print only listed empty CFS slots, and "Apply & Print" threw a ReferenceError.
- Cause: no external spool entry existed, and an undefined variable was used.
- Fix: offer the Spool Holder ("EXT") as the only source; the server returns no CFS slots while paused. Files: `files/cfs_mainsail/static/k1c-cfs-map.js`, `server.py`.

**11. Menu 8 re-scan missed some changes**
- Problem: changes to the Map & Print dialog or the translations were never offered as updates.
- Cause: the re-scan compared only `k1c-cfs-panel.js`, and only for Mainsail.
- Fix: compare panel, map and i18n files for Mainsail and Fluidd. File: `update_modules_menu.sh`.

**12. External spool without the FLY-LLL Plus**
- Problem: without a FLY-LLL Plus, a hand-fed external spool could not be chosen. The FR0122 fix and the mapping lock existed only in the LLL module.
- Cause: Klipper allows only one override per command, and the overrides lived in `cfs_lll_safety.cfg`.
- Fix: new shared `cfs_print_guard.cfg`, installed with the panel or the LLL module. It keeps the CFS-C off for a Map & Print "EXT" print and releases at print end. Map & Print always offers EXT (all filaments, no mix). Files: `cfs_print_guard.cfg`, `cfs_lll_safety.cfg`, `k1c-cfs-map.js`, `scripts/cfs_mainsail.sh`, install/remove menus, `options_profile_backup.sh`, `update_modules_menu.sh`.

**13. Spool Holder card greyed out without the FLY-LLL Plus**
- Problem: the card was greyed and could not be edited; a CFS-C retract with an external filament in the head gave FR0122.
- Cause: Klipper returns a missing object as an empty `{}`, so the panel saw the LLL Plus as installed and empty.
- Fix: test a field, not the key. The holder is in use when the head sensor detects filament and no CFS slot is loaded; CFS feed/retract are then blocked. The retract message no longer mentions the LLL Plus. Files: `k1c-cfs-panel.js`, `k1c-cfs-map.js`.

**14. Printer screen did not follow the Spool Holder material**
- Problem: the material set in the panel never appeared on the printer screen.
- Cause: it was stored in the browser only. While the LLL module stops nexusp, the screen app (`vectorp`, port 9999 → 8443) drops material edits.
- Fix: also send `modifyMaterial` for the holder (box 0); resend until the printer reports it (every 15 s, for up to 24 h). File: `k1c-cfs-panel.js`.

***********************************************************************************************************



# Creality Helper Script - 2025 (CFS-C & K1_2025)

This repository provides custom enhancements, multi-material integration, calibration tools, and low-RAM system optimizations for **Creality K1 (2025 Series)** printers (both **`K1_2025_CFS-C`** and standard **`K1_2025`** non-CFS models).

Additional support for **K1 2025 CFS-C** by [@hmsGhostship](https://github.com) and standard **`K1_2025`** (non-CFS) by [@C0DEbrained](https://github.com).

> **⚠️ Firmware & Hardware Compatibility Note:** Verified on **Creality K1C (2025 Series / `C13` board)** with **Creality Firmware `1.1.0.27`** (`S12` CFS-C models such as `K1C_CFS-C`, `K1 SE_CFS-C`, and `K1 Max_CFS-C` share the `X2000E` firmware base, but are currently untested). Always create an **OTA-Safe State Backup** (Backup & Restore Menu → Option `5` or macro `BACKUP_OTA_STATE`, ideally with a USB drive attached) before installing firmware updates.

---

## 📋 Quick Start & Installation

1. **Root your printer** using one of the following methods:
   * **Web-based Method (Recommended):** [Codebrained Creality-2025-Web-Exploit](https://github.com/Creality-2025-Web-Exploit)
   * **Local Python Method:** [Codebrained K1C 2025 Root Exploit Gist](https://github.com)
2. **Install Entware** and reboot the printer:
   ```bash
   wget -O- https://raw.githubusercontent.com/hmsGhostship/Creality-Helper-Script-2025/main/entware/install_entware.sh | sh
   ```
3. **Clone the repository and launch the menu:**
   ```bash
   git clone --depth 1 https://github.com/Creality-Helper-Script-2025.git /usr/data/helper-script
   sh /usr/data/helper-script/helper.sh
   ```

### 🔄 Updating
* **Via Mainsail / Fluidd:** Open **Machine / System → Update Manager** and update **Creality-Helper-Script**.
* **Via SSH Menu:** Run `sh /usr/data/helper-script/helper.sh` and press **`u`** (*Update Helper-Script*), then re-run the installer option for any updated web addon and press **Ctrl + F5** in your browser.

---

## 📚 Documentation & Manuals

Detailed configuration guides, G-code templates, and feature manuals have been organized into dedicated guides:

* **[🏠 Proxmox LXC Setup Guide (Spoolman & Mobile App)](docs/PROXMOX_SETUP.md)**
  * Step-by-step guide to host Spoolman (`:7912`) via Docker and the CFS-C Mobile App (`:8081`) in a Proxmox LXC container.
* **[⚙️ OrcaSlicer Configuration & Multi-Color Guide](docs/ORCASLICER.md)**
  * Machine Start/Change G-Code (CFS-C & Native Klipper), flushing volumes, timelapse layer macro, and `:4409` / `:4408` connection setup for `Map & Print`.
* **[🗄️ CFS-C Material Database Editor & Spoolman Sync](docs/CFS_MATERIAL_EDITOR.md)**
  * Material-specific custom ID ranges (`04301+` PLA / `05301+` PETG / `07301+` ABS), two-way OrcaSlicer drag-and-drop & `.zip` sync, granular CFS-C material permissions (`CF/GF`, `Glow`, `TPU 85A`), **Spoolman Online Check**, **`Select & Push` / `AutoPush` / `AutoSync`**, and automatic 21-language UI translation.
* **[🖥️ CFS-C Web Panel, Calibration Toolbox & Hardware Mods](docs/CFS_PANEL_AND_HARDWARE.md)**
  * Mainsail/Fluidd CFS-C panel, `Map & Print` upload gate, **Speed Fix**, **Purge Volume Fix**, **Adaptive Bed Mesh** (with `S98save_config_guard`), `USECFS=1` `FR0121` guard, and **FLY-LLL Plus Safety (`^PD7`)**.
* **[💾 Backup/Restore, Camera Architecture, Non-CFS Macros & Retire Nexusp](docs/BACKUP_AND_NEXUSP.md)**
  * OTA-safe backups, factory baseline revert, low-RAM dual camera (`mjpg-streamer` / `Go2rtc`), `K1_2025` macro packages (Fans, Input Shaper, `M600`), and `@C0DEbrained`'s **Retire Nexusp Backend**.

---

*Disclaimer: This software is provided "as is" without warranty of any kind. Use it at your own risk.*

### 🆕 Recent Enhancements

* **Local & Remote OctoEverywhere Mode (`Install Menu → 23`):** Choose between local K1C installation or zero-RAM **Remote** mode for an external Docker/Proxmox VM (`klipper-companion`), complete with Moonraker HTTP Power Switch, `OCTOEVERYWHERE` macro, and live `🟢 OE: ON / 🔴 OE: OFF` status bar.
- **Cascading Vendor Dropdown & Spoolman Remaining Weight (`SM · xx%`):** Filter filament names by vendor in the Mainsail/Fluidd slot modal and view Spoolman remaining weight/percentage for non-RFID spools.
- **Spoolman Auto-Location & Pre-Print Weight Guard:** Syncs spool location (`CFS-C 1A`–`1D` ↔ `Regal`), verifies remaining weight against G-Code usage (`+ 5 g` buffer), and fixes `; filament: N` tool mapping in **Map & Print**.
- **Print-Safe `nexusp` Reload:** Reloads `CS56nexusp_service` automatically after profile edits when idle or queues it safely until the active print finishes.
* **Complete Menu Reference (`docs/MENU_REFERENCE.md`):** Full option-by-option guide covering Install, Remove, Customize, Tools, Backup & Restore, and Information menus (see [docs/MENU_REFERENCE.md](docs/MENU_REFERENCE.md)).
