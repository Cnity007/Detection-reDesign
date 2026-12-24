import { useEffect, useState } from 'react';
import {
  buildInitialTmAssets,
  HERO_PICK_NAMES,
  heroBanImg,
  heroPickImg,
  INITIAL_SCENES,
  INITIAL_SETTINGS,
  INITIAL_TOURNAMENTS,
  itemImg,
} from './data';
import type {
  AssetGroupId,
  DetectSettings,
  EditorTool,
  LogEntry,
  MainTab,
  RegionDef,
  SceneDef,
  TmAssetItem,
  TmLinkState,
  TmTournament,
} from './types';

export interface ResolvedRegion {
  region: RegionDef;
  status: 'ok' | 'empty' | 'unknown' | 'unlinked' | 'override';
  reads: string;
  score: number;
  details: string;
  thumb?: string;
}

export interface MonitorFrameCapture {
  sceneId: string;
  frameSrc: string | null;
  videoSrc: string | null;
  videoTime: number;
  label: string;
}

export interface EditorSnapshot {
  label: string;
  scenes: SceneDef[];
  sceneId: string;
  selectedId: string | null;
  selectedIds: string[];
}

export interface AppState {
  tab: MainTab;
  running: boolean;
  publish: boolean;
  gpuDecode: boolean;
  debugOverlay: boolean;
  sceneMode: 'auto' | 'none' | string;
  activeSceneId: string;

  // Detected tab filters
  detectedScope: 'all' | 'default' | 'custom';
  detectedSelectedSceneId: string | 'all';
  detectedFilter: 'all' | 'ok' | 'unknown' | 'empty';
  detectedQuery: string;
  overrides: Record<string, string>; // key: `${sceneId}:${regionId}`

  // Redesigned 3-Pane Scene Editor state
  editorSceneId: string;
  editorSelectedId: string | null; // primary regionId or '__trigger__' or '__label__'
  editorSelectedIds: string[]; // multi-selected regionIds
  editorTool: EditorTool;
  editorZoom: number;
  editorShowLabels: boolean;
  editorShowHidden: boolean;
  editorLayerQuery: string;
  editorLayerKind: 'all' | 'Icon' | 'Number' | 'Text';
  editorDirty: boolean;
  editorCustomFrameUrl: string | null;
  editorUndoStack: EditorSnapshot[];
  editorRedoStack: EditorSnapshot[];
  editorClipboard: RegionDef[];

  // Operator-confirmed Teach-to-TM modal & Gameplay Video mockup player
  teachTarget: { sceneId: string; regionId: string } | null;
  videoSrc: string | null;
  videoName: string;
  videoPlaying: boolean;
  videoTime: number;
  videoDuration: number;

  // Freeze-while-editing preservation (Monitor auto-pauses & preserves Detected/JSON)
  frozenDuringEdit: boolean;
  frozenAt: string | null;
  frozenSceneName: string | null;
  frozenMonitorFrameSrc: string | null;
  frozenMonitorVideoSrc: string | null;
  frozenMonitorVideoTime: number;
  frozenMonitorFrameLabel: string | null;
  useMonitorFrameInEditor: boolean;
  monitorFeedVersion: number;
  editorSyncedVersion: number;
  liveMonitorCaptureGetter: (() => MonitorFrameCapture | null) | null;
  frozenSnapshot: Record<string, unknown> | null;
  frozenScenesSnapshot: SceneDef[] | null;
  frozenVideoWasPlaying: boolean;

  // Tournament Manager link & full CRUD synced assets
  tmLink: TmLinkState;
  tournaments: TmTournament[];
  tmTournamentId: string;
  tmOpenProfile: string;
  tmLastSyncAt: string;
  tmAssets: TmAssetItem[];
  tmExtraRefs: string[];

  // Scenes & settings
  scenes: SceneDef[];
  settings: DetectSettings;
  frameCount: number;
  detectMs: number;
  matchId: string;
  logs: LogEntry[];
  toast: string | null;
}

const listeners = new Set<() => void>();
let toastTimer: ReturnType<typeof setTimeout> | null = null;
let logSeq = 1;

function nowTime(): string {
  return new Date().toTimeString().slice(0, 8);
}

export const store: AppState = {
  tab: 'monitor',
  running: true,
  publish: true,
  gpuDecode: true,
  debugOverlay: true,
  sceneMode: 'auto',
  activeSceneId: 'gameplay',

  detectedScope: 'all',
  detectedSelectedSceneId: 'all',
  detectedFilter: 'all',
  detectedQuery: '',
  overrides: {},

  editorSceneId: 'gameplay',
  editorSelectedId: 'blue1_hero',
  editorSelectedIds: ['blue1_hero'],
  editorTool: 'select',
  editorZoom: 1,
  editorShowLabels: true,
  editorShowHidden: false,
  editorLayerQuery: '',
  editorLayerKind: 'all',
  editorDirty: false,
  editorCustomFrameUrl: null,
  editorUndoStack: [],
  editorRedoStack: [],
  editorClipboard: [],

  teachTarget: null,
  videoSrc: null,
  videoName: 'Mockup Gameplay Reel (Built-in)',
  videoPlaying: false,
  videoTime: 357,
  videoDuration: 820,

  frozenDuringEdit: false,
  frozenAt: null,
  frozenSceneName: null,
  frozenMonitorFrameSrc: null,
  frozenMonitorVideoSrc: null,
  frozenMonitorVideoTime: 0,
  frozenMonitorFrameLabel: null,
  useMonitorFrameInEditor: true,
  monitorFeedVersion: 1,
  editorSyncedVersion: 0,
  liveMonitorCaptureGetter: null,
  frozenSnapshot: null,
  frozenScenesSnapshot: null,
  frozenVideoWasPlaying: false,

  tmLink: 'linked',
  tournaments: structuredClone(INITIAL_TOURNAMENTS),
  tmTournamentId: INITIAL_TOURNAMENTS[0]!.id,
  tmOpenProfile: INITIAL_TOURNAMENTS[0]!.profileName,
  tmLastSyncAt: nowTime(),
  tmAssets: buildInitialTmAssets(),
  tmExtraRefs: [],

  scenes: structuredClone(INITIAL_SCENES),
  settings: { ...INITIAL_SETTINGS },
  frameCount: 142,
  detectMs: 22.4,
  matchId: 'match_20261224_195200',
  logs: [
    { id: logSeq++, time: '19:52:01', kind: 'tm', text: `TM Link verified: connected to "${INITIAL_TOURNAMENTS[0]!.name}" (${INITIAL_TOURNAMENTS[0]!.profileName})` },
    { id: logSeq++, time: '19:52:01', kind: 'ok', text: `Synced ${buildInitialTmAssets().length} asset references & 5 scenes (3 default, 2 custom) from Tournament Manager` },
    { id: logSeq++, time: '19:52:04', kind: 'info', text: 'Source connected: SCREEN 720p · PrintWindow (game area 1280×720 → 1080p)' },
    { id: logSeq++, time: '19:52:06', kind: 'ok', text: '===== SCENE: Gameplay (Battle Stats) =====' },
  ],
  toast: null,
};

export function emit() {
  listeners.forEach(fn => fn());
}

export function useStore(): AppState {
  const [, setTick] = useState(0);
  useEffect(() => {
    const fn = () => setTick(t => t + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return store;
}

export function notify(msg: string) {
  store.toast = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    store.toast = null;
    emit();
  }, 3000);
  emit();
}

export function addLog(kind: LogEntry['kind'], text: string) {
  store.logs.unshift({ id: logSeq++, time: nowTime(), kind, text });
  if (store.logs.length > 120) store.logs.pop();
}

export function currentTournament(): TmTournament {
  return store.tournaments.find(t => t.id === store.tmTournamentId) || store.tournaments[0]!;
}

export function hasTmAsset(group: AssetGroupId, name: string): boolean {
  return store.tmAssets.some(a => a.group === group && a.name.toLowerCase() === name.toLowerCase());
}

export function evaluateRegion(r: RegionDef, sceneId?: string): ResolvedRegion {
  if (sceneId && store.overrides[`${sceneId}:${r.id}`]) {
    const ov = store.overrides[`${sceneId}:${r.id}`]!;
    return {
      region: r,
      status: 'override',
      reads: ov,
      score: 1.0,
      details: `Operator override → "${ov}"`,
      thumb: r.assetGroup === 'pick' ? heroPickImg(ov) : r.assetGroup === 'ban' ? heroBanImg(ov) : undefined,
    };
  }

  if (store.tmLink === 'unlinked' && r.assetGroup) {
    return {
      region: r,
      status: 'unlinked',
      reads: '[TM unlinked]',
      score: 0,
      details: 'Waiting for Tournament Manager asset bundle sync',
    };
  }

  if (r.lowScoreUntilRefAdded) {
    const info = r.lowScoreUntilRefAdded;
    const assetExists = hasTmAsset('pick', 'Helen');
    if (!assetExists) {
      return {
        region: r,
        status: 'unknown',
        reads: '?',
        score: 0.32,
        details: 'Helen removed from Tournament Manager assets',
      };
    }
    if (store.tmExtraRefs.includes(info.refName)) {
      return {
        region: r,
        status: 'ok',
        reads: 'Helen',
        score: info.fixedScore,
        details: `${info.fixedDetails} · synced via TM`,
        thumb: heroPickImg('Helen'),
      };
    }
    const minScore = r.ownMinScore ?? store.settings.acceptScore;
    if (info.lowScore >= minScore && 0.03 >= store.settings.acceptMargin) {
      return {
        region: r,
        status: 'ok',
        reads: 'Helen',
        score: info.lowScore,
        details: info.lowDetails,
        thumb: heroPickImg('Helen'),
      };
    }
    return {
      region: r,
      status: 'unknown',
      reads: '?',
      score: info.lowScore,
      details: info.lowDetails,
    };
  }

  if (r.requireAsset && !hasTmAsset(r.requireAsset.group, r.requireAsset.name)) {
    return {
      region: r,
      status: 'unknown',
      reads: '?',
      score: 0.34,
      details: `Missing in TM (${r.requireAsset.group}/${r.requireAsset.name} deleted in Tournament Manager)`,
    };
  }

  if (r.baseReading === 'empty') {
    return { region: r, status: 'empty', reads: 'empty', score: r.baseScore, details: r.baseDetails };
  }
  if (r.baseReading === '?') {
    return { region: r, status: 'unknown', reads: '?', score: r.baseScore, details: r.baseDetails };
  }

  let thumb: string | undefined;
  if (r.assetGroup === 'pick') thumb = heroPickImg(r.baseReading);
  else if (r.assetGroup === 'ban') thumb = heroBanImg(r.baseReading);
  else if (r.assetGroup === 'item') thumb = itemImg(r.baseReading);

  return {
    region: r,
    status: 'ok',
    reads: r.baseReading,
    score: r.baseScore,
    details: r.baseDetails,
    thumb,
  };
}

export function getEffectiveActiveScene(): SceneDef | undefined {
  if (store.sceneMode === 'none') return undefined;
  const id = store.sceneMode === 'auto' ? store.activeSceneId : store.sceneMode;
  return store.scenes.find(s => s.id === id);
}

// ─── Navigation & Scene Actions ────────────────────────────────────────────

export function bumpMonitorFeed() {
  store.monitorFeedVersion += 1;
}

function syncCaptureFromMonitor(): MonitorFrameCapture | null {
  const act = getEffectiveActiveScene();
  const cap = store.liveMonitorCaptureGetter?.() || null;
  const fallbackFrame = act?.frameSrc || store.scenes[0]?.frameSrc || null;
  const fallbackVideo = store.settings.sourceMode === 'video' ? store.videoSrc : null;

  const frameSrc = cap?.frameSrc ?? fallbackFrame;
  const videoSrc = cap ? cap.videoSrc : fallbackVideo;
  const videoTime = cap ? cap.videoTime : store.videoTime;
  const sceneId = cap?.sceneId || act?.id || store.editorSceneId;
  const label = cap?.label || (videoSrc ? store.videoName : act?.name || 'Monitor Frame');

  store.frozenMonitorFrameSrc = frameSrc;
  store.frozenMonitorVideoSrc = videoSrc;
  store.frozenMonitorVideoTime = videoTime;
  store.frozenMonitorFrameLabel = label;
  store.useMonitorFrameInEditor = Boolean(frameSrc || videoSrc);
  store.editorSyncedVersion = store.monitorFeedVersion;

  return { sceneId, frameSrc, videoSrc, videoTime, label };
}

export function freezeMonitoringForEdit() {
  if (!store.running || store.frozenDuringEdit) return;
  const act = getEffectiveActiveScene();
  syncCaptureFromMonitor();
  store.frozenSnapshot = structuredClone(buildLiveSnapshotJson());
  store.frozenScenesSnapshot = structuredClone(store.scenes);
  store.frozenVideoWasPlaying = store.videoPlaying;
  store.videoPlaying = false;
  store.running = false;
  store.frozenDuringEdit = true;
  store.frozenAt = nowTime();
  store.frozenSceneName = act?.name || store.scenes[0]?.name || 'Scene';
  addLog(
    'warn',
    `[Freeze] Auto-paused detection for Scene Edit — "${store.frozenSceneName}" & snapshot.json frozen at ${store.frozenAt}`,
  );
  notify('Paused & froze Monitor frame/JSON while editing');
}

export function finishEditAndResumeDetect(targetTab?: MainTab) {
  const sc = store.scenes.find(x => x.id === store.editorSceneId);
  const wasFrozen = store.frozenDuringEdit;
  store.frozenDuringEdit = false;
  store.frozenAt = null;
  store.frozenSceneName = null;
  store.frozenMonitorFrameSrc = null;
  store.frozenMonitorVideoSrc = null;
  store.frozenMonitorVideoTime = 0;
  store.frozenMonitorFrameLabel = null;
  store.frozenSnapshot = null;
  store.frozenScenesSnapshot = null;
  store.editorDirty = false;
  store.tmLastSyncAt = nowTime();

  if (sc) {
    store.activeSceneId = sc.id;
    if (store.sceneMode !== 'auto' && store.sceneMode !== 'none') {
      store.sceneMode = sc.id;
    }
    store.frameCount += 1;
    store.detectMs = 19.6;
  }

  store.running = true;
  if (store.frozenVideoWasPlaying && store.settings.sourceMode === 'video') {
    store.videoPlaying = true;
  }
  store.frozenVideoWasPlaying = false;

  if (targetTab) {
    store.tab = targetTab;
  }

  addLog(
    'ok',
    `[${wasFrozen ? 'Resume' : 'Start'}] Detecting with updated scene "${sc?.name || 'Active'}" (${sc?.regions.length ?? 0} regions) — snapshot.json live`,
  );
  notify(`Detecting live with "${sc?.name || 'Updated Scene'}"`);
  emit();
}

export function setTab(tab: MainTab) {
  const prevTab = store.tab;
  store.tab = tab;
  if (tab === 'editor') {
    const act = getEffectiveActiveScene();
    const monitorChangedSinceSync = store.editorSyncedVersion !== store.monitorFeedVersion;
    if (!store.frozenDuringEdit || prevTab === 'monitor' || monitorChangedSinceSync) {
      const cap = syncCaptureFromMonitor();
      const targetSceneId = cap?.sceneId || act?.id;
      if (targetSceneId && (!store.frozenDuringEdit || monitorChangedSinceSync)) {
        store.editorSceneId = targetSceneId;
        const sc = store.scenes.find(x => x.id === targetSceneId);
        const firstId = sc?.regions[0]?.id || null;
        if (!store.editorSelectedIds.some(id => sc?.regions.some(r => r.id === id))) {
          store.editorSelectedId = firstId;
          store.editorSelectedIds = firstId ? [firstId] : [];
        }
      }
    } else if (act && !store.scenes.some(s => s.id === store.editorSceneId)) {
      store.editorSceneId = act.id;
    }
    if (store.running) {
      freezeMonitoringForEdit();
    }
  }
  emit();
}

export function openSceneInEditor(sceneId: string, regionId?: string | null) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc) return;
  if (store.running) {
    freezeMonitoringForEdit();
  }
  store.editorSceneId = sc.id;
  store.useMonitorFrameInEditor = false;
  const sel = regionId ?? sc.regions[0]?.id ?? null;
  store.editorSelectedId = sel;
  store.editorSelectedIds = sel ? [sel] : [];
  store.tab = 'editor';
  emit();
}

export function switchSceneView(sceneId: string) {
  store.activeSceneId = sceneId;
  if (store.sceneMode !== 'auto' && store.sceneMode !== 'none') {
    store.sceneMode = sceneId;
  }
  bumpMonitorFeed();
  const sc = store.scenes.find(s => s.id === sceneId);
  if (sc) {
    store.frameCount += 3;
    addLog('ok', `===== SCENE: ${sc.name} (${sc.category === 'custom' ? 'Custom' : 'Default'}) =====`);
  }
  emit();
}

// ─── Scene & Layer Editor CRUD ─────────────────────────────────────────────

export function captureEditorSnapshot(label = 'Edit'): EditorSnapshot {
  return {
    label,
    scenes: structuredClone(store.scenes),
    sceneId: store.editorSceneId,
    selectedId: store.editorSelectedId,
    selectedIds: [...store.editorSelectedIds],
  };
}

export function commitEditorSnapshot(snap: EditorSnapshot) {
  store.editorUndoStack.push(snap);
  if (store.editorUndoStack.length > 40) store.editorUndoStack.shift();
  store.editorRedoStack = [];
}

export function pushUndo(label = 'Edit') {
  commitEditorSnapshot(captureEditorSnapshot(label));
}

export function undoEditor() {
  const prev = store.editorUndoStack.pop();
  if (!prev) {
    notify('Nothing to undo');
    return;
  }
  store.editorRedoStack.push(captureEditorSnapshot(prev.label));
  store.scenes = prev.scenes;
  store.editorSceneId = prev.sceneId;
  store.editorSelectedId = prev.selectedId;
  store.editorSelectedIds = prev.selectedIds;
  store.editorDirty = true;
  notify(`Undo: ${prev.label}`);
  emit();
}

export function redoEditor() {
  const next = store.editorRedoStack.pop();
  if (!next) {
    notify('Nothing to redo');
    return;
  }
  store.editorUndoStack.push(captureEditorSnapshot(next.label));
  store.scenes = next.scenes;
  store.editorSceneId = next.sceneId;
  store.editorSelectedId = next.selectedId;
  store.editorSelectedIds = next.selectedIds;
  store.editorDirty = true;
  notify(`Redo: ${next.label}`);
  emit();
}

export function circleHeightFromWidth(w: number): number {
  return Math.max(1.5, +((w * 16) / 9).toFixed(1));
}

export function circleWidthFromHeight(h: number): number {
  return Math.max(1, +((h * 9) / 16).toFixed(1));
}

export function copyRegionsToClipboard(sceneId: string, regionIds: string[]) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc || regionIds.length === 0) return;
  const copied = sc.regions.filter(r => regionIds.includes(r.id)).map(r => structuredClone(r));
  if (copied.length === 0) return;
  store.editorClipboard = copied;
  notify(`Copied ${copied.length} layer(s)`);
  emit();
}

export function pasteRegionsFromClipboard(sceneId: string) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc || store.editorClipboard.length === 0) {
    notify('Clipboard is empty');
    return;
  }
  pushUndo('Paste');
  const newIds: string[] = [];
  for (const src of store.editorClipboard) {
    const copy = structuredClone(src);
    copy.id = bumpName(src.id, 1);
    while (sc.regions.some(r => r.id === copy.id)) copy.id += '_paste';
    copy.output = bumpName(src.output, 1);
    copy.x = Math.min(96, +(src.x + 2.5).toFixed(1));
    copy.y = Math.min(94, +(src.y + 3.5).toFixed(1));
    copy.locked = false;
    sc.regions.push(copy);
    newIds.push(copy.id);
  }
  store.editorSelectedIds = newIds;
  store.editorSelectedId = newIds[newIds.length - 1] ?? null;
  store.editorDirty = true;
  notify(`Pasted ${newIds.length} layer(s)`);
  emit();
}

export function addCustomScene(name: string, phase: string, triggerType: SceneDef['triggerType'], frameSrc?: string) {
  pushUndo('New Scene');
  const clean = name.trim() || `Custom Scene ${store.scenes.filter(s => s.category === 'custom').length + 1}`;
  const id = 'custom_' + Date.now().toString(36);
  const newScene: SceneDef = {
    id,
    name: clean,
    category: 'custom',
    phase: phase.trim() || 'custom',
    triggerType,
    triggerSummary: triggerType === 'Never' ? 'Manual / Custom' : `0.94 (${triggerType})`,
    acceptScore: 0.75,
    triggerBox: triggerType === 'Image' || triggerType === 'Text' ? { x: 14, y: 12, w: 16, h: 5, visible: true } : undefined,
    labelBox: null,
    enabled: true,
    frameSrc:
      frameSrc ||
      store.frozenMonitorFrameSrc ||
      getEffectiveActiveScene()?.frameSrc ||
      './asset/frames/gameplay.png',
    frameLabel: `Custom Scene · ${clean}`,
    regions: [
      {
        id: 'custom_title',
        kind: 'Text',
        shape: 'rect',
        layerGroup: 'Custom Layers',
        visible: true,
        x: 50,
        y: 15,
        w: 22,
        h: 5,
        output: `custom.${id}_title`,
        ocrLang: 'en-US',
        snapTo: 'none',
        baseReading: clean,
        baseScore: 0.97,
        baseDetails: `OCR: "${clean}"`,
        offset: '0,0',
        rematched: true,
      },
      {
        id: 'custom_hero_slot',
        kind: 'Icon',
        shape: 'circle',
        layerGroup: 'Custom Layers',
        visible: true,
        x: 11.7,
        y: 35.6,
        w: 4.6,
        h: 8.2,
        output: `custom.${id}_hero`,
        assetGroup: 'pick',
        requireAsset: { group: 'pick', name: 'Aya' },
        baseReading: 'Aya',
        baseScore: 0.94,
        baseDetails: 'Aya 0.94 | Alice 0.45',
        offset: '0,0',
        rematched: true,
      },
    ],
  };
  store.scenes.push(newScene);
  store.editorSceneId = id;
  store.editorSelectedId = newScene.regions[0]!.id;
  store.editorSelectedIds = [newScene.regions[0]!.id];
  store.editorDirty = true;
  addLog('ok', `Created custom scene "${clean}" (${newScene.regions.length} regions) — shown separately in Detected`);
  notify(`Added custom scene "${clean}"`);
  emit();
}

export function duplicateScene(sceneId: string) {
  const src = store.scenes.find(s => s.id === sceneId);
  if (!src) return;
  pushUndo('Duplicate Scene');
  const copy = structuredClone(src);
  copy.id = 'custom_' + Date.now().toString(36);
  copy.name = `${src.name} Copy`;
  copy.category = 'custom';
  copy.regions.forEach(r => {
    if (!r.output.startsWith('custom.')) r.output = `custom.${r.id}`;
  });
  store.scenes.push(copy);
  store.editorSceneId = copy.id;
  store.editorSelectedId = copy.regions[0]?.id || null;
  store.editorSelectedIds = copy.regions[0] ? [copy.regions[0].id] : [];
  store.editorDirty = true;
  addLog('ok', `Duplicated "${src.name}" as custom scene "${copy.name}"`);
  notify(`Duplicated scene "${copy.name}"`);
  emit();
}

export function deleteCustomScene(sceneId: string) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc || sc.category !== 'custom') return;
  pushUndo('Delete Scene');
  store.scenes = store.scenes.filter(s => s.id !== sceneId);
  if (store.activeSceneId === sceneId) store.activeSceneId = 'gameplay';
  if (store.sceneMode === sceneId) store.sceneMode = 'auto';
  store.editorSceneId = store.scenes[0]!.id;
  store.editorSelectedId = null;
  store.editorSelectedIds = [];
  store.editorDirty = true;
  addLog('warn', `Deleted custom scene "${sc.name}"`);
  notify(`Deleted scene "${sc.name}"`);
  emit();
}

export function addRegionAt(
  sceneId: string,
  kind: RegionDef['kind'],
  x = 50,
  y = 50,
  w?: number,
  h?: number,
  id?: string,
  output?: string,
) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc) return;
  pushUndo(`Add ${kind}`);
  let n = sc.regions.length + 1;
  while (sc.regions.some(r => r.id === `region_${n}`)) n++;
  const rid = (id || '').trim() || `region_${n}`;
  const out = (output || '').trim() || `custom.${rid}`;
  const shape: RegionDef['shape'] = kind === 'Icon' ? 'circle' : 'rect';
  const initW = w ?? (kind === 'Icon' ? 4.6 : 11);
  const initH = shape === 'circle' ? circleHeightFromWidth(initW) : (h ?? 4.2);
  const r: RegionDef = {
    id: rid,
    kind,
    shape,
    layerGroup: sc.category === 'custom' ? 'Custom Layers' : 'Added Layers',
    visible: true,
    locked: false,
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
    w: +initW.toFixed(1),
    h: +initH.toFixed(1),
    output: out,
    assetGroup: kind === 'Icon' ? 'pick' : kind === 'Number' ? 'digits' : undefined,
    numberFormat: kind === 'Number' ? 'int' : undefined,
    ink: kind === 'Number' ? 'auto' : undefined,
    ocrLang: kind === 'Text' ? 'en-US' : undefined,
    snapTo: kind === 'Text' ? 'none' : undefined,
    requireAsset: kind === 'Icon' ? { group: 'pick', name: 'Zata' } : undefined,
    baseReading: kind === 'Icon' ? 'Zata' : kind === 'Number' ? '1234' : 'Sample Text',
    baseScore: 0.93,
    baseDetails: kind === 'Icon' ? 'Zata 0.93' : kind === 'Number' ? 'digits 0.93' : 'OCR 0.93',
    offset: '0,0',
    rematched: true,
  };
  sc.regions.push(r);
  store.editorSelectedId = r.id;
  store.editorSelectedIds = [r.id];
  store.editorDirty = true;
  addLog('info', `Added ${kind} layer "${rid}" (${out}) to "${sc.name}"`);
  notify(`Added layer "${rid}"`);
  emit();
}

export function duplicateRegion(sceneId: string, regionId: string) {
  const sc = store.scenes.find(s => s.id === sceneId);
  const src = sc?.regions.find(r => r.id === regionId);
  if (!sc || !src) return;
  pushUndo('Duplicate');
  const copy = structuredClone(src);
  copy.id = bumpName(src.id, 1);
  while (sc.regions.some(r => r.id === copy.id)) copy.id += '_copy';
  copy.output = bumpName(src.output, 1);
  copy.x = Math.min(96, +(src.x + 2.5).toFixed(1));
  copy.y = Math.min(94, +(src.y + 4.0).toFixed(1));
  copy.locked = false;
  sc.regions.push(copy);
  store.editorSelectedId = copy.id;
  store.editorSelectedIds = [copy.id];
  store.editorDirty = true;
  notify(`Duplicated "${src.id}" → "${copy.id}"`);
  emit();
}

export function makeArrayCopies(sceneId: string, regionId: string, count: number, dx: number, dy: number) {
  const sc = store.scenes.find(s => s.id === sceneId);
  const src = sc?.regions.find(r => r.id === regionId);
  if (!sc || !src) return;
  pushUndo('Array Copies');
  for (let i = 1; i <= count; i++) {
    const copy = structuredClone(src);
    copy.id = bumpName(src.id, i);
    while (sc.regions.some(r => r.id === copy.id)) copy.id += `_${i}`;
    copy.output = bumpName(src.output, i);
    copy.x = Math.max(2, Math.min(98, +(src.x + dx * i).toFixed(1)));
    copy.y = Math.max(2, Math.min(98, +(src.y + dy * i).toFixed(1)));
    copy.locked = false;
    sc.regions.push(copy);
  }
  store.editorDirty = true;
  addLog('info', `Created ${count} array copies from "${src.id}" in "${sc.name}"`);
  notify(`Created ${count} copies from ${src.id}`);
  emit();
}

function bumpName(s: string, step: number): string {
  const m = s.match(/(\d+)(?!.*\d)/);
  if (!m || m.index == null) return `${s}_${step + 1}`;
  const n = parseInt(m[1]!, 10) + step;
  return s.slice(0, m.index) + String(n) + s.slice(m.index + m[1]!.length);
}

export function deleteRegion(sceneId: string, regionId: string) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc) return;
  pushUndo('Delete Layer');
  sc.regions = sc.regions.filter(r => r.id !== regionId);
  store.editorSelectedIds = store.editorSelectedIds.filter(id => id !== regionId);
  if (store.editorSelectedId === regionId) {
    store.editorSelectedId = store.editorSelectedIds[store.editorSelectedIds.length - 1] ?? null;
  }
  store.editorDirty = true;
  addLog('warn', `Deleted layer "${regionId}" from "${sc.name}"`);
  notify(`Deleted layer "${regionId}"`);
  emit();
}

export function setEditorSelection(ids: string[], primaryId?: string | null) {
  store.editorSelectedIds = Array.from(new Set(ids));
  store.editorSelectedId =
    primaryId !== undefined
      ? primaryId
      : store.editorSelectedIds[store.editorSelectedIds.length - 1] ?? null;
  emit();
}

export function duplicateRegions(sceneId: string, regionIds: string[]) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc || regionIds.length === 0) return;
  pushUndo('Duplicate');
  const newIds: string[] = [];
  for (const rid of regionIds) {
    const src = sc.regions.find(r => r.id === rid);
    if (!src) continue;
    const copy = structuredClone(src);
    copy.id = bumpName(src.id, 1);
    while (sc.regions.some(r => r.id === copy.id)) copy.id += '_copy';
    copy.output = bumpName(src.output, 1);
    copy.x = Math.min(96, +(src.x + 2.5).toFixed(1));
    copy.y = Math.min(94, +(src.y + 3.5).toFixed(1));
    copy.locked = false;
    sc.regions.push(copy);
    newIds.push(copy.id);
  }
  if (newIds.length > 0) {
    store.editorSelectedIds = newIds;
    store.editorSelectedId = newIds[newIds.length - 1]!;
    store.editorDirty = true;
    notify(newIds.length === 1 ? `Duplicated → "${newIds[0]}"` : `Duplicated ${newIds.length} layers`);
    emit();
  }
}

export function deleteRegions(sceneId: string, regionIds: string[]) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc || regionIds.length === 0) return;
  pushUndo('Delete');
  const idSet = new Set(regionIds);
  sc.regions = sc.regions.filter(r => !idSet.has(r.id));
  store.editorSelectedIds = store.editorSelectedIds.filter(id => !idSet.has(id));
  if (store.editorSelectedId && idSet.has(store.editorSelectedId)) {
    store.editorSelectedId = store.editorSelectedIds[store.editorSelectedIds.length - 1] ?? null;
  }
  store.editorDirty = true;
  addLog('warn', `Deleted ${regionIds.length} layer(s) from "${sc.name}"`);
  notify(`Deleted ${regionIds.length} layer(s)`);
  emit();
}

export function moveRegionsToLayer(
  sceneId: string,
  regionIds: string[],
  targetGroup: string,
  targetRegionId?: string,
  position: 'before' | 'after' = 'before',
) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc || regionIds.length === 0) return;
  pushUndo('Move Layer');
  const idSet = new Set(regionIds);
  const moving = sc.regions.filter(r => idSet.has(r.id));
  if (moving.length === 0) return;

  moving.forEach(r => {
    r.layerGroup = targetGroup;
  });

  if (targetRegionId && !idSet.has(targetRegionId)) {
    const remaining = sc.regions.filter(r => !idSet.has(r.id));
    const idx = remaining.findIndex(r => r.id === targetRegionId);
    if (idx >= 0) {
      const insertAt = position === 'after' ? idx + 1 : idx;
      remaining.splice(insertAt, 0, ...moving);
      sc.regions = remaining;
    }
  }

  store.editorDirty = true;
  addLog('info', `Moved ${moving.length} layer(s) to "${targetGroup}"`);
  notify(`Moved ${moving.length === 1 ? moving[0]!.id : `${moving.length} layers`} → ${targetGroup}`);
  emit();
}

export function shiftRegionOrder(sceneId: string, regionIds: string[], dir: -1 | 1) {
  const sc = store.scenes.find(s => s.id === sceneId);
  if (!sc || regionIds.length === 0) return;
  pushUndo('Reorder Layer');
  const idSet = new Set(regionIds);
  if (dir < 0) {
    for (let i = 1; i < sc.regions.length; i++) {
      if (idSet.has(sc.regions[i]!.id) && !idSet.has(sc.regions[i - 1]!.id)) {
        const tmp = sc.regions[i - 1]!;
        sc.regions[i - 1] = sc.regions[i]!;
        sc.regions[i] = tmp;
      }
    }
  } else {
    for (let i = sc.regions.length - 2; i >= 0; i--) {
      if (idSet.has(sc.regions[i]!.id) && !idSet.has(sc.regions[i + 1]!.id)) {
        const tmp = sc.regions[i + 1]!;
        sc.regions[i + 1] = sc.regions[i]!;
        sc.regions[i] = tmp;
      }
    }
  }
  store.editorDirty = true;
  emit();
}

export function saveEditorToTmProfile() {
  store.editorDirty = false;
  store.tmLastSyncAt = nowTime();
  addLog('tm', `[TM Sync] Saved scene layout & regions to "${store.tmOpenProfile}"`);
  notify(`Saved changes to TM profile (${store.tmOpenProfile})`);
  emit();
}

// ─── Overrides & TM Asset CRUD ─────────────────────────────────────────────

export function setRegionOverride(sceneId: string, regionId: string, value: string | null) {
  const key = `${sceneId}:${regionId}`;
  if (!value) {
    delete store.overrides[key];
    addLog('info', `Cleared override on ${sceneId}/${regionId}`);
    notify('Override cleared');
  } else {
    store.overrides[key] = value;
    addLog('info', `Operator override ${sceneId}/${regionId} → "${value}"`);
    notify(`Overrode ${regionId} → ${value}`);
  }
  emit();
}

export function setTmLink(next: TmLinkState) {
  store.tmLink = next;
  const t = currentTournament();
  if (next === 'linked') {
    store.tmOpenProfile = t.profileName;
    store.tmLastSyncAt = nowTime();
    addLog('tm', `[TM Link] Verified connection to "${t.name}" (${t.profileName})`);
    notify(`Linked to Tournament Manager · ${t.name}`);
  } else if (next === 'mismatch') {
    store.tmOpenProfile = 'legacy_patch_1.json';
    addLog('warn', `[TM Link] Profile mismatch: TM uses "${t.profileName}", Detection has "legacy_patch_1.json"`);
    notify('Profile mismatch with Tournament Manager');
  } else {
    addLog('err', '[TM Link] Disconnected from Tournament Manager — awaiting TM link');
    notify('Not linked to Tournament Manager');
  }
  emit();
}

export function switchTournament(tourId: string) {
  const t = store.tournaments.find(x => x.id === tourId);
  if (!t) return;
  store.tmTournamentId = t.id;
  store.tmOpenProfile = t.profileName;
  store.tmLink = 'linked';
  store.tmLastSyncAt = nowTime();
  addLog('tm', `[TM Command: load_project] Switched to "${t.name}" → ${t.profileName}`);
  notify(`Loaded profile ${t.profileName} from TM`);
  emit();
}

export function createTmTournament(name: string, profileName: string) {
  const clean = name.trim() || `Tournament ${store.tournaments.length + 1}`;
  const prof = profileName.trim() || 'custom_detect.json';
  const id = 'tour_' + Date.now().toString(36);
  const t: TmTournament = {
    id,
    name: clean,
    profilePath: `C:\\Users\\nrel\\Documents\\NREL Tournaments\\${clean}\\${prof}`,
    profileName: prof.endsWith('.json') ? prof : `${prof}.json`,
    activeMatch: 'Team A vs Team B · Game 1',
  };
  store.tournaments.push(t);
  switchTournament(id);
}

export function openTeachModal(sceneId: string, regionId: string) {
  store.teachTarget = { sceneId, regionId };
  emit();
}

export function closeTeachModal() {
  store.teachTarget = null;
  emit();
}

export function confirmTeachCropToTm(
  sceneId: string,
  regionId: string,
  chosenName: string,
  variantLabel?: string,
  cropDataUrl?: string,
) {
  const sc = store.scenes.find(x => x.id === sceneId);
  const reg = sc?.regions.find(x => x.id === regionId);
  if (!sc || !reg) return;
  const cleanName = chosenName.trim();
  if (!cleanName) return;

  const group: AssetGroupId = reg.assetGroup || 'pick';
  const refName =
    reg.lowScoreUntilRefAdded && cleanName.toLowerCase() === 'helen'
      ? reg.lowScoreUntilRefAdded.refName
      : variantLabel?.trim() || cleanName;

  // Teach the crop into Tournament Manager asset bundle
  tmAddAsset(group, cleanName, refName, cropDataUrl);

  // Ensure the region immediately matches the taught label if it wasn't Helen's preset
  if (!(reg.lowScoreUntilRefAdded && cleanName.toLowerCase() === 'helen')) {
    reg.requireAsset = { group, name: refName };
    reg.baseReading = cleanName;
    reg.baseScore = 0.96;
    reg.baseDetails = `${refName} 0.96 (cropped & synced via TM)`;
    reg.lowScoreUntilRefAdded = undefined;
  }

  store.teachTarget = null;
  addLog('tm', `[Teach to TM] Operator confirmed crop of ${sc.name}/${reg.id} as "${cleanName}" (${refName})`);
  emit();
}

export function setMockupVideo(src: string | null, name?: string) {
  store.videoSrc = src;
  store.videoName = name || (src ? 'Uploaded Gameplay Video' : 'Mockup Gameplay Reel (Built-in)');
  store.videoTime = src ? 0 : 357;
  store.videoDuration = src ? 0 : 820;
  store.videoPlaying = Boolean(src);
  bumpMonitorFeed();
  if (src) {
    store.settings.sourceMode = 'video';
    addLog('info', `Loaded mockup video footage: "${store.videoName}"`);
    notify(`Loaded video: ${store.videoName}`);
  } else {
    addLog('info', 'Switched to built-in Mockup Gameplay Reel');
    notify('Switched to built-in Mockup Reel');
  }
  emit();
}

export function tmAddAsset(group: AssetGroupId, name: string, refSpecial?: string, customImg?: string) {
  const displayName = (refSpecial || name).trim();
  if (!displayName) return;
  if (refSpecial && !store.tmExtraRefs.includes(refSpecial)) {
    store.tmExtraRefs.push(refSpecial);
  }
  const knownHero = HERO_PICK_NAMES.some(h => h.toLowerCase() === name.toLowerCase());
  const resolvedImg =
    customImg ||
    (group === 'pick' && knownHero
      ? heroPickImg(name)
      : group === 'ban' && knownHero
      ? heroBanImg(name)
      : itemImg(name));
  if (!hasTmAsset(group, displayName)) {
    store.tmAssets.unshift({
      id: `${group}:${displayName}:${Date.now()}`,
      group,
      name: displayName,
      img: resolvedImg,
      source: 'tm-added',
    });
  }
  store.tmLastSyncAt = nowTime();
  store.frameCount += 1;
  addLog('tm', `[TM Sync: reload_assets] Added ${group}/${displayName} from Tournament Manager (${store.tmAssets.length} refs)`);
  notify(`TM Sync: Added ${displayName} → Detection updated`);
  emit();
}

export function tmRemoveAsset(group: AssetGroupId, name: string) {
  store.tmAssets = store.tmAssets.filter(a => {
    if (a.group !== group) return true;
    const low = a.name.toLowerCase();
    return low !== name.toLowerCase() && !low.startsWith(name.toLowerCase() + ' (');
  });
  if (name === 'Helen') {
    store.tmExtraRefs = store.tmExtraRefs.filter(x => !x.startsWith('Helen'));
  }
  store.tmLastSyncAt = nowTime();
  store.frameCount += 1;
  addLog('warn', `[TM Sync: reload_assets] Removed ${group}/${name} in Tournament Manager (${store.tmAssets.length} refs)`);
  notify(`TM Sync: Removed ${name} → Detection updated`);
  emit();
}

export function tmResetAssets() {
  store.tmAssets = buildInitialTmAssets();
  store.tmExtraRefs = [];
  store.tmLastSyncAt = nowTime();
  addLog('tm', `[TM Sync: reload_assets] Restored all ${store.tmAssets.length} TM references`);
  notify('Tournament Manager asset catalog restored');
  emit();
}

export function resetAllDemo() {
  store.scenes = structuredClone(INITIAL_SCENES);
  store.settings = { ...INITIAL_SETTINGS };
  store.tmAssets = buildInitialTmAssets();
  store.tmExtraRefs = [];
  store.overrides = {};
  store.tmLink = 'linked';
  store.tmTournamentId = store.tournaments[0]!.id;
  store.tmOpenProfile = store.tournaments[0]!.profileName;
  store.editorSceneId = 'gameplay';
  store.editorSelectedId = 'blue1_hero';
  store.editorDirty = false;
  store.teachTarget = null;
  store.videoSrc = null;
  store.videoName = 'Mockup Gameplay Reel (Built-in)';
  store.videoPlaying = false;
  store.videoTime = 357;
  store.videoDuration = 820;
  store.frozenDuringEdit = false;
  store.frozenAt = null;
  store.frozenSceneName = null;
  store.frozenSnapshot = null;
  store.frozenScenesSnapshot = null;
  store.frozenVideoWasPlaying = false;
  store.frozenMonitorFrameSrc = null;
  store.frozenMonitorVideoSrc = null;
  store.frozenMonitorVideoTime = 0;
  store.frozenMonitorFrameLabel = null;
  store.useMonitorFrameInEditor = true;
  addLog('info', 'Reset prototype state to initial demo configuration');
  notify('Prototype reset to defaults');
  emit();
}

function buildLiveSnapshotJson() {
  const active = getEffectiveActiveScene();
  const resolved = active ? active.regions.map(r => evaluateRegion(r, active.id)) : [];
  const customObj: Record<string, string> = {};
  for (const sc of store.scenes) {
    for (const item of sc.regions.map(r => evaluateRegion(r, sc.id))) {
      if (item.region.output.startsWith('custom.') && (item.status === 'ok' || item.status === 'override')) {
        customObj[item.region.output.slice(7)] = item.reads;
      }
    }
  }
  const gp = store.scenes.find(s => s.id === 'gameplay')!;
  const gpResolved = gp.regions.map(r => evaluateRegion(r, gp.id));
  const sum = store.scenes.find(s => s.id === 'summary');
  const sumResolved = sum ? sum.regions.map(r => evaluateRegion(r, sum.id)) : [];
  const bp = store.scenes.find(s => s.id === 'banpick');
  const bpResolved = bp ? bp.regions.map(r => evaluateRegion(r, bp.id)) : [];

  const findReadFrom = (list: ResolvedRegion[], out: string) => {
    const f = list.find(x => x.region.output === out);
    return f && (f.status === 'ok' || f.status === 'override') ? f.reads : '';
  };

  const slots = [
    ...Array.from({ length: 5 }, (_, i) => ({ pid: i + 1, team: 'blue' as const, slot: `blue${i + 1}` })),
    ...Array.from({ length: 5 }, (_, i) => ({ pid: i + 6, team: 'red' as const, slot: `red${i + 1}` })),
  ];

  const players = slots.map(({ pid, team, slot }) => {
    const kdaRaw = findReadFrom(gpResolved, `player.${slot}.kda`);
    const parts = kdaRaw.split('/').map(s => parseInt(s.trim(), 10) || 0);
    const gold = parseInt(findReadFrom(gpResolved, `player.${slot}.gold`), 10) || 0;
    const respawnStr = findReadFrom(gpResolved, `player.${slot}.respawn`);
    const items = Array.from({ length: 6 }, (_, i) => {
      const it = findReadFrom(gpResolved, `player.${slot}.items.${i}`);
      return it || null;
    });
    return {
      player_id: pid,
      slot,
      team,
      hero: findReadFrom(gpResolved, `player.${slot}.hero`) || findReadFrom(bpResolved, `player.${slot}.hero`),
      kda: { kills: parts[0] ?? 0, deaths: parts[1] ?? 0, assists: parts[2] ?? 0 },
      gold,
      alive: !respawnStr,
      ...(respawnStr ? { respawn_timer: parseInt(respawnStr, 10) || 0 } : {}),
      items,
      rating: findReadFrom(sumResolved, `player.${slot}.rating`),
    };
  });

  const blueGold = players.filter(p => p.team === 'blue').reduce((a, p) => a + p.gold, 0);
  const redGold = players.filter(p => p.team === 'red').reduce((a, p) => a + p.gold, 0);

  return {
    match_id: store.matchId,
    phase: active ? active.phase : 'idle',
    scene: active ? active.name : '',
    scene_category: active ? active.category : null,
    tournament_manager_link: {
      status: store.tmLink,
      tournament: currentTournament().name,
      profile: store.tmOpenProfile,
      synced_refs: store.tmLink === 'unlinked' ? 0 : store.tmAssets.length,
      last_sync_at: store.tmLastSyncAt,
    },
    timestamp: new Date().toISOString(),
    duration_seconds: 405,
    banned_heroes: [
      findReadFrom(bpResolved, 'ban.blue1'),
      findReadFrom(bpResolved, 'ban.blue2'),
      findReadFrom(bpResolved, 'ban.blue3'),
      findReadFrom(bpResolved, 'ban.blue4'),
      findReadFrom(bpResolved, 'ban.red1'),
      findReadFrom(bpResolved, 'ban.red2'),
      findReadFrom(bpResolved, 'ban.red3'),
      findReadFrom(bpResolved, 'ban.red4'),
    ],
    active_scene_readings: resolved.map(x => ({
      id: x.region.id,
      output: x.region.output,
      reads: x.reads,
      score: x.score,
    })),
    players,
    team_summary: {
      blue: {
        kills: parseInt(findReadFrom(gpResolved, 'team.blue.kills'), 10) || 9,
        towers: parseInt(findReadFrom(gpResolved, 'team.blue.towers'), 10) || 1,
        gold: blueGold,
        result: findReadFrom(sumResolved, 'team.blue.result') || 'lose',
      },
      red: {
        kills: parseInt(findReadFrom(gpResolved, 'team.red.kills'), 10) || 6,
        towers: parseInt(findReadFrom(gpResolved, 'team.red.towers'), 10) || 2,
        gold: redGold,
        result: findReadFrom(sumResolved, 'team.red.result') || 'win',
      },
    },
    custom: customObj,
    detector: {
      name: 'rovdetect-redesign',
      version: '0.4.0',
      match_ms: store.detectMs,
    },
  };
}

export function buildSnapshotJson() {
  if (store.frozenDuringEdit && store.frozenSnapshot) {
    return store.frozenSnapshot;
  }
  return buildLiveSnapshotJson();
}
