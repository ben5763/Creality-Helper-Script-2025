# 📖 Complete Helper Script Menu Reference (`K1C 2025 CFS-C` & `K1C 2025 Stock`)

This guide explains every option across all menus of **Creality Helper Script 2025** (`helper.sh`).

---

## 🏠 Main Menu
* **`1` — `[Install] Menu`:** Install web interfaces, utilities, Klipper extensions, hardware guards, and remote access tools.
* **`2` — `[Remove] Menu`:** Cleanly uninstall any component added via the Install Menu and restore stock defaults.
* **`3` — `[Customize] Menu`:** Toggle Creality stock services, cloud telemetry, `nexusp` backend mode, mDNS, UI themes, and kernel memory tuning.
* **`4` — `[Tools] Menu`:** Everyday maintenance, service restarts, Calibration Toolbox, Web UI addons, Recovery Console, diagnostics, and Live Console Filter.
* **`5` — `[Backup & Restore] Menu`:** Create/restore Klipper config snapshots, OTA firmware migration bundles, and reusable Options Profiles.
* **`6` — `[Information] Menu`:** Live status dashboard showing installed modules (`✓` / `✗`), active Moonraker port (`7126` vs `7125`), service states, and camera registers.

---

## 📦 Install & Remove Menu
* **`1` — `Moonraker & Nginx`:** Installs Moonraker API server and Nginx reverse proxy (automatically routes port `7126` when `nexusp` is active, or `7125` when `nexusp` is retired).
* **`2` — `Fluidd`:** Installs the Fluidd web interface (accessible on port `4408`).
* **`3` — `Mainsail`:** Installs the Mainsail web interface (accessible on port `4409` and proxied on port `80` / OrcaSlicer *Device* tab).
* **`4` — `Entware`:** Installs the Entware package manager (`/opt`) for additional Linux CLI utilities.
* **`5` — `Klipper Gcode Shell Command`:** Enables `[gcode_shell_command]` in Klipper so macros can execute shell scripts.
* **`6` — `Restore Input Shapers (adds `INPUT_SHAPER_CALIBRATE`, `INPUT_SHAPER_CALIBRATE_SAVE`, `CALIBRATE_SHAPER_X`, `CALIBRATE_SHAPER_Y`, and `SAVE_INPUT_SHAPER` macros)`:** Restores full `[input_shaper]` calibration (`SHAPER_CALIBRATE`) and resonance shaping support.
* **`7` — `Extended Gcode Params`:** Adds `[extended_gcode_params]` for extended slicer/macro compatibility.
* **`8` — `Toolhead Filament Sensor (DXC / Extruder)`:** Configures a direct toolhead filament runout/presence sensor (e.g., Phaetus DXC extruder on `PD7`).
* **`9` — `CFS-C Universal Purge Speed Fix` *(CFS-C)*:** Optimizes `box_control.pyc` filament purge speeds during multicolor toolchanges.
* **`10` — `CFS-C Purge Volume Fix (Prime Tower)` *(CFS-C)*:** Fixes excessive purge volumes in `box.cfg` when using a prime tower.
* **`11` — `Motor Sound Support`:** Enables stepper motor musical tones and audio feedback macros (`BEEP`, `ALARM_MUSIC`).
* **`12` — `Useful Macros`:** Installs helper macros (`START_PRINT` hooks, filament load/unload, bed leveling shortcuts, etc.).
* **`13` — `Git Backup`:** Configures automated Git-based backups of your `printer_data/config` folder to GitHub/GitLab.
* **`14` — `OctoEverywhere`:** Installs OctoEverywhere remote access & AI failure detection — supports both **Local** (on-printer daemon with 28 MB `MemAvailable` guard) and **Remote Server Mode** (offloaded to a Proxmox/Linux companion VM to save ~22 MB RAM on the printer; see [docs/PROXMOX_SETUP.md](PROXMOX_SETUP.md)).
* **`15` — `CFS-C Material Database Editor` *(CFS-C)*:** Installs the web-based material & RFID database editor on port `8088` with Spoolman integration, OrcaSlicer import/export, and automatic Mainsail/Fluidd sidebar links (see [docs/CFS_MATERIAL_EDITOR.md](CFS_MATERIAL_EDITOR.md)).
* **`16` — `FLY-LLL Plus Safety & Auto-Switch (PD7)`:** Configures the external FLY-LLL Plus buffer/sensor on `^PD7` with boot fail-safe detection and 1-click switching between CFS-C and External Spool (`NEXUSP_OFF_EXTERNAL_SPOOL` / `NEXUSP_ON_CFS`; see [docs/CFS_PANEL_AND_HARDWARE.md](CFS_PANEL_AND_HARDWARE.md)).
* **`17` — `CFS-C Pre-Print Filament Guard` *(CFS-C)*:** Verifies before print start that all required slicer filament slots are loaded and ready in the CFS-C.
* **`18` — `Save Config Guard`:** Protects `printer.cfg` `SAVE_CONFIG` operations against race conditions or partial writes.

---

## ⚙️ Customize Menu
* **`1 / 2` — `Install / Remove Block Creality Cloud Telemetry`:** Blocks Creality cloud tracking endpoints via `/etc/hosts` and firewall rules while keeping local LAN printing intact.
* **`3 / 4` — `Disable / Restore Creality Stock Services`:** Disables unused Creality background daemons to free RAM and CPU cycles.
* **`5 / 6` — `Retire / Restore Nexusp Backend` *(CFS-C)*:** Switches cleanly between Creality's `nexusp` mode (Moonraker on `7126`, required for CFS-C) and pure native Klipper/Moonraker mode (Moonraker on `7125`; see [docs/BACKUP_AND_NEXUSP.md](BACKUP_AND_NEXUSP.md)).
* **`7 / 8` — `Disable / Restore Creality mDNS Advertising`:** Stops duplicate mDNS announcements when running custom hostnames/Avahi.
* **`9` — `Install Creality Dynamic Logos for Fluidd`:** Adds K1-series SVG printer logos to Fluidd.
* **`10 / 11 / 11a` — `Install / Remove / Update Guppy Screen`:** Replaces the stock touchscreen UI with Guppy Screen (currently disabled on C13 2025 hardware).
* **`12` — `Remove CFS-C recognition (back to K1_2025)` *(CFS-C)*:** Reverts printer model detection from `K1_2025_CFS-C` back to standard `K1_2025`.
* **`13 / 14` *(CFS-C)* / `12 / 13` *(Stock)* — `Install / Remove Kernel Wi-Fi DMA Fragmentation Guard`:** Installs `/usr/apps/etc/init.d/S10vm_frag_guard` (`vm.min_free_kbytes = 8192`, `vm.vfs_cache_pressure = 200`) to prevent contiguous `32 KB` (`order=3`) memory exhaustion under heavy SDIO Wi-Fi traffic on the C13 kernel.
* **`15 / 16` *(CFS-C)* / `14 / 15` *(Stock)* — `Install / Remove Klipper CPU Priority Boost`:** Installs `/usr/apps/etc/init.d/S99klipper_prio` (`renice -n -15` on `klippy.pyc`) so Klipper's MCU timer loop always takes scheduling priority over web/Spoolman/timelapse spikes during `END_PRINT` (preventing `BM0110` / `Timer too close`).

---

## 🛠️ Tools Menu
* **`1 / 2` — `Prevent / Allow updating Klipper configuration files`:** Locks or unlocks stock Klipper config files against Creality OTA overwrites.
* **`3 / 4` — `Enable / Disable camera settings in Moonraker`:** Registers USB (`/dev/video2`) and chassis (`/dev/video0`) webcams in `moonraker.conf` with hardware V4L2 register controls (`CAM_SETTINGS`).
* **`5` — `Add chassis light control`:** Adds `[output_pin LED]` control for the chamber light in Mainsail/Fluidd.
* **`6 / 7 / 8` — `Restart Nginx / Moonraker / Klipper service`:** Safely restarts individual backend services.
* **`9` — `Update Entware packages`:** Runs `opkg update && opkg upgrade` for installed Entware packages.
* **`10 / 11` — `Clear cache / Clear logs files`:** Frees disk space by cleaning temporary caches and rotated log files.
* **`12 / 13` — `Enable / Disable Creality Calibration Toolbox (BED MESH)`:** Installs `A_BED_MESH_CALIB` (`🟥 OFF` / `🟩 ORIGINAL` / `🟦 ADAPTIVE`), `start_with_bedmesh_cal: False` override, and automatic non-ASCII object name sanitization for adaptive bed meshing (see [docs/CFS_PANEL_AND_HARDWARE.md](CFS_PANEL_AND_HARDWARE.md)).
* **`14 / 15` — `Install / Remove CFS-C Dashboard Panel` *(CFS-C)* / `Spool Holder Web Addon` *(Stock)*:** Adds the interactive CFS-C / Spool Holder card (`k1c-cfs-panel.js`) to Mainsail & Fluidd.
* **`16 / 17` — `Install / Remove Recovery Console (reccon)`:** Installs an emergency recovery shell accessible even if Moonraker/Nginx is down.
* **`18` — `Show Top RAM & Storage Consumers`:** Displays real-time RAM (`MemAvailable`, `/proc/buddyinfo`, top processes) and `/usr/data` disk usage.
* **`19` — `Set OctoEverywhere Log Level`:** Switches OctoEverywhere logging between quiet (`WARNING`) and verbose (`INFO`/`DEBUG`) to reduce flash writes and RAM churn.
* **`20 / 21` — `Install / Remove Live Console Filter Toolbar (Mainsail / Fluidd)`:** Installs the standalone, non-destructive live console filter bar (`k1c-console-filter.js` + 21-language `k1c-cfs-i18n.js`; see [docs/CONSOLE_FILTER.md](CONSOLE_FILTER.md)).

---

## 💾 Backup & Restore Menu
* **`Klipper Config Backup / Restore`:** Archives `printer_data/config` into timestamped `.tar.gz` backups.
* **`Full OTA Firmware State Backup / Restore`:** Exports all Helper Script mods, services, web addons, and configs so they can be restored in one step after a Creality firmware update (see [docs/BACKUP_AND_NEXUSP.md](BACKUP_AND_NEXUSP.md)).
* **`Options Profile Backup / Restore`:** Saves your selected Helper Script feature set as a portable profile to replicate across printers.

---

## ℹ️ Information Menu
Provides a live, color-coded overview (`✓` active, `✗` inactive, `~` partial, `-` N/A) of all installed Helper Script modules and system states:
* **Essentials & Utilities:** Moonraker & Nginx, Fluidd, Mainsail, Entware, Klipper Gcode Shell Command, and Recovery Console (`reccon`).
* **Improvements, Tools & Web Addons:** Input Shaper, Extended Gcode Params, Toolhead Sensor (`DXC`), CFS-C Purge Fixes, FLY-LLL Plus Safety & Auto-Switch (`PD7`), Material Database Editor (`:8088`), Pre-Print Filament Guard, Calibration Toolbox, CFS-C / Spool Holder Web Addons, and Live Console Filter (`Mainsail` / `Fluidd`).
* **Camera & Remote Access:** Live hardware register detection (`USB` / `Chassis` / `Stock`), OctoEverywhere (`Local` vs. `Remote Server Mode`), Tailscale, SimplyPrint, and Push Notifications.
* **Customization & Backend State:** Cloud telemetry blocker, Kernel Wi-Fi DMA Fragmentation Guard (`S10vm_frag_guard`), disabled stock services, `nexusp` backend status, and active Moonraker port (`7126` vs. `7125`).

---

## 🖥️ System Menu
Displays real-time hardware, network, and OS telemetry directly from the printer:
* **System & Identity:** Linux kernel version (`5.10.186`), Creality firmware build, hostname, active menu profile (`CFS-C Menu`), and hardware serial number (`Device SN`).
* **Network:** Active `IP Address` (`WLAN` / `LAN`) and `MAC Address`.
* **Live Resources & Uptime:** `CPU Usage` (1-, 5-, and 15-minute load averages), `RAM Free` (`MemAvailable` out of `200 MB`), `/usr/data` `Disk Usage` (`6.4 GB`), and `Uptime` since last boot.
