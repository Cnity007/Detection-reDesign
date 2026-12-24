# Detection Studio (reDesign) · System & Flow Specification

## 1. Summary of Functional Reductions & Additions

| Area | Old (`rovdetect`) | New (`Detection reDesign`) |
| :--- | :--- | :--- |
| **Shell & Navigation** | Classic top horizontal menu (`Monitor`, `Ban/Pick`, `Gameplay`, `Summary`, `Assets`, `JSON Output`, `Log`, `Region Debug`) | **Top horizontal menu preserved** (Overlay Studio style, no left sidebar): `Monitor`, `Scene Editor`, `Detected`, `TM Link & Assets`, `JSON Output`, `Log`, Active Scene pill, TM Link status pill, `Settings` |
| **Monitor Controls** | Dense 2-row toolbar + permanent bottom transport bar + multiple extra edit triggers | **Minimalist Monitor**: essential controls only (`Start`/`Stop`, `Window`/`Video`, `Scene`, `Feed`, `Overlay`, `Publish`); single entry to `Scene Editor` via top nav tab; playback bar only in `Video` mode |
| **Scene Editor & Layers** | Nested scene editor without dedicated layer management or multi-select | **Overlay-Studio 3-pane Scene Editor**: Top options bar + Left `LAYERS` tree (Eye/Lock, Drag & Drop move between groups, `+📁` New Group, no bottom Add/Dup/Del clutter) + Interactive 16:9 Canvas (Marquee multi-select, multi-box move, Keyboard Shortcuts `?`) + Contextual Single/Multi Inspector |
| **Asset Ownership** | Bundled `Assets` tab with local `+ New group`, `+ Add pictures`, `delete`, `Save project` | **Removed.** Assets are owned by **Tournament Manager › Detection Asset** and synced via IPC (`load_project` / `reload_assets`). Interactive Add/Delete/Reset demo included in `TM Link & Assets` |
| **TM Link Verification** | Implicit via `detect_status.json` | **Explicit Check:** Top-bar status pill & `TM Link & Assets` tab show `Linked`, `Mismatch`, or `Unlinked` with Re-verify / Create Tournament actions |
| **Data Inspection** | 4 separate tabs (`Ban/Pick`, `Gameplay`, `Summary`, `Region Debug`) | **Unified `Detected` tab** in Region Debug format with status filters, search, and **separate Default vs Added/Custom Scenes sections** |
| **Core Detection** | Capture, Trigger, Icon/Digit/OCR, SlotTrack, Hero Routing, Atomic `snapshot.json` | **Unchanged** (preserved) |

## 2. Diagram Reference

See `docs/detection-redesign.drawio` (4 pages):
1. `1 UI map · Detection reDesign`
2. `2 Flows · TM Link & Asset Sync`
3. `3 Flows · Detected Tab & Custom Scenes`
4. `4 Flows · Core Detection Pipeline`
