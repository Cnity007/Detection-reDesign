import {
  useEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ASSET_GROUP_META } from '../data';
import {
  addCustomScene,
  addLog,
  addRegionAt,
  captureEditorSnapshot,
  circleHeightFromWidth,
  circleWidthFromHeight,
  commitEditorSnapshot,
  copyRegionsToClipboard,
  deleteCustomScene,
  deleteRegions,
  duplicateRegions,
  duplicateScene,
  emit,
  evaluateRegion,
  finishEditAndResumeDetect,
  makeArrayCopies,
  moveRegionsToLayer,
  notify,
  openTeachModal,
  pasteRegionsFromClipboard,
  pushUndo,
  redoEditor,
  saveEditorToTmProfile,
  setEditorSelection,
  shiftRegionOrder,
  undoEditor,
  useStore,
  type EditorSnapshot,
} from '../store';
import type { AssetGroupId, RegionDef, SceneDef } from '../types';

type BoxOrigins = Record<string, { x: number; y: number }>;

type DragState =
  | {
      mode: 'move';
      startX: number;
      startY: number;
      origins: BoxOrigins;
      snap: EditorSnapshot;
      changed?: boolean;
    }
  | {
      mode: 'resize';
      id: string;
      handle: string;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      origW: number;
      origH: number;
      snap: EditorSnapshot;
      changed?: boolean;
    }
  | {
      mode: 'draw';
      kind: 'Icon' | 'Number' | 'Text';
      startX: number;
      startY: number;
      curX: number;
      curY: number;
    }
  | {
      mode: 'marquee';
      startX: number;
      startY: number;
      curX: number;
      curY: number;
      additive: boolean;
      initialIds: string[];
    };

type LayerDropTarget =
  | { kind: 'group'; group: string }
  | { kind: 'row'; id: string; group: string; pos: 'before' | 'after' }
  | null;

const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const;

const SHORTCUTS: [string, string][] = [
  ['Ctrl + Z', 'Undo last edit'],
  ['Ctrl + Y / Shift+Z', 'Redo edit'],
  ['V', 'Select / Marquee tool'],
  ['O / I', 'Draw Icon circle region'],
  ['N', 'Draw Number region'],
  ['T', 'Draw Text (OCR) region'],
  ['Drag empty canvas', 'Marquee select multiple layers'],
  ['Shift / Ctrl + Click', 'Add or toggle multi-selection'],
  ['Ctrl + A', 'Select all visible unlocked layers'],
  ['Ctrl + C / Ctrl + V', 'Copy / Paste selected layer(s)'],
  ['Ctrl + D', 'Duplicate selected layer(s)'],
  ['Delete / Backspace', 'Delete selected layer(s)'],
  ['Arrows / Shift+Arrows', 'Nudge selected (0.2% / 1.0%)'],
  ['H / L', 'Toggle Show-Hide / Lock-Unlock'],
  ['[  /  ]', 'Send backward / Bring forward'],
  ['F', 'Toggle canvas labels'],
  ['+ / - / 0', 'Zoom In / Out / Reset 100%'],
  ['Esc', 'Clear selection / Cancel tool'],
  ['Ctrl + S', 'Save layout to TM Profile'],
];

export function SceneEditorPage() {
  const s = useStore();
  const sc = s.scenes.find(x => x.id === s.editorSceneId) || s.scenes[0]!;
  const stageRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const editorVideoRef = useRef<HTMLVideoElement>(null);

  const [drag, setDrag] = useState<DragState | null>(null);
  const [newSceneOpen, setNewSceneOpen] = useState(false);
  const [nsName, setNsName] = useState('');
  const [nsPhase, setNsPhase] = useState('custom');
  const [nsTrig, setNsTrig] = useState<SceneDef['triggerType']>('Image');

  const [copyCount, setCopyCount] = useState(4);
  const [copyDx, setCopyDx] = useState(0);
  const [copyDy, setCopyDy] = useState(11.5);

  // Layer panel drag & drop + custom empty groups + batch group target
  const [draggingIds, setDraggingIds] = useState<string[]>([]);
  const [dropTarget, setDropTarget] = useState<LayerDropTarget>(null);
  const [extraGroups, setExtraGroups] = useState<string[]>([]);
  const [newGroupOpen, setNewGroupOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [batchGroup, setBatchGroup] = useState('');
  const [batchCustomGroupOpen, setBatchCustomGroupOpen] = useState(false);
  const [batchCustomGroup, setBatchCustomGroup] = useState('');
  const [singleCustomGroupOpen, setSingleCustomGroupOpen] = useState(false);
  const [singleCustomGroup, setSingleCustomGroup] = useState('');
  const [showShortcuts, setShowShortcuts] = useState(false);

  const defaultScenes = s.scenes.filter(x => x.category === 'default');
  const customScenes = s.scenes.filter(x => x.category === 'custom');

  const selectedIds = s.editorSelectedIds.filter(id => sc.regions.some(r => r.id === id));
  const selectedRegions = sc.regions.filter(r => selectedIds.includes(r.id));
  const selectedRegion =
    selectedRegions.length === 1
      ? selectedRegions[0]!
      : selectedRegions.length === 0 && s.editorSelectedId
      ? sc.regions.find(r => r.id === s.editorSelectedId) || null
      : null;

  const isTriggerSel = s.editorSelectedId === '__trigger__' && selectedRegions.length === 0 && !!sc.triggerBox;
  const isLabelSel = s.editorSelectedId === '__label__' && selectedRegions.length === 0 && !!sc.labelBox;

  const q = s.editorLayerQuery.trim().toLowerCase();
  const visibleLayers = sc.regions.filter(r => {
    if (s.editorLayerKind !== 'all' && r.kind !== s.editorLayerKind) return false;
    if (q && !`${r.id} ${r.output} ${r.layerGroup || ''}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const derivedGroups = Array.from(new Set(visibleLayers.map(r => r.layerGroup || 'General')));
  const groupNames = Array.from(new Set([...derivedGroups, ...extraGroups]));
  const allSceneGroups = Array.from(
    new Set([...sc.regions.map(r => r.layerGroup || 'General'), ...extraGroups]),
  );

  // Sync batchGroup input placeholder default
  useEffect(() => {
    if (allSceneGroups.length > 0 && !batchGroup) {
      setBatchGroup(allSceneGroups[0]!);
    }
  }, [allSceneGroups.length, batchGroup]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      const tag = targetEl?.tagName;
      if (e.key === 'Escape') {
        if (showShortcuts) {
          setShowShortcuts(false);
          return;
        }
        if (drag) {
          setDrag(null);
          return;
        }
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
          targetEl?.blur();
          return;
        }
        if (s.editorTool !== 'select') {
          s.editorTool = 'select';
          emit();
          return;
        }
        setEditorSelection([], null);
        return;
      }

      const isTextTyping = tag === 'INPUT' || tag === 'TEXTAREA';
      const k = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      if (mod && k === 'z' && !isTextTyping) {
        e.preventDefault();
        if (e.shiftKey) redoEditor();
        else undoEditor();
        return;
      }
      if (mod && k === 'y' && !isTextTyping) {
        e.preventDefault();
        redoEditor();
        return;
      }
      if (mod && k === 's' && !isTextTyping) {
        e.preventDefault();
        saveEditorToTmProfile();
        return;
      }

      if (isTextTyping || tag === 'SELECT') return;
      if (mod && k === 'c') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          copyRegionsToClipboard(sc.id, selectedIds);
        }
        return;
      }
      if (mod && k === 'v') {
        e.preventDefault();
        pasteRegionsFromClipboard(sc.id);
        return;
      }
      if (mod && k === 'a') {
        e.preventDefault();
        const ids = visibleLayers.filter(r => r.visible !== false && !r.locked).map(r => r.id);
        setEditorSelection(ids);
        notify(`Selected ${ids.length} visible unlocked layers`);
        return;
      }
      if (mod && k === 'd') {
        if (selectedIds.length > 0) {
          e.preventDefault();
          duplicateRegions(sc.id, selectedIds);
        }
        return;
      }
      if (e.key === '?' || (e.shiftKey && k === '/')) {
        e.preventDefault();
        setShowShortcuts(v => !v);
        return;
      }

      if (mod) return;

      if (k === 'v') {
        s.editorTool = 'select';
        emit();
      } else if (k === 'o' || k === 'i') {
        s.editorTool = 'icon';
        emit();
      } else if (k === 'n') {
        s.editorTool = 'number';
        emit();
      } else if (k === 't') {
        s.editorTool = 'text';
        emit();
      } else if (k === 'f') {
        s.editorShowLabels = !s.editorShowLabels;
        emit();
      } else if (k === 'h' && selectedIds.length > 0) {
        const anyVisible = selectedRegions.some(r => r.visible !== false);
        selectedRegions.forEach(r => (r.visible = !anyVisible));
        emit();
      } else if (k === 'l' && selectedIds.length > 0) {
        const anyUnlocked = selectedRegions.some(r => !r.locked);
        selectedRegions.forEach(r => (r.locked = anyUnlocked));
        emit();
      } else if (e.key === '[' && selectedIds.length > 0) {
        shiftRegionOrder(sc.id, selectedIds, -1);
      } else if (e.key === ']' && selectedIds.length > 0) {
        shiftRegionOrder(sc.id, selectedIds, 1);
      } else if (e.key === '=' || e.key === '+') {
        s.editorZoom = Math.min(2, +(s.editorZoom + 0.15).toFixed(2));
        emit();
      } else if (e.key === '-') {
        s.editorZoom = Math.max(0.6, +(s.editorZoom - 0.15).toFixed(2));
        emit();
      } else if (k === '0') {
        s.editorZoom = 1;
        emit();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
        e.preventDefault();
        deleteRegions(sc.id, selectedIds);
      } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        const dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
        const step = e.shiftKey ? 1.0 : 0.2;
        if (selectedRegions.length > 0) {
          e.preventDefault();
          let moved = false;
          selectedRegions.forEach(r => {
            if (r.locked) return;
            r.x = Math.max(1, Math.min(99, +(r.x + dx * step).toFixed(1)));
            r.y = Math.max(1, Math.min(99, +(r.y + dy * step).toFixed(1)));
            moved = true;
          });
          if (moved) {
            s.editorDirty = true;
            emit();
          }
        } else if (isTriggerSel && sc.triggerBox && !sc.triggerBox.locked) {
          e.preventDefault();
          sc.triggerBox.x = Math.max(1, Math.min(99, +(sc.triggerBox.x + dx * step).toFixed(1)));
          sc.triggerBox.y = Math.max(1, Math.min(99, +(sc.triggerBox.y + dy * step).toFixed(1)));
          s.editorDirty = true;
          emit();
        } else if (isLabelSel && sc.labelBox && !sc.labelBox.locked) {
          e.preventDefault();
          sc.labelBox.x = Math.max(1, Math.min(99, +(sc.labelBox.x + dx * step).toFixed(1)));
          sc.labelBox.y = Math.max(1, Math.min(99, +(sc.labelBox.y + dy * step).toFixed(1)));
          s.editorDirty = true;
          emit();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sc, selectedIds, selectedRegions, isTriggerSel, isLabelSel, visibleLayers, drag, showShortcuts, s]);

  useEffect(() => {
    const v = editorVideoRef.current;
    if (!v || !s.frozenMonitorVideoSrc) return;
    if (Math.abs(v.currentTime - s.frozenMonitorVideoTime) > 0.08) {
      v.currentTime = s.frozenMonitorVideoTime;
    }
  }, [s.frozenMonitorVideoSrc, s.frozenMonitorVideoTime, s.useMonitorFrameInEditor]);

  const toPct = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 50, y: 50 };
    return {
      x: Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)),
    };
  };

  useEffect(() => {
    if (!drag) return;
    const onMove = (e: PointerEvent) => {
      const pt = toPct(e.clientX, e.clientY);
      if (drag.mode === 'move') {
        const startPt = toPct(drag.startX, drag.startY);
        const dx = pt.x - startPt.x;
        const dy = pt.y - startPt.y;
        let changed = false;
        for (const [id, orig] of Object.entries(drag.origins)) {
          const box =
            id === '__trigger__'
              ? sc.triggerBox
              : id === '__label__'
              ? sc.labelBox
              : sc.regions.find(r => r.id === id);
          if (box) {
            box.x = Math.max(1, Math.min(99, +(orig.x + dx).toFixed(1)));
            box.y = Math.max(1, Math.min(99, +(orig.y + dy).toFixed(1)));
            changed = true;
          }
        }
        if (changed) {
          drag.changed = true;
          s.editorDirty = true;
          emit();
        }
      } else if (drag.mode === 'resize') {
        const startPt = toPct(drag.startX, drag.startY);
        const dx = pt.x - startPt.x;
        const dy = pt.y - startPt.y;
        const reg = sc.regions.find(r => r.id === drag.id);
        const box =
          drag.id === '__trigger__' ? sc.triggerBox : drag.id === '__label__' ? sc.labelBox : reg;
        if (!box) return;
        let left = drag.origX - drag.origW / 2;
        let right = drag.origX + drag.origW / 2;
        let top = drag.origY - drag.origH / 2;
        let bottom = drag.origY + drag.origH / 2;
        if (drag.handle.includes('w')) left = Math.min(right - 1.5, left + dx);
        if (drag.handle.includes('e')) right = Math.max(left + 1.5, right + dx);
        if (drag.handle.includes('n')) top = Math.min(bottom - 1.5, top + dy);
        if (drag.handle.includes('s')) bottom = Math.max(top + 1.5, bottom + dy);

        if (reg && reg.shape === 'circle') {
          let nextW = +(right - left).toFixed(1);
          if (drag.handle === 'n' || drag.handle === 's') {
            nextW = circleWidthFromHeight(bottom - top);
            const cx = drag.origX;
            const nextH = circleHeightFromWidth(nextW);
            const cy = drag.handle === 'n' ? bottom - nextH / 2 : top + nextH / 2;
            box.x = +cx.toFixed(1);
            box.y = +cy.toFixed(1);
            box.w = nextW;
            box.h = nextH;
          } else {
            const nextH = circleHeightFromWidth(nextW);
            const cx = drag.handle.includes('w') && !drag.handle.includes('e')
              ? right - nextW / 2
              : drag.handle.includes('e') && !drag.handle.includes('w')
              ? left + nextW / 2
              : (left + right) / 2;
            const cy = drag.handle.includes('n') && !drag.handle.includes('s')
              ? bottom - nextH / 2
              : drag.handle.includes('s') && !drag.handle.includes('n')
              ? top + nextH / 2
              : drag.origY;
            box.x = +cx.toFixed(1);
            box.y = +cy.toFixed(1);
            box.w = nextW;
            box.h = nextH;
          }
        } else {
          box.x = +(((left + right) / 2)).toFixed(1);
          box.y = +(((top + bottom) / 2)).toFixed(1);
          box.w = +(right - left).toFixed(1);
          box.h = +(bottom - top).toFixed(1);
        }
        drag.changed = true;
        s.editorDirty = true;
        emit();
      } else if (drag.mode === 'draw' || drag.mode === 'marquee') {
        if (drag.mode === 'draw' && drag.kind === 'Icon') {
          const wPct = Math.max(1.5, Math.abs(pt.x - drag.startX));
          const hPct = circleHeightFromWidth(wPct);
          const signX = pt.x >= drag.startX ? 1 : -1;
          const signY = pt.y >= drag.startY ? 1 : -1;
          setDrag({
            ...drag,
            curX: drag.startX + signX * wPct,
            curY: drag.startY + signY * hPct,
          });
          return;
        }
        setDrag({ ...drag, curX: pt.x, curY: pt.y });
        if (drag.mode === 'marquee') {
          const mx1 = Math.min(drag.startX, pt.x);
          const mx2 = Math.max(drag.startX, pt.x);
          const my1 = Math.min(drag.startY, pt.y);
          const my2 = Math.max(drag.startY, pt.y);
          if (mx2 - mx1 >= 0.6 || my2 - my1 >= 0.6) {
            const hit = sc.regions
              .filter(r => {
                if (r.visible === false || r.locked) return false;
                const rx1 = r.x - r.w / 2;
                const rx2 = r.x + r.w / 2;
                const ry1 = r.y - r.h / 2;
                const ry2 = r.y + r.h / 2;
                return rx1 <= mx2 && rx2 >= mx1 && ry1 <= my2 && ry2 >= my1;
              })
              .map(r => r.id);
            const next = drag.additive ? Array.from(new Set([...drag.initialIds, ...hit])) : hit;
            s.editorSelectedIds = next;
            s.editorSelectedId = next[next.length - 1] ?? null;
            emit();
          }
        }
      }
    };

    const onUp = () => {
      if ((drag.mode === 'move' || drag.mode === 'resize') && drag.changed) {
        commitEditorSnapshot(drag.snap);
      } else if (drag.mode === 'draw') {
        const w = Math.abs(drag.curX - drag.startX);
        const h = Math.abs(drag.curY - drag.startY);
        const cx = (drag.startX + drag.curX) / 2;
        const cy = (drag.startY + drag.curY) / 2;
        if (w >= 1.5 && h >= 1.5) {
          addRegionAt(sc.id, drag.kind, cx, cy, +w.toFixed(1), +h.toFixed(1));
        } else {
          addRegionAt(sc.id, drag.kind, drag.startX, drag.startY);
        }
        s.editorTool = 'select';
        emit();
      } else if (drag.mode === 'marquee') {
        const dx = Math.abs(drag.curX - drag.startX);
        const dy = Math.abs(drag.curY - drag.startY);
        if (dx < 0.6 && dy < 0.6 && !drag.additive) {
          setEditorSelection([], null);
        }
      }
      setDrag(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [drag, sc, s]);

  const startRegionPointerDown = (e: ReactPointerEvent, r: RegionDef) => {
    e.stopPropagation();
    if (s.editorTool !== 'select') return;

    const mod = e.shiftKey || e.ctrlKey || e.metaKey;
    let nextIds = selectedIds;

    if (mod) {
      if (selectedIds.includes(r.id)) {
        nextIds = selectedIds.filter(id => id !== r.id);
      } else {
        nextIds = [...selectedIds, r.id];
      }
      setEditorSelection(nextIds);
      return;
    }

    if (!selectedIds.includes(r.id)) {
      nextIds = [r.id];
      setEditorSelection(nextIds, r.id);
    } else {
      s.editorSelectedId = r.id;
      emit();
    }

    if (r.locked) return;
    const origins: BoxOrigins = {};
    for (const id of nextIds) {
      const box = sc.regions.find(x => x.id === id);
      if (box && !box.locked) origins[id] = { x: box.x, y: box.y };
    }
    if (Object.keys(origins).length > 0) {
      setDrag({
        mode: 'move',
        startX: e.clientX,
        startY: e.clientY,
        origins,
        snap: captureEditorSnapshot('Move'),
      });
    }
  };

  const startSpecialPointerDown = (
    e: ReactPointerEvent,
    id: '__trigger__' | '__label__',
    origX: number,
    origY: number,
    locked?: boolean,
  ) => {
    e.stopPropagation();
    if (s.editorTool !== 'select') return;
    setEditorSelection([], id);
    if (locked) return;
    setDrag({
      mode: 'move',
      startX: e.clientX,
      startY: e.clientY,
      origins: { [id]: { x: origX, y: origY } },
      snap: captureEditorSnapshot('Move System Box'),
    });
  };

  const startResize = (
    e: ReactPointerEvent,
    id: string,
    handle: string,
    origX: number,
    origY: number,
    origW: number,
    origH: number,
    locked?: boolean,
  ) => {
    e.stopPropagation();
    if (locked) return;
    setDrag({
      mode: 'resize',
      id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      origX,
      origY,
      origW,
      origH,
      snap: captureEditorSnapshot('Resize'),
    });
  };

  const handleStagePointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    const pt = toPct(e.clientX, e.clientY);
    if (s.editorTool !== 'select') {
      e.stopPropagation();
      const kind = s.editorTool === 'icon' ? 'Icon' : s.editorTool === 'number' ? 'Number' : 'Text';
      setDrag({ mode: 'draw', kind, startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y });
    } else {
      e.stopPropagation();
      setDrag({
        mode: 'marquee',
        startX: pt.x,
        startY: pt.y,
        curX: pt.x,
        curY: pt.y,
        additive: e.shiftKey || e.ctrlKey || e.metaKey,
        initialIds: [...selectedIds],
      });
    }
  };

  const handleLayerRowClick = (e: React.MouseEvent, r: RegionDef) => {
    e.stopPropagation();
    if (e.shiftKey && visibleLayers.length > 0) {
      const anchor = s.editorSelectedId || visibleLayers[0]!.id;
      const idxA = visibleLayers.findIndex(x => x.id === anchor);
      const idxB = visibleLayers.findIndex(x => x.id === r.id);
      if (idxA >= 0 && idxB >= 0) {
        const [lo, hi] = idxA <= idxB ? [idxA, idxB] : [idxB, idxA];
        const range = visibleLayers.slice(lo, hi + 1).map(x => x.id);
        setEditorSelection(Array.from(new Set([...selectedIds, ...range])), r.id);
        return;
      }
    }
    if (e.ctrlKey || e.metaKey) {
      const exists = selectedIds.includes(r.id);
      const next = exists ? selectedIds.filter(id => id !== r.id) : [...selectedIds, r.id];
      setEditorSelection(next);
      return;
    }
    setEditorSelection([r.id], r.id);
  };

  // HTML5 Drag & Drop handlers inside LAYERS panel
  const onLayerDragStart = (e: ReactDragEvent, r: RegionDef) => {
    const idsToDrag = selectedIds.includes(r.id) ? selectedIds : [r.id];
    if (!selectedIds.includes(r.id)) {
      setEditorSelection([r.id], r.id);
    }
    setDraggingIds(idsToDrag);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', idsToDrag.join(','));
  };

  const onRowDragOver = (e: ReactDragEvent, target: RegionDef) => {
    if (draggingIds.length === 0 || draggingIds.includes(target.id)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const pos = e.clientY - rect.top > rect.height / 2 ? 'after' : 'before';
    setDropTarget({
      kind: 'row',
      id: target.id,
      group: target.layerGroup || 'General',
      pos,
    });
  };

  const onGroupDragOver = (e: ReactDragEvent, group: string) => {
    if (draggingIds.length === 0) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropTarget({ kind: 'group', group });
  };

  const onLayerDrop = (e: ReactDragEvent) => {
    e.preventDefault();
    if (!dropTarget || draggingIds.length === 0) {
      setDraggingIds([]);
      setDropTarget(null);
      return;
    }
    if (dropTarget.kind === 'group') {
      moveRegionsToLayer(sc.id, draggingIds, dropTarget.group);
    } else {
      moveRegionsToLayer(sc.id, draggingIds, dropTarget.group, dropTarget.id, dropTarget.pos);
    }
    setDraggingIds([]);
    setDropTarget(null);
  };

  const toggleAllVisibility = (vis: boolean) => {
    sc.regions.forEach(r => (r.visible = vis));
    emit();
  };

  const alignSelected = (mode: 'left' | 'cx' | 'top' | 'cy') => {
    const unlocked = selectedRegions.filter(r => !r.locked);
    if (unlocked.length < 2) return;
    if (mode === 'left') {
      const targetLeft = Math.min(...unlocked.map(r => r.x - r.w / 2));
      unlocked.forEach(r => (r.x = +(targetLeft + r.w / 2).toFixed(1)));
    } else if (mode === 'cx') {
      const avgX = unlocked.reduce((a, r) => a + r.x, 0) / unlocked.length;
      unlocked.forEach(r => (r.x = +avgX.toFixed(1)));
    } else if (mode === 'top') {
      const targetTop = Math.min(...unlocked.map(r => r.y - r.h / 2));
      unlocked.forEach(r => (r.y = +(targetTop + r.h / 2).toFixed(1)));
    } else if (mode === 'cy') {
      const avgY = unlocked.reduce((a, r) => a + r.y, 0) / unlocked.length;
      unlocked.forEach(r => (r.y = +avgY.toFixed(1)));
    }
    s.editorDirty = true;
    emit();
  };

  const selectedResolved = selectedRegion ? evaluateRegion(selectedRegion, sc.id) : null;

  return (
    <div className="studio-shell">
      {/* Top Studio Options Bar */}
      <div className="studio-bar">
        <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
          <select
            className="field"
            value={sc.id}
            style={{ minWidth: 210 }}
            onChange={e => {
              const target = s.scenes.find(x => x.id === e.target.value);
              if (target) {
                s.editorSceneId = target.id;
                const first = target.regions[0]?.id || null;
                setEditorSelection(first ? [first] : [], first);
              }
            }}
          >
            <optgroup label="Default Scenes">
              {defaultScenes.map(x => (
                <option key={x.id} value={x.id}>
                  [Default] {x.name} ({x.regions.length})
                </option>
              ))}
            </optgroup>
            <optgroup label="Added / Custom Scenes">
              {customScenes.map(x => (
                <option key={x.id} value={x.id}>
                  [Custom] {x.name} ({x.regions.length})
                </option>
              ))}
            </optgroup>
          </select>

          <button className="btn sm" onClick={() => setNewSceneOpen(v => !v)}>
            + New Scene
          </button>
          <button
            className="btn sm ghost"
            title="Duplicate current scene as a new custom scene"
            onClick={() => duplicateScene(sc.id)}
          >
            Duplicate
          </button>
        </div>

        <span className="st-sep" />

        {/* Drawing & Marquee Select Tools */}
        <div className="seg" role="toolbar" aria-label="Tools">
          <button
            aria-pressed={s.editorTool === 'select'}
            title="Select / Marquee / Move / Resize (V)"
            onClick={() => {
              s.editorTool = 'select';
              emit();
            }}
          >
            Select
          </button>
          <button
            aria-pressed={s.editorTool === 'icon'}
            title="Draw Icon Region (O)"
            onClick={() => {
              s.editorTool = 'icon';
              emit();
            }}
          >
            + Icon
          </button>
          <button
            aria-pressed={s.editorTool === 'number'}
            title="Draw Number Region (N)"
            onClick={() => {
              s.editorTool = 'number';
              emit();
            }}
          >
            + Number
          </button>
          <button
            aria-pressed={s.editorTool === 'text'}
            title="Draw Text / OCR Region (T)"
            onClick={() => {
              s.editorTool = 'text';
              emit();
            }}
          >
            + Text
          </button>
        </div>

        <label className="switch" title="Toggle labels on canvas (F)">
          <input
            type="checkbox"
            checked={s.editorShowLabels}
            onChange={e => {
              s.editorShowLabels = e.target.checked;
              emit();
            }}
          />
          <span>Labels</span>
        </label>

        <button className="btn sm ghost" onClick={() => fileRef.current?.click()}>
          Upload Frame…
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={e => {
            const f = e.target.files?.[0];
            if (!f) return;
            sc.frameSrc = URL.createObjectURL(f);
            sc.frameLabel = f.name;
            addLog('info', `Loaded custom frame "${f.name}" into "${sc.name}"`);
            notify(`Loaded frame "${f.name}"`);
            emit();
          }}
        />

        <div className="sp" />

        <div className="seg" aria-label="History">
          <button
            disabled={s.editorUndoStack.length === 0}
            title="Undo (Ctrl+Z)"
            onClick={undoEditor}
          >
            ↶ Undo
          </button>
          <button
            disabled={s.editorRedoStack.length === 0}
            title="Redo (Ctrl+Y / Ctrl+Shift+Z)"
            onClick={redoEditor}
          >
            ↷ Redo
          </button>
        </div>

        <button
          className={`btn sm ${showShortcuts ? 'pri' : 'ghost'}`}
          title="Keyboard shortcuts (?)"
          onClick={() => setShowShortcuts(v => !v)}
        >
          ⌨ Shortcuts
        </button>

        <div className="seg">
          <button
            title="Zoom Out (-)"
            onClick={() => {
              s.editorZoom = Math.max(0.6, +(s.editorZoom - 0.15).toFixed(2));
              emit();
            }}
          >
            −
          </button>
          <button
            title="Reset Zoom 100% (0)"
            onClick={() => {
              s.editorZoom = 1;
              emit();
            }}
          >
            {Math.round(s.editorZoom * 100)}%
          </button>
          <button
            title="Zoom In (+)"
            onClick={() => {
              s.editorZoom = Math.min(2, +(s.editorZoom + 0.15).toFixed(2));
              emit();
            }}
          >
            +
          </button>
        </div>

        <button
          className={`btn sm ${s.editorDirty ? 'pri dirty-dot' : 'ghost'}`}
          title="Save to Tournament Manager (Ctrl+S)"
          onClick={saveEditorToTmProfile}
        >
          {s.editorDirty ? 'Save to TM' : 'Saved ✓'}
        </button>

        <button
          className={`btn sm ${s.frozenDuringEdit || s.editorDirty ? 'ok-btn' : 'pri'}`}
          title="Finish editing and start live detection using this updated scene"
          onClick={() => finishEditAndResumeDetect('monitor')}
        >
          {s.frozenDuringEdit ? '▶ Finish & Detect' : '▶ Start Detect'}
        </button>
      </div>

      {/* Auto-Freeze / Captured Monitor Frame Banner */}
      {(s.frozenDuringEdit || s.frozenMonitorFrameSrc || s.frozenMonitorVideoSrc) && (
        <div className="freeze-bar">
          <span>
            {s.frozenDuringEdit ? (
              <>
                ❄ <b>Monitor auto-paused &amp; snapshot frozen</b> ({s.frozenAt}) — editing{' '}
                <b>{s.frozenMonitorFrameLabel || sc.name}</b>; previous Detected &amp;{' '}
                <code>snapshot.json</code> preserved.
              </>
            ) : (
              <>
                📹 <b>Monitor Capture</b>: showing{' '}
                <b>{s.frozenMonitorFrameLabel || sc.name}</b>
                {s.frozenMonitorVideoSrc ? ` @ ${Math.floor(s.frozenMonitorVideoTime)}s` : ''} on canvas
              </>
            )}
          </span>
          <div className="row" style={{ gap: 8 }}>
            <label className="switch" title="Show the exact frozen frame/video captured from Monitor on the center canvas">
              <input
                type="checkbox"
                checked={s.useMonitorFrameInEditor}
                onChange={e => {
                  s.useMonitorFrameInEditor = e.target.checked;
                  emit();
                }}
              />
              <span>Use Monitor Frame</span>
            </label>
            {s.frozenDuringEdit && (
              <>
                <button className="btn sm ok-btn" onClick={() => finishEditAndResumeDetect('monitor')}>
                  ▶ Finish &amp; Resume on Monitor
                </button>
                <button className="btn sm ghost" onClick={() => finishEditAndResumeDetect()}>
                  ▶ Resume &amp; Stay
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Inline New Scene Bar */}
      {newSceneOpen && (
        <div className="new-scene-bar">
          <b>New Custom Scene</b>
          <input
            className="field sm"
            placeholder="Scene name (e.g. Objective HUD)"
            value={nsName}
            onChange={e => setNsName(e.target.value)}
            style={{ width: 240 }}
          />
          <input
            className="field sm"
            placeholder="phase (e.g. custom)"
            value={nsPhase}
            onChange={e => setNsPhase(e.target.value)}
            style={{ width: 120 }}
          />
          <select
            className="field sm"
            value={nsTrig}
            onChange={e => setNsTrig(e.target.value as SceneDef['triggerType'])}
          >
            <option value="Image">Trigger: Image</option>
            <option value="Text">Trigger: Text (OCR)</option>
            <option value="Regions">Trigger: Regions</option>
            <option value="Never">Trigger: Manual</option>
          </select>
          <button
            className="btn sm pri"
            onClick={() => {
              addCustomScene(nsName, nsPhase, nsTrig);
              setNsName('');
              setNewSceneOpen(false);
            }}
          >
            Create
          </button>
          <button className="btn sm ghost" onClick={() => setNewSceneOpen(false)}>
            Cancel
          </button>
        </div>
      )}

      {/* 3-Pane Workspace: Layers (Left) · Canvas (Center) · Inspector (Right) */}
      <div className="studio-main">
        {/* LEFT PANE: Layers & Regions (Drag & Drop between Layer Groups, no bottom add/dup/del buttons) */}
        <aside className="studio-pane left">
          <div className="pane-hd">
            <b>LAYERS</b>
            <span>
              {selectedIds.length > 1 ? `${selectedIds.length} sel / ` : ''}
              {sc.regions.length}
            </span>
            <button
              className="ib"
              title="New layer group (drag boxes into it)"
              onClick={() => setNewGroupOpen(v => !v)}
            >
              +📁
            </button>
            <button className="ib" title="Show all layers" onClick={() => toggleAllVisibility(true)}>
              👁
            </button>
            <button className="ib" title="Hide all layers" onClick={() => toggleAllVisibility(false)}>
              ◌
            </button>
          </div>

          {newGroupOpen && (
            <div className="new-group-row">
              <input
                className="field sm"
                placeholder="New group name..."
                value={newGroupName}
                onChange={e => setNewGroupName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && newGroupName.trim()) {
                    const g = newGroupName.trim();
                    setExtraGroups(prev => (prev.includes(g) ? prev : [...prev, g]));
                    setNewGroupName('');
                    setNewGroupOpen(false);
                  }
                }}
              />
              <button
                className="btn sm pri"
                onClick={() => {
                  if (!newGroupName.trim()) return;
                  const g = newGroupName.trim();
                  setExtraGroups(prev => (prev.includes(g) ? prev : [...prev, g]));
                  setNewGroupName('');
                  setNewGroupOpen(false);
                }}
              >
                Add
              </button>
            </div>
          )}

          <div className="layer-filter-box">
            <input
              className="field sm"
              placeholder="Search layer or output..."
              value={s.editorLayerQuery}
              onChange={e => {
                s.editorLayerQuery = e.target.value;
                emit();
              }}
              style={{ width: '100%' }}
            />
            <div className="kind-pills">
              {(['all', 'Icon', 'Number', 'Text'] as const).map(k => (
                <button
                  key={k}
                  className={s.editorLayerKind === k ? 'on' : ''}
                  onClick={() => {
                    s.editorLayerKind = k;
                    emit();
                  }}
                >
                  {k === 'all' ? 'All' : k}
                </button>
              ))}
            </div>
          </div>

          <div
            className="layer-tree"
            onDragOver={e => {
              if (draggingIds.length === 0) return;
              const el = e.currentTarget;
              const r = el.getBoundingClientRect();
              if (e.clientY - r.top < 36) el.scrollTop -= 16;
              else if (r.bottom - e.clientY < 36) el.scrollTop += 16;
            }}
          >
            {(sc.triggerBox || sc.labelBox) && (
              <div className="lt-group">
                <div className="lt-ghdr">System Boxes</div>
                {sc.triggerBox && (
                  <div
                    className={`lt-row ${isTriggerSel ? 'on' : ''} ${sc.triggerBox.visible === false ? 'off' : ''}`}
                    onClick={() => setEditorSelection([], '__trigger__')}
                  >
                    <button
                      className="lt-ico"
                      onClick={e => {
                        e.stopPropagation();
                        sc.triggerBox!.visible = sc.triggerBox!.visible === false;
                        emit();
                      }}
                    >
                      {sc.triggerBox.visible === false ? '◌' : '👁'}
                    </button>
                    <span className="lt-kind trig">TRG</span>
                    <span className="lt-nm">Trigger Box ({sc.triggerType})</span>
                    <button
                      className={`lt-ico ${sc.triggerBox.locked ? 'locked' : ''}`}
                      onClick={e => {
                        e.stopPropagation();
                        sc.triggerBox!.locked = !sc.triggerBox!.locked;
                        emit();
                      }}
                    >
                      {sc.triggerBox.locked ? '🔒' : '🔓'}
                    </button>
                  </div>
                )}
                {sc.labelBox && (
                  <div
                    className={`lt-row ${isLabelSel ? 'on' : ''} ${sc.labelBox.visible === false ? 'off' : ''}`}
                    onClick={() => setEditorSelection([], '__label__')}
                  >
                    <button
                      className="lt-ico"
                      onClick={e => {
                        e.stopPropagation();
                        sc.labelBox!.visible = sc.labelBox!.visible === false;
                        emit();
                      }}
                    >
                      {sc.labelBox.visible === false ? '◌' : '👁'}
                    </button>
                    <span className="lt-kind lbl">LBL</span>
                    <span className="lt-nm">Label Box ({sc.labelBox.bind})</span>
                    <button
                      className={`lt-ico ${sc.labelBox.locked ? 'locked' : ''}`}
                      onClick={e => {
                        e.stopPropagation();
                        sc.labelBox!.locked = !sc.labelBox!.locked;
                        emit();
                      }}
                    >
                      {sc.labelBox.locked ? '🔒' : '🔓'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {groupNames.map(gname => {
              const rows = visibleLayers.filter(r => (r.layerGroup || 'General') === gname);
              const groupHover = dropTarget?.kind === 'group' && dropTarget.group === gname;
              const isCollapsed = !!collapsedGroups[gname];
              return (
                <div key={gname} className="lt-group">
                  <div
                    className={`lt-ghdr droppable ${groupHover ? 'drop-over' : ''}`}
                    style={{ cursor: 'pointer' }}
                    title="Click to collapse/expand · Drop dragged layer(s) here to move into group"
                    onClick={() =>
                      setCollapsedGroups(prev => ({ ...prev, [gname]: !prev[gname] }))
                    }
                    onDragOver={e => onGroupDragOver(e, gname)}
                    onDrop={onLayerDrop}
                  >
                    <span>
                      {isCollapsed ? '▸ ' : '▾ '}
                      {gname}
                    </span>
                    <small>{rows.length === 0 ? 'Drop here' : rows.length}</small>
                  </div>
                  {!isCollapsed &&
                    rows.map(r => {
                    const res = evaluateRegion(r, sc.id);
                    const on = selectedIds.includes(r.id);
                    const vis = r.visible !== false;
                    const isRowDropBefore =
                      dropTarget?.kind === 'row' && dropTarget.id === r.id && dropTarget.pos === 'before';
                    const isRowDropAfter =
                      dropTarget?.kind === 'row' && dropTarget.id === r.id && dropTarget.pos === 'after';
                    return (
                      <div
                        key={r.id}
                        draggable
                        onDragStart={e => onLayerDragStart(e, r)}
                        onDragOver={e => onRowDragOver(e, r)}
                        onDrop={onLayerDrop}
                        onDragEnd={() => {
                          setDraggingIds([]);
                          setDropTarget(null);
                        }}
                        className={`lt-row ${on ? 'on' : ''} ${!vis ? 'off' : ''} ${
                          draggingIds.includes(r.id) ? 'dragging' : ''
                        } ${isRowDropBefore ? 'drop-before' : ''} ${isRowDropAfter ? 'drop-after' : ''}`}
                        onClick={e => handleLayerRowClick(e, r)}
                      >
                        <span className="lt-grip" title="Drag to move to another group or reorder">
                          ⋮⋮
                        </span>
                        <button
                          className="lt-ico"
                          title={vis ? 'Hide on canvas (H)' : 'Show on canvas (H)'}
                          onClick={e => {
                            e.stopPropagation();
                            r.visible = !vis;
                            emit();
                          }}
                        >
                          {vis ? '👁' : '◌'}
                        </button>
                        <span className={`lt-kind ${r.kind.toLowerCase()}`}>
                          {r.kind === 'Icon' ? '◉' : r.kind === 'Number' ? '#' : 'T'}
                        </span>
                        <span className="lt-nm" title={`${r.id} → ${r.output}`}>
                          {r.id}
                        </span>
                        <span className={`lt-dot ${res.status}`} title={`${res.reads} (${res.score.toFixed(2)})`} />
                        <button
                          className={`lt-ico ${r.locked ? 'locked' : ''}`}
                          title={r.locked ? 'Unlock (L)' : 'Lock (L)'}
                          onClick={e => {
                            e.stopPropagation();
                            r.locked = !r.locked;
                            emit();
                          }}
                        >
                          {r.locked ? '🔒' : '🔓'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER PANE: Interactive Canvas */}
        <section className={`studio-canvas-wrap ${s.editorTool !== 'select' ? 'draw-cursor' : ''}`}>
          <div className="canvas-viewport" onPointerDown={handleStagePointerDown}>
            <div
              ref={stageRef}
              className="editor-stage"
              style={{ transform: `scale(${s.editorZoom})` }}
              onPointerDown={handleStagePointerDown}
            >
              {s.useMonitorFrameInEditor &&
              s.frozenMonitorVideoSrc &&
              (!s.frozenMonitorFrameSrc || !s.frozenMonitorFrameSrc.startsWith('data:')) ? (
                <video
                  ref={editorVideoRef}
                  src={s.frozenMonitorVideoSrc}
                  muted
                  playsInline
                  onLoadedMetadata={e => {
                    e.currentTarget.currentTime = s.frozenMonitorVideoTime;
                  }}
                />
              ) : (
                <img
                  src={
                    s.useMonitorFrameInEditor && s.frozenMonitorFrameSrc
                      ? s.frozenMonitorFrameSrc
                      : sc.frameSrc
                  }
                  alt={sc.name}
                  draggable={false}
                />
              )}

              {sc.triggerBox && sc.triggerBox.visible !== false && (
                <div
                  className={`ed-box trig ${isTriggerSel ? 'sel' : ''}`}
                  style={{
                    left: `${sc.triggerBox.x - sc.triggerBox.w / 2}%`,
                    top: `${sc.triggerBox.y - sc.triggerBox.h / 2}%`,
                    width: `${sc.triggerBox.w}%`,
                    height: `${sc.triggerBox.h}%`,
                  }}
                  onClick={e => e.stopPropagation()}
                  onPointerDown={e =>
                    startSpecialPointerDown(e, '__trigger__', sc.triggerBox!.x, sc.triggerBox!.y, sc.triggerBox!.locked)
                  }
                >
                  <span className="ed-tag trig">TRIGGER ({sc.triggerType})</span>
                  {isTriggerSel &&
                    !sc.triggerBox.locked &&
                    HANDLES.map(h => (
                      <span
                        key={h}
                        className={`hdl ${h}`}
                        onClick={e => e.stopPropagation()}
                        onPointerDown={e =>
                          startResize(
                            e,
                            '__trigger__',
                            h,
                            sc.triggerBox!.x,
                            sc.triggerBox!.y,
                            sc.triggerBox!.w,
                            sc.triggerBox!.h,
                            sc.triggerBox!.locked,
                          )
                        }
                      />
                    ))}
                </div>
              )}

              {sc.labelBox && sc.labelBox.visible !== false && (
                <div
                  className={`ed-box lbl ${isLabelSel ? 'sel' : ''}`}
                  style={{
                    left: `${sc.labelBox.x - sc.labelBox.w / 2}%`,
                    top: `${sc.labelBox.y - sc.labelBox.h / 2}%`,
                    width: `${sc.labelBox.w}%`,
                    height: `${sc.labelBox.h}%`,
                  }}
                  onClick={e => e.stopPropagation()}
                  onPointerDown={e =>
                    startSpecialPointerDown(e, '__label__', sc.labelBox!.x, sc.labelBox!.y, sc.labelBox!.locked)
                  }
                >
                  <span className="ed-tag lbl">LABEL → {sc.labelBox.bind}</span>
                  {isLabelSel &&
                    !sc.labelBox.locked &&
                    HANDLES.map(h => (
                      <span
                        key={h}
                        className={`hdl ${h}`}
                        onClick={e => e.stopPropagation()}
                        onPointerDown={e =>
                          startResize(
                            e,
                            '__label__',
                            h,
                            sc.labelBox!.x,
                            sc.labelBox!.y,
                            sc.labelBox!.w,
                            sc.labelBox!.h,
                            sc.labelBox!.locked,
                          )
                        }
                      />
                    ))}
                </div>
              )}

              {sc.regions.map(r => {
                if (r.visible === false) return null;
                const res = evaluateRegion(r, sc.id);
                const sel = selectedIds.includes(r.id);
                const showHandles = sel && selectedIds.length === 1 && !r.locked;
                return (
                  <div
                    key={r.id}
                    className={`ed-box ${r.shape} st-${res.status} ${sel ? 'sel' : ''} ${r.locked ? 'locked' : ''}`}
                    style={{
                      left: `${r.x - r.w / 2}%`,
                      top: `${r.y - r.h / 2}%`,
                      width: `${r.w}%`,
                      height: `${r.h}%`,
                    }}
                    title={`${r.id} (${r.kind}) → ${res.reads}`}
                    onClick={e => e.stopPropagation()}
                    onPointerDown={e => startRegionPointerDown(e, r)}
                  >
                    {(s.editorShowLabels || sel) && (
                      <span className={`ed-tag st-${res.status}`}>
                        {sel ? `${r.id}: ${res.reads}` : res.reads}
                      </span>
                    )}
                    {showHandles &&
                      HANDLES.map(h => (
                        <span
                          key={h}
                          className={`hdl ${h}`}
                          onClick={e => e.stopPropagation()}
                          onPointerDown={e => startResize(e, r.id, h, r.x, r.y, r.w, r.h, r.locked)}
                        />
                      ))}
                  </div>
                );
              })}

              {drag?.mode === 'draw' && (
                <div
                  className={`draw-rubber ${drag.kind === 'Icon' ? 'circle' : ''}`}
                  style={{
                    left: `${Math.min(drag.startX, drag.curX)}%`,
                    top: `${Math.min(drag.startY, drag.curY)}%`,
                    width: `${Math.abs(drag.curX - drag.startX)}%`,
                    height: `${Math.abs(drag.curY - drag.startY)}%`,
                  }}
                />
              )}

              {drag?.mode === 'marquee' &&
                (Math.abs(drag.curX - drag.startX) >= 0.6 || Math.abs(drag.curY - drag.startY) >= 0.6) && (
                  <div
                    className="marquee-rubber"
                    style={{
                      left: `${Math.min(drag.startX, drag.curX)}%`,
                      top: `${Math.min(drag.startY, drag.curY)}%`,
                      width: `${Math.abs(drag.curX - drag.startX)}%`,
                      height: `${Math.abs(drag.curY - drag.startY)}%`,
                    }}
                  />
                )}
            </div>

            {showShortcuts && (
              <div className="kbd-modal" onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>
                <div className="kbd-hd">
                  <b>Keyboard Shortcuts</b>
                  <button className="ib" onClick={() => setShowShortcuts(false)}>
                    ✕
                  </button>
                </div>
                <div className="kbd-list">
                  {SHORTCUTS.map(([keys, desc]) => (
                    <div key={keys} className="kbd-row">
                      <kbd>{keys}</kbd>
                      <span>{desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="canvas-status">
            <span>
              <b>{sc.name}</b> ({sc.category === 'default' ? 'Default' : 'Custom'})
              {selectedIds.length > 1 && ` · ${selectedIds.length} layers selected`}
            </span>
            <span>Marquee drag selects multiple · Ctrl+Z Undo · Ctrl+Y Redo · Ctrl+C/V Copy/Paste · ? Shortcuts</span>
          </div>
        </section>

        {/* RIGHT PANE: Properties Inspector */}
        <aside className="studio-pane right">
          <div className="pane-hd">
            <b>
              {selectedRegions.length > 1
                ? `${selectedRegions.length} LAYERS SELECTED`
                : selectedRegion
                ? `REGION · ${selectedRegion.id}`
                : isTriggerSel
                ? 'TRIGGER BOX'
                : isLabelSel
                ? 'LABEL BOX'
                : 'SCENE PROPERTIES'}
            </b>
          </div>

          <div className="insp-scroll">
            {selectedRegions.length > 1 ? (
              <div className="insp-body" style={{ paddingTop: 12 }}>
                <p className="insp-sub" style={{ margin: 0 }}>
                  Multi-selection active. Drag any selected box to move together, nudge with <b>Arrow keys</b>, or edit batch properties:
                </p>

                <div className="multi-chips">
                  {selectedRegions.map(r => (
                    <span key={r.id} className="multi-chip">
                      {r.id}
                    </span>
                  ))}
                </div>

                <label className="lbl">
                  Move Selected to Layer Group
                  <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                    <select
                      className="field sm"
                      value={batchCustomGroupOpen ? '__new__' : batchGroup}
                      style={{ flex: 1 }}
                      onChange={e => {
                        if (e.target.value === '__new__') {
                          setBatchCustomGroupOpen(true);
                        } else {
                          setBatchCustomGroupOpen(false);
                          setBatchGroup(e.target.value);
                        }
                      }}
                    >
                      {allSceneGroups.map(g => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                      <option value="__new__">+ New layer group…</option>
                    </select>
                    {!batchCustomGroupOpen && (
                      <button
                        className="btn sm pri"
                        onClick={() => {
                          if (batchGroup.trim()) moveRegionsToLayer(sc.id, selectedIds, batchGroup.trim());
                        }}
                      >
                        Move
                      </button>
                    )}
                  </div>
                  {batchCustomGroupOpen && (
                    <div className="row" style={{ gap: 6, flexWrap: 'nowrap', marginTop: 6 }}>
                      <input
                        className="field sm"
                        placeholder="New group name..."
                        value={batchCustomGroup}
                        onChange={e => setBatchCustomGroup(e.target.value)}
                        style={{ flex: 1 }}
                      />
                      <button
                        className="btn sm pri"
                        onClick={() => {
                          const g = batchCustomGroup.trim();
                          if (!g) return;
                          setExtraGroups(prev => (prev.includes(g) ? prev : [...prev, g]));
                          moveRegionsToLayer(sc.id, selectedIds, g);
                          setBatchGroup(g);
                          setBatchCustomGroup('');
                          setBatchCustomGroupOpen(false);
                        }}
                      >
                        Move
                      </button>
                    </div>
                  )}
                </label>

                <div className="lbl">
                  Align Selected Boxes
                  <div className="f2" style={{ marginTop: 4 }}>
                    <button className="btn sm ghost" onClick={() => alignSelected('left')}>
                      ◧ Align Left
                    </button>
                    <button className="btn sm ghost" onClick={() => alignSelected('cx')}>
                      ◫ Center X
                    </button>
                    <button className="btn sm ghost" onClick={() => alignSelected('top')}>
                      ⬒ Align Top
                    </button>
                    <button className="btn sm ghost" onClick={() => alignSelected('cy')}>
                      ▬ Middle Y
                    </button>
                  </div>
                </div>

                <div className="f2">
                  <button
                    className="btn sm ghost"
                    onClick={() => {
                      const vis = !selectedRegions.some(r => r.visible !== false);
                      selectedRegions.forEach(r => (r.visible = vis));
                      emit();
                    }}
                  >
                    👁 Toggle Show/Hide
                  </button>
                  <button
                    className="btn sm ghost"
                    onClick={() => {
                      const lock = selectedRegions.some(r => !r.locked);
                      selectedRegions.forEach(r => (r.locked = lock));
                      emit();
                    }}
                  >
                    🔒 Toggle Lock
                  </button>
                </div>

                <div className="f2" style={{ paddingTop: 6, borderTop: '1px solid var(--line)' }}>
                  <button className="btn sm" onClick={() => duplicateRegions(sc.id, selectedIds)}>
                    Duplicate All ({selectedRegions.length})
                  </button>
                  <button className="btn sm dng" onClick={() => deleteRegions(sc.id, selectedIds)}>
                    Delete All ({selectedRegions.length})
                  </button>
                </div>
              </div>
            ) : selectedRegion && selectedResolved ? (
              <>
                <div className={`insp-live ${selectedResolved.status}`}>
                  <div>
                    <small>LIVE READ</small>
                    <b>
                      {selectedResolved.reads} ({selectedResolved.score.toFixed(2)})
                    </b>
                  </div>
                  {selectedRegion.kind === 'Icon' && (
                    <button
                      className={`btn sm ${selectedResolved.status === 'unknown' ? 'pri' : 'ghost'}`}
                      title="Inspect region crop and confirm hero/item label for Tournament Manager"
                      onClick={() => openTeachModal(sc.id, selectedRegion.id)}
                    >
                      Teach to TM…
                    </button>
                  )}
                </div>
                <p className="insp-sub">{selectedResolved.details}</p>

                <details className="insp-sec" open>
                  <summary>Identity &amp; Output</summary>
                  <div className="insp-body">
                    <label className="lbl">
                      Region ID
                      <input
                        className="field sm"
                        value={selectedRegion.id}
                        onChange={e => {
                          const v = e.target.value;
                          selectedRegion.id = v;
                          setEditorSelection([v], v);
                          s.editorDirty = true;
                          emit();
                        }}
                      />
                    </label>
                    <label className="lbl">
                      Output Bind
                      <input
                        className="field sm"
                        value={selectedRegion.output}
                        onChange={e => {
                          selectedRegion.output = e.target.value;
                          s.editorDirty = true;
                          emit();
                        }}
                      />
                    </label>
                    <div className="f2">
                      <label className="lbl">
                        Layer Group
                        <select
                          className="field sm"
                          value={singleCustomGroupOpen ? '__new__' : (selectedRegion.layerGroup || 'General')}
                          onChange={e => {
                            if (e.target.value === '__new__') {
                              setSingleCustomGroupOpen(true);
                              return;
                            }
                            pushUndo('Change Layer Group');
                            setSingleCustomGroupOpen(false);
                            selectedRegion.layerGroup = e.target.value;
                            s.editorDirty = true;
                            emit();
                          }}
                        >
                          {allSceneGroups.map(g => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                          <option value="__new__">+ New group…</option>
                        </select>
                      </label>
                      <label className="lbl">
                        Shape
                        <select
                          className="field sm"
                          value={selectedRegion.shape}
                          onChange={e => {
                            pushUndo('Change Shape');
                            const nextShape = e.target.value as 'circle' | 'rect';
                            selectedRegion.shape = nextShape;
                            if (nextShape === 'circle') {
                              selectedRegion.h = circleHeightFromWidth(selectedRegion.w);
                            }
                            s.editorDirty = true;
                            emit();
                          }}
                        >
                          <option value="circle">Circle (1:1 Locked)</option>
                          <option value="rect">Rectangle</option>
                        </select>
                      </label>
                    </div>
                    {singleCustomGroupOpen && (
                      <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                        <input
                          className="field sm"
                          placeholder="New layer group name..."
                          value={singleCustomGroup}
                          onChange={e => setSingleCustomGroup(e.target.value)}
                          style={{ flex: 1 }}
                        />
                        <button
                          className="btn sm pri"
                          onClick={() => {
                            const g = singleCustomGroup.trim();
                            if (!g) return;
                            pushUndo('New Layer Group');
                            setExtraGroups(prev => (prev.includes(g) ? prev : [...prev, g]));
                            selectedRegion.layerGroup = g;
                            s.editorDirty = true;
                            setSingleCustomGroup('');
                            setSingleCustomGroupOpen(false);
                            emit();
                          }}
                        >
                          Set
                        </button>
                      </div>
                    )}
                  </div>
                </details>

                <details className="insp-sec" open>
                  <summary>
                    Transform (%){selectedRegion.shape === 'circle' ? ' · 1:1 Circle' : ''}
                  </summary>
                  <div className="insp-body f2">
                    <label className="lbl">
                      X (%)
                      <input
                        type="number"
                        step="0.2"
                        className="field sm"
                        value={selectedRegion.x}
                        onChange={e => {
                          selectedRegion.x = parseFloat(e.target.value) || 0;
                          s.editorDirty = true;
                          emit();
                        }}
                      />
                    </label>
                    <label className="lbl">
                      Y (%)
                      <input
                        type="number"
                        step="0.2"
                        className="field sm"
                        value={selectedRegion.y}
                        onChange={e => {
                          selectedRegion.y = parseFloat(e.target.value) || 0;
                          s.editorDirty = true;
                          emit();
                        }}
                      />
                    </label>
                    <label className="lbl">
                      Width (%)
                      <input
                        type="number"
                        step="0.2"
                        min="1"
                        className="field sm"
                        value={selectedRegion.w}
                        onChange={e => {
                          const w = Math.max(1, parseFloat(e.target.value) || 1);
                          selectedRegion.w = w;
                          if (selectedRegion.shape === 'circle') {
                            selectedRegion.h = circleHeightFromWidth(w);
                          }
                          s.editorDirty = true;
                          emit();
                        }}
                      />
                    </label>
                    <label className="lbl">
                      Height (%)
                      <input
                        type="number"
                        step="0.2"
                        min="1"
                        className="field sm"
                        value={selectedRegion.h}
                        onChange={e => {
                          const h = Math.max(1, parseFloat(e.target.value) || 1);
                          selectedRegion.h = h;
                          if (selectedRegion.shape === 'circle') {
                            selectedRegion.w = circleWidthFromHeight(h);
                          }
                          s.editorDirty = true;
                          emit();
                        }}
                      />
                    </label>
                  </div>
                </details>

                <details className="insp-sec" open>
                  <summary>Detection Type &amp; Rules</summary>
                  <div className="insp-body">
                    <label className="lbl">
                      Kind
                      <select
                        className="field sm"
                        value={selectedRegion.kind}
                        onChange={e => {
                          selectedRegion.kind = e.target.value as RegionDef['kind'];
                          s.editorDirty = true;
                          emit();
                        }}
                      >
                        <option value="Icon">Icon (Template Match)</option>
                        <option value="Number">Number (Digit Font)</option>
                        <option value="Text">Text (Windows OCR)</option>
                      </select>
                    </label>

                    {selectedRegion.kind === 'Icon' && (
                      <>
                        <label className="lbl">
                          TM Asset Bundle
                          <select
                            className="field sm"
                            value={selectedRegion.assetGroup || 'pick'}
                            onChange={e => {
                              selectedRegion.assetGroup = e.target.value as AssetGroupId;
                              s.editorDirty = true;
                              emit();
                            }}
                          >
                            {ASSET_GROUP_META.filter(g => g.kind === 'Pictures').map(g => (
                              <option key={g.id} value={g.id}>
                                {g.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="lbl">
                          Teach Crop to Tournament Manager
                          <button
                            className="btn sm pri"
                            onClick={() => openTeachModal(sc.id, selectedRegion.id)}
                          >
                            ✂ Open Crop Picker &amp; Teach to TM…
                          </button>
                        </label>
                      </>
                    )}

                    {selectedRegion.kind === 'Number' && (
                      <div className="f2">
                        <label className="lbl">
                          Format
                          <select
                            className="field sm"
                            value={selectedRegion.numberFormat || 'int'}
                            onChange={e => {
                              selectedRegion.numberFormat = e.target.value as RegionDef['numberFormat'];
                              s.editorDirty = true;
                              emit();
                            }}
                          >
                            <option value="int">Int</option>
                            <option value="list">List (K/D/A)</option>
                            <option value="text">Text (Clock)</option>
                          </select>
                        </label>
                        <label className="lbl">
                          Ink
                          <select
                            className="field sm"
                            value={selectedRegion.ink || 'auto'}
                            onChange={e => {
                              selectedRegion.ink = e.target.value as 'auto' | 'red';
                              s.editorDirty = true;
                              emit();
                            }}
                          >
                            <option value="auto">Auto</option>
                            <option value="red">Red (Respawn)</option>
                          </select>
                        </label>
                      </div>
                    )}

                    {selectedRegion.kind === 'Text' && (
                      <div className="f2">
                        <label className="lbl">
                          OCR Language
                          <input
                            className="field sm"
                            value={selectedRegion.ocrLang || 'en-US'}
                            onChange={e => {
                              selectedRegion.ocrLang = e.target.value;
                              s.editorDirty = true;
                              emit();
                            }}
                          />
                        </label>
                        <label className="lbl">
                          Snap To
                          <select
                            className="field sm"
                            value={selectedRegion.snapTo || 'none'}
                            onChange={e => {
                              selectedRegion.snapTo = e.target.value as RegionDef['snapTo'];
                              s.editorDirty = true;
                              emit();
                            }}
                          >
                            <option value="none">Raw text</option>
                            <option value="drafted_team">Drafted team</option>
                            <option value="drafted">All drafted</option>
                            <option value="heroes">All heroes</option>
                          </select>
                        </label>
                      </div>
                    )}
                  </div>
                </details>

                <details className="insp-sec">
                  <summary>Make Array Copies</summary>
                  <div className="insp-body">
                    <div className="f3">
                      <label className="lbl">
                        Count
                        <input
                          type="number"
                          min="1"
                          max="10"
                          className="field sm"
                          value={copyCount}
                          onChange={e => setCopyCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                        />
                      </label>
                      <label className="lbl">
                        Step X%
                        <input
                          type="number"
                          step="0.5"
                          className="field sm"
                          value={copyDx}
                          onChange={e => setCopyDx(parseFloat(e.target.value) || 0)}
                        />
                      </label>
                      <label className="lbl">
                        Step Y%
                        <input
                          type="number"
                          step="0.5"
                          className="field sm"
                          value={copyDy}
                          onChange={e => setCopyDy(parseFloat(e.target.value) || 0)}
                        />
                      </label>
                    </div>
                    <button
                      className="btn sm"
                      onClick={() => makeArrayCopies(sc.id, selectedRegion.id, copyCount, copyDx, copyDy)}
                    >
                      Generate {copyCount} Copies
                    </button>
                  </div>
                </details>

                <div className="insp-actions">
                  <button className="btn sm" onClick={() => duplicateRegions(sc.id, [selectedRegion.id])}>
                    Duplicate
                  </button>
                  <button className="btn sm dng" onClick={() => deleteRegions(sc.id, [selectedRegion.id])}>
                    Delete
                  </button>
                </div>
              </>
            ) : isTriggerSel && sc.triggerBox ? (
              <div className="insp-body">
                <p className="insp-sub">Drag the green box over a unique screen title for Auto trigger matching.</p>
                <div className="f2">
                  <label className="lbl">
                    X (%)
                    <input
                      type="number"
                      step="0.2"
                      className="field sm"
                      value={sc.triggerBox.x}
                      onChange={e => {
                        sc.triggerBox!.x = parseFloat(e.target.value) || 0;
                        s.editorDirty = true;
                        emit();
                      }}
                    />
                  </label>
                  <label className="lbl">
                    Y (%)
                    <input
                      type="number"
                      step="0.2"
                      className="field sm"
                      value={sc.triggerBox.y}
                      onChange={e => {
                        sc.triggerBox!.y = parseFloat(e.target.value) || 0;
                        s.editorDirty = true;
                        emit();
                      }}
                    />
                  </label>
                  <label className="lbl">
                    W (%)
                    <input
                      type="number"
                      step="0.2"
                      min="1"
                      className="field sm"
                      value={sc.triggerBox.w}
                      onChange={e => {
                        sc.triggerBox!.w = Math.max(1, parseFloat(e.target.value) || 1);
                        s.editorDirty = true;
                        emit();
                      }}
                    />
                  </label>
                  <label className="lbl">
                    H (%)
                    <input
                      type="number"
                      step="0.2"
                      min="1"
                      className="field sm"
                      value={sc.triggerBox.h}
                      onChange={e => {
                        sc.triggerBox!.h = Math.max(1, parseFloat(e.target.value) || 1);
                        s.editorDirty = true;
                        emit();
                      }}
                    />
                  </label>
                </div>
              </div>
            ) : isLabelSel && sc.labelBox ? (
              <div className="insp-body">
                <p className="insp-sub">Reads header label (ban / pick / finalize) and writes to output bind.</p>
                <label className="lbl">
                  Output Bind
                  <input
                    className="field sm"
                    value={sc.labelBox.bind}
                    onChange={e => {
                      sc.labelBox!.bind = e.target.value;
                      s.editorDirty = true;
                      emit();
                    }}
                  />
                </label>
              </div>
            ) : (
              <div className="insp-body">
                <p className="insp-sub">
                  Click or drag-marquee regions on the canvas, or edit scene properties below:
                </p>
                <label className="lbl">
                  Scene Name
                  <input
                    className="field sm"
                    value={sc.name}
                    onChange={e => {
                      sc.name = e.target.value;
                      s.editorDirty = true;
                      emit();
                    }}
                  />
                </label>
                <label className="lbl">
                  Phase
                  <input
                    className="field sm"
                    value={sc.phase}
                    onChange={e => {
                      sc.phase = e.target.value;
                      s.editorDirty = true;
                      emit();
                    }}
                  />
                </label>
                <label className="lbl">
                  Trigger Kind
                  <select
                    className="field sm"
                    value={sc.triggerType}
                    onChange={e => {
                      const t = e.target.value as SceneDef['triggerType'];
                      sc.triggerType = t;
                      if ((t === 'Image' || t === 'Text') && !sc.triggerBox) {
                        sc.triggerBox = { x: 15, y: 12, w: 14, h: 4.5, visible: true };
                      }
                      s.editorDirty = true;
                      emit();
                    }}
                  >
                    <option value="Regions">Regions</option>
                    <option value="Image">Image</option>
                    <option value="Text">Text (OCR)</option>
                    <option value="Never">Manual only</option>
                  </select>
                </label>
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={sc.enabled}
                    onChange={e => {
                      sc.enabled = e.target.checked;
                      s.editorDirty = true;
                      emit();
                    }}
                  />
                  <span>Enabled in Auto mode</span>
                </label>
                {sc.category === 'custom' && (
                  <button className="btn sm dng" style={{ marginTop: 8 }} onClick={() => deleteCustomScene(sc.id)}>
                    Delete Custom Scene
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
