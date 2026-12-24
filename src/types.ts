export type MainTab = 'monitor' | 'editor' | 'detected' | 'tm' | 'json' | 'log' | 'settings';

export type TmLinkState = 'linked' | 'unlinked' | 'mismatch';

export type AssetGroupId = 'pick' | 'ban' | 'item' | 'digits' | 'result';

export type EditorTool = 'select' | 'icon' | 'number' | 'text';

export interface TmAssetItem {
  id: string;
  group: AssetGroupId;
  name: string;
  img?: string;
  source: 'tm-default' | 'tm-added';
}

export interface TmTournament {
  id: string;
  name: string;
  profilePath: string;
  profileName: string;
  activeMatch: string;
}

export type RegionKind = 'Icon' | 'Number' | 'Text';

export interface RegionDef {
  id: string;
  kind: RegionKind;
  shape: 'circle' | 'rect';
  /** Percentage (0..100) on the 16:9 preview frame */
  x: number;
  y: number;
  w: number;
  h: number;
  output: string;
  assetGroup?: AssetGroupId;
  numberFormat?: 'int' | 'list' | 'text';
  ink?: 'auto' | 'red';
  ocrLang?: string;
  snapTo?: 'none' | 'drafted_team' | 'drafted' | 'heroes';
  ownMinScore?: number | null;
  visible?: boolean;
  locked?: boolean;
  layerGroup?: string;
  requireAsset?: { group: AssetGroupId; name: string };
  lowScoreUntilRefAdded?: {
    refName: string;
    lowScore: number;
    lowDetails: string;
    fixedScore: number;
    fixedDetails: string;
  };
  baseReading: string;
  baseScore: number;
  baseDetails: string;
  offset: string;
  rematched: boolean;
  isDeadOverlay?: boolean;
  isActiveDraft?: boolean;
}

export interface BoxRegion {
  x: number;
  y: number;
  w: number;
  h: number;
  visible?: boolean;
  locked?: boolean;
}

export interface SceneDef {
  id: string;
  name: string;
  category: 'default' | 'custom';
  phase: string;
  triggerType: 'Regions' | 'Image' | 'Text' | 'Never';
  triggerSummary: string;
  triggerWords?: string;
  minRegions?: number;
  acceptScore?: number;
  triggerBox?: BoxRegion;
  labelBox?: (BoxRegion & { bind: string }) | null;
  enabled: boolean;
  frameSrc: string;
  frameLabel: string;
  regions: RegionDef[];
}

export interface LogEntry {
  id: number;
  time: string;
  kind: 'info' | 'ok' | 'warn' | 'tm' | 'err';
  text: string;
}

export interface DetectSettings {
  sourceMode: 'video' | 'window';
  windowTitle: string;
  captureMethod: 'ScreenRegion' | 'BitBlt' | 'PrintWindow';
  gameAreaAuto: boolean;
  cropLeft: number;
  cropTop: number;
  cropRight: number;
  cropBottom: number;
  videoFile: string;
  speed: string;
  detectRate: string;
  acceptScore: number;
  acceptMargin: number;
  emptyDetail: number;
  glyphScore: number;
  confirmSamples: number;
  unknownConfirmSamples: number;
  changeThreshold: number;
  searchStep: number;
  threads: number;
}
