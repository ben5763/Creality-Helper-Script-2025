# 🔍 Live Console Filter Toolbar (Mainsail / Fluidd)

### 🔍 Live Console Filter Toolbar (`k1c-console-filter.js` + `k1c-cfs-i18n.js`)
- **Non-Destructive Visual Filtering:** Standalone Web UI tool installed via **Tools Menu -> Option 20 / 21** for both **K1C 2025 (CFS-C)** and **K1C 2025 (Non-CFS)** (`k1c-console-filter.js`, localized across 21 languages via `k1c-cfs-i18n.js`). Matching console lines are hidden purely via CSS (`display: none`) in real time (`MutationObserver` + retroactive history scan); neither the browser buffer nor `klippy.log` is modified.
- **Built-In Presets & Red Warning Mode:** Includes one-click toggles for **CFS Spam** (`address:1 料槽... 余量` / `zszzzzzzz`), **Bed Mesh / prtouch**, **Stats / Temp**, **Timelapse / Cam**, **Heating / Fan**, **Homing / Move**, **CFS Toolchange**, plus **⚠️ Only !!** (shows red `error--text` rows, Creality JSON error codes like `FS2831`, and `!!` lines).
- **Custom Rules Manager (`⚙`):** Add, edit, or delete custom text/regex rules in `localStorage` with two clear per-rule checkboxes:
  - **`⚡` (Active):** Enables/disables the rule in the background.
  - **`📌` (Pin to Bar):** Pins/unpins the rule as a quick-toggle button directly on the console toolbar.

<img width="604" height="495" alt="grafik" src="https://github.com/user-attachments/assets/96fa7eb8-24b9-415d-bc84-61c3acb5529b" />
