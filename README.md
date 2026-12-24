# NREL Detect (Detection Studio · reDesign) — Interactive Prototype

Clickable UX/UI prototype for the redesigned **Detection Studio (`NREL Detect`)**, designed to pair seamlessly with **Tournament Manager (`NREL Engine`)** and **Overlay Studio** (`engin--main`).

Built with **React 19 + TypeScript + Vite**, configured with relative paths (`base: './'`) and GitHub Actions deployment for instant **GitHub Pages** hosting.

---

## Features You Can Test in This Prototype

1. **Unified Top Navigation + Viewport-Fitted Dark UI**
   - Top horizontal navigation bar (`Monitor`, `Scene Editor`, `Detected`, `TM Link & Assets`, `JSON Output`, `Log`, `⚙ Settings`) unified on the left, with real-time **Active / Frozen Scene** and **Tournament Manager Link** status pills on the right.

2. **Minimalist `Monitor` + Video Mockup Player**
   - Clean 16:9 stage with essential controls (`Start/Stop`, `Window`/`Video`, `Scene`, `Feed`, `Overlay`, `Publish`).
   - Switch to **`Video`** mode to scrub/play the built-in **Mockup Gameplay Reel** (`Ban/Pick` → `Gameplay` → `Summary`) or load your own local `.mp4` / `.webm` footage (`📹 Load Video…`).

3. **Auto-Freeze While Editing & Instant Resume (`Edit-While-Monitoring`)**
   - Clicking **`Scene Editor`** while detection is running automatically pauses detection (`❄ FROZEN (Edit)`), preserves prior `Detected` readings and `snapshot.json`, and pulls Monitor's **exact current screen or `<video>` frame** onto the Scene Editor canvas (`Use Monitor Frame`).
   - Click **`▶ Finish & Detect`** / **`▶ Finish & Resume on Monitor`** to resume live detection with your updated or newly created scene immediately.

4. **Redesigned 3-Pane `Scene Editor` (Overlay Studio Style)**
   - **Left (`LAYERS`)**: Collapsible layer groups, search & kind filters (`All`/`Icon`/`Number`/`Text`), `👁` Visibility & `🔒` Lock per layer, `+📁` New Group, and **mouse Drag & Drop** across groups/stack order.
   - **Center (`Canvas`)**: Click-persistent boxes, **Marquee drag multi-select**, **1:1 true Circle lock** (never stretches into rounded rectangles), draw tools (`Select [V]`, `+ Icon [O/I]`, `+ Number [N]`, `+ Text [T]`), and `?` Shortcuts cheatsheet (**`Ctrl+Z`/`Ctrl+Y` Undo/Redo**, **`Ctrl+C`/`Ctrl+V`**, **`Ctrl+D`**, **`Ctrl+A`**, **`Arrows`**, **`Delete`**).
   - **Right (`Inspector`)**: Single-region live preview + Transform/Rules + Array Copies, complete `<select>` dropdowns for all Layer Groups, plus **Multi-Selection batch tools** (Batch Move Group, Align Left/Center/Top/Middle, Duplicate/Delete All).

5. **Full Default Scenes + Unified `Detected` Tab + 10-Player JSON**
   - Complete original default region sets: **`Ban / Pick` (`19`)**, **`Gameplay (Battle Stats)` (`125` — all 10 players × hero, spell, rune, respawn, KDA, gold, 6 item slots + HUD)**, **`Summary` (`54` — all 10 players + MVP badges)**.
   - Separate sections for **Default Scenes** vs **Added / Custom Scenes**, inline **Override**, and dynamic **10-player `snapshot.json`** viewer.

6. **Tournament Manager Ownership & Operator-Confirmed `Teach to TM`**
   - Bundled local `Assets` removed; simulates TM IPC link (`Linked` / `Mismatch` / `Unlinked`), tournament switching, and live asset Add/Delete.
   - Clicking **`Teach to TM`** opens a Crop Confirmation Modal showing the actual region crop from the canvas alongside 3 smart candidate suggestions (Top-K score details, Ban/Pick drafted roster, Override) before saving to TM.

---

## Documentation Inside This Folder

- **[`SYSTEM-DOC.md`](./SYSTEM-DOC.md)** — Complete specification, comparison table (`Old` vs `reDesign`), region inventory, and system flow summary (Thai).
- **[`docs/detection-redesign.drawio`](./docs/detection-redesign.drawio)** — 4-page interactive architecture & flow diagram (UI Map, Monitor & Freeze-on-Edit Flow, Scene Editor & Layers Flow, TM Link / Teach to TM / Detected Flow). Generated via [`docs/tools/gen_drawio.py`](./docs/tools/gen_drawio.py).

---

## Run Locally

Needs [Node.js](https://nodejs.org) (`v20+` recommended):

```bash
npm install
npm run build
npm run preview
```

Or double-click `start-prototype.bat` on Windows.

---

## Publish on GitHub Pages (Step-by-Step)

This folder is already pre-configured for GitHub Pages:
- [`vite.config.mts`](./vite.config.mts) sets `base: './'` so assets resolve cleanly under `https://<username>.github.io/<repo>/`.
- [`public/.nojekyll`](./public/.nojekyll) disables Jekyll filtering.
- [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) automatically builds and deploys `dist/` on push to `main` or `master`.

To publish:
1. Create a new repository on GitHub and push the contents of this `Detection reDesign` folder to `main`:
   ```bash
   git add .
   git commit -m "Ready Detection reDesign prototype for GitHub Pages"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
2. On GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Wait ~1 minute for the **Deploy NREL Detect Prototype to GitHub Pages** workflow to finish — your playable prototype URL will be live!
