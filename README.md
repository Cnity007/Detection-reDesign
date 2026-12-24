# Detection Studio (NREL Detect) · reDesign Prototype

Clickable UX/UI prototype for the redesigned **Detection Studio**, preserving the classic **top horizontal navigation bar** layout and adopting the clean **Overlay Studio** dark workspace (`--bg: #1e1e22`, `--blue: #378ef0`, `--green: #2d9d78`) with a minimalist **Monitor** and a **3-pane Scene Editor**.

## Key Improvements

1. **Classic Top-Bar Navigation + Viewport-Fitted Pages**
   - Top horizontal navigation bar (`Monitor`, `Scene Editor`, `Detected`, `TM Link & Assets`, `JSON Output`, `Log`, Active Scene pill, TM Link status badge, `Settings`).
   - Every view (`Monitor`, `Scene Editor`, `TM Link & Assets`, `JSON Output`, `Log`, `Settings`) scales cleanly to the viewport without excessive empty bottom space.

2. **Simplified Monitor View**
   - Clean, uncluttered toolbar with essential controls only (`Start`/`Stop`, `Window`/`Video`, `Scene`, `Feed`, `Overlay`, `Publish`).
   - Navigation to `Scene Editor` is unified cleanly in the top menu tab only (no extra `Edit Scenes` button or canvas click-through).
   - Conditional bottom video transport bar (`-1s`, `Play/Pause`, `+1s`, `Speed`) appears only when `Video` mode is selected.

3. **Redesigned 3-Pane Scene Editor + Drag-Drop Layer Tree**
   - **Left Pane (`LAYERS`)**: Clean layer list (no bottom Add/Duplicate/Delete bar), Eye/Lock per layer, `+📁` New Layer Group button, and **mouse Drag & Drop** to move layers between Layer Groups or reorder stack order. Supports `Ctrl/Cmd+Click` and `Shift+Click` range selection.
   - **Center Pane (`Interactive Canvas`)**: Persistent box selection on click & release, **Marquee drag selection** (rubber-band multi-select), drag-to-move multiple boxes together, 8-point resize handles, drawing tools (`Select [V]`, `Icon [O/I]`, `Number [N]`, `Text [T]`), and full **keyboard shortcuts** (`?` for cheat sheet: `V/O/N/T`, `Ctrl+A`, `Ctrl+D`, `Delete`, `H`, `L`, `[` / `]`, `Arrows`/`Shift+Arrows`, `+`/`-`/`0`, `F`, `Ctrl+S`).
   - **Right Pane (`Contextual Inspector`)**: Single-region live read/transform/rules/Array Copies **and** Multi-Selection batch inspector (Batch Group move, Align Left/Center/Top/Middle, Duplicate All, Delete All).

4. **TM Link & Unified `Detected` Tab**
   - **TM Link & Assets**: Bundled local `Assets` authoring removed in favor of Tournament Manager ownership; explicit `Linked` / `Mismatch` / `Unlinked` verification, tournament switching, plus interactive asset Add/Delete demo that updates Detection live.
   - **Detected Tab**: Unified Region Debug table separating **Default Scenes** vs **Added / Custom Scenes**, with inline **Override**, **Teach to TM**, and **Edit Layer**.

## Run Locally

Needs [Node.js](https://nodejs.org):

```bash
npm install
npm run build
npm run preview
```

Or double-click `start-prototype.bat` on Windows.
