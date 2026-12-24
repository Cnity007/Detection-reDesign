# NREL Detect (Detection Studio · reDesign Prototype)

Interactive UX/UI prototype for the redesigned **Detection Studio (`NREL Detect`)**, designed to integrate cleanly with **Tournament Manager (`NREL Engine`)** and **Overlay Studio**.

---

## Overview

This prototype demonstrates how the Detection workflow is streamlined compared to the legacy `rovdetect` client:

- **Unified Top Navigation Bar**: All main views (`Monitor`, `Scene Editor`, `Detected`, `TM Link & Assets`, `JSON Output`, `Log`, `⚙ Settings`) sit cleanly in a single top-left bar, with live **Active / Frozen Scene** and **Tournament Manager Link** status pills on the right.
- **Asset Ownership in Tournament Manager**: Bundled local `Assets` are removed from Detection. Assets (`pick`, `ban`, `item`, `digits`, `result`) are synced from Tournament Manager, with explicit link checks (`Linked`, `Mismatch`, `Unlinked`) and live reload simulation.
- **Unified `Detected` Tab**: Replaces the separate `Ban/Pick`, `Gameplay`, `Summary`, and `Region Debug` tabs with a single Region Debug view that clearly separates **Default Scenes** (`19 / 125 / 54` regions) from **Added / Custom Scenes**.
- **Safe Edit-While-Monitoring (`Auto-Freeze`)**: Entering `Scene Editor` while Detection is running automatically pauses detection, freezes the last valid `Detected` & `snapshot.json` readings, and pulls Monitor's live screen or video frame onto the editor canvas.

---

## Interactive Features to Try

### 1. `Monitor` (Minimal Live View & Video Mockup)
- Toggle between **`Window`** and **`Video`** sources, force a **`Scene`**, or switch preview **`Feed`**.
- In **`Video`** mode, play/pause, step `-1s` / `+1s`, drag the **Timeline Scrubber**, change playback speed (`0.5x`–`4x`), or click **`📹 Load Video…`** to test with your own `.mp4` / `.webm` gameplay footage.
- Toggle **`Overlay`** to preview all detection boxes live (`19` Ban/Pick, `125` Gameplay, `54` Summary).

### 2. `Scene Editor` (3-Pane Studio)
- **Auto-Capture from Monitor**: Automatically loads the scene and exact frame/video moment Monitor was capturing (`Use Monitor Frame`).
- **Left Pane (`LAYERS`)**: Collapsible layer groups, search and filter (`All` / `Icon` / `Number` / `Text`), `👁` Show/Hide and `🔒` Lock/Unlock, `+📁` New Group, and **mouse Drag & Drop** to move layers between groups or reorder.
- **Center (`Interactive Canvas`)**: Persistent box selection on click, **Marquee drag** to select multiple boxes, locked **1:1 Circle** aspect ratio for Icon circles, draw tools (`Select [V]`, `+ Icon [O/I]`, `+ Number [N]`, `+ Text [T]`), and **`?` Keyboard Shortcuts** (`Ctrl+Z`/`Ctrl+Y` Undo/Redo, `Ctrl+C`/`Ctrl+V`, `Ctrl+D`, `Ctrl+A`, `Arrows`, `Delete`).
- **Right Pane (`Inspector`)**: Live region reading, complete `Layer Group` dropdown across all scene groups, transform coordinates, detection rules, **Make Array Copies**, plus **Multi-Selection batch tools** (Batch Group Move, Align Left/Center/Top/Middle, Duplicate/Delete All).
- Click **`▶ Finish & Detect`** / **`▶ Finish & Resume on Monitor`** to resume live detection immediately with your updated or newly created scene.

### 3. `Detected`, `Teach to TM` & `TM Link & Assets`
- **Full Default Region Coverage**: Inspect all `19` Ban/Pick regions, `125` Gameplay regions (all 10 players × hero, enchantment, spell, respawn, KDA, gold, and 6 item slots + HUD), and `54` Summary regions.
- **Operator-Confirmed `Teach to TM`**: Click **`Teach to TM`** on `?` (`blue1_hero` at `0.49`) to inspect the **actual cropped frame preview** alongside smart candidate suggestions (Top-K score guesses, Ban/Pick drafted roster, Override) before saving to Tournament Manager.
- **Simulate TM Changes**: On **`TM Link & Assets`**, switch link states (`Linked` / `Mismatch` / `Unlinked`), switch/create tournaments, add new assets with images, or delete heroes/items (`×`) to see Detection update live across `Monitor`, `Detected`, `JSON Output`, and `Log`.

---

## Included Documentation

- **[`SYSTEM-DOC.md`](./SYSTEM-DOC.md)** — Detailed specification, feature comparison table (`Old` vs `reDesign`), region inventory, and system flows (Thai).
- **[`docs/detection-redesign.drawio`](./docs/detection-redesign.drawio)** — 4-page interactive flow diagram (`UI Map`, `Monitor & Freeze-on-Edit`, `Scene Editor & Layers`, `TM Link / Teach to TM / Detected`).
