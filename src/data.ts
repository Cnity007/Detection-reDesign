import type { AssetGroupId, DetectSettings, SceneDef, TmAssetItem, TmTournament } from './types';

export const INITIAL_TOURNAMENTS: TmTournament[] = [
  {
    id: 'nrel-2026',
    name: 'NREL RoV Pro Cup 2026',
    profilePath: 'C:\\Users\\nrel\\Documents\\NREL Tournaments\\NREL RoV Pro Cup 2026\\detect_profile.json',
    profileName: 'rov_pro_cup_v2.json',
    activeMatch: 'CMUA vs NREL · Game 2 · BO3',
  },
  {
    id: 'uni-cup',
    name: 'University Esports Championship',
    profilePath: 'C:\\Users\\nrel\\Documents\\NREL Tournaments\\Uni Cup\\project.json',
    profileName: 'uni_cup_720p.json',
    activeMatch: 'CU vs TU · Game 1 · BO3',
  },
];

export const ASSET_GROUP_META: { id: AssetGroupId; label: string; size: string; kind: string }[] = [
  { id: 'pick', label: 'Hero portraits (pick)', size: '45 × 45', kind: 'Pictures' },
  { id: 'ban', label: 'Hero portraits (ban)', size: '30 × 30', kind: 'Pictures' },
  { id: 'item', label: 'Items', size: '32 × 32', kind: 'Pictures' },
  { id: 'digits', label: 'Digits (game font)', size: '24 px', kind: 'Digit font' },
  { id: 'result', label: 'Win / lose (MVP badge)', size: '24 × 24', kind: 'Pictures' },
];

export const HERO_PICK_NAMES = [
  'Airi', 'Aleister', 'Alice', 'Allain', 'Amily', 'Annette', 'Aoi', 'Arduin', 'Arum', 'Aya',
  'Azzen Ka', 'Bijan', 'Billow', 'Biron', 'Bright', 'Butterfly', 'Capheny', 'Diao chan', 'Dirak',
  'Dolia', 'Edras', 'Elsu', 'Enzo', 'Erin', 'Errol', 'Evita', 'Fennik', 'Florentino', 'Gildur',
  'Grakk', 'Hayate', 'Heino', 'Helen', 'Iggy', 'Ilumia', 'Keera', 'Kil Groth', 'Kriknak', 'Krixi',
  'Lauriel', 'Laville', 'Liliana', 'Lorion', 'Lu bu', 'Maloch', 'Marja', 'Ming', 'Murad',
  'Nakroth', 'Natalya', 'Omen', 'Paine', 'Preyta', 'Qi', 'Raz', 'Richter', 'Rouie', 'Ryoma',
  'Sinestrea', 'Stuart', 'Superman', 'Taara', 'Tamyn', 'Teeri', 'Tel Annas', 'Thane', 'The Flash',
  'Thorne', 'Toro', 'Tulen', 'Valhein', 'Veera', 'Veres', 'Violet', 'Wiro', 'Wukong', 'Xeniel',
  'Yan', 'Yena', 'Yorn', 'Yue', 'Zanis', 'Zata', 'Zephys', 'Zill', 'Zip', 'Zuka',
];

const ITEM_FILE_MAP: Record<string, string> = {
  Mother_Earth_Barrier: 'Mother_Earth_Barrier.png',
  Boots_of_speed: 'Boots_of_speed.png',
  Gladiatior_Gauntlets: 'Gladiatior_Gauntlets.png',
  Flashy_boots: 'Flashy_boots.png',
  Berith_Agony: 'Berith_Agony.png',
  Spell_Tome: 'Spell_Tome.png',
  Rankbreaker: 'Rankbreaker.png',
  Gilded_greaves: 'Gilded_greaves.png',
  Ring_of_Vitality: 'Ring_of_Vitality.png',
  Gnoll_cleaver: 'Gnoll_cleaver.png',
  Sonic_boots: 'Sonic_boots.png',
  Platinum_gauntlets: 'Platinum_gauntlets.png',
  Talisman_of_strength: 'Talisman_of_strength.png',
  Arctic_Orb: 'Arctic_Orb.png',
  War_boots: 'War_boots.png',
  Astral_Spear: 'Astral_Spear.png',
  Gloves: 'Gloves.png',
  Cleaving_claymore: 'Cleaving_claymore.png',
  WildFire_Barrier: 'WildFire_Barrier.png',
  Newitem2: 'Newitem2.png',
  Boomstick: 'Boomstick.png',
  Frost_Hammer: 'Frost_Hammer.png',
  Short_Sword: 'Short_Sword.png',
  Magic_Ring: 'Magic_Ring.png',
  Light_Armor: 'Light_Armor.png',
  Zweihander: 'Zweihander.png',
};

export function itemImg(name: string): string | undefined {
  const f = ITEM_FILE_MAP[name];
  return f ? `./asset/item/${f}` : undefined;
}

export function heroPickImg(name: string): string {
  if (name === 'Evita') return './asset/pick/Evita.png';
  return `./asset/pick/${encodeURIComponent(name)}.jpg`;
}

export function heroBanImg(name: string): string {
  return `./asset/ban/${encodeURIComponent(name)}.jpg`;
}

export function buildInitialTmAssets(): TmAssetItem[] {
  const items: TmAssetItem[] = [];
  for (const h of HERO_PICK_NAMES) {
    items.push({ id: `pick:${h}`, group: 'pick', name: h, img: heroPickImg(h), source: 'tm-default' });
    items.push({ id: `ban:${h}`, group: 'ban', name: h, img: heroBanImg(h), source: 'tm-default' });
  }
  for (const it of Object.keys(ITEM_FILE_MAP)) {
    items.push({ id: `item:${it}`, group: 'item', name: it, img: itemImg(it), source: 'tm-default' });
  }
  for (const d of ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '/', ':', '.']) {
    items.push({ id: `digits:${d}`, group: 'digits', name: `glyph '${d}'`, source: 'tm-default' });
  }
  items.push({ id: 'result:win', group: 'result', name: 'win (Gold MVP)', source: 'tm-default' });
  items.push({ id: 'result:lose', group: 'result', name: 'lose (Silver MVP)', source: 'tm-default' });
  return items;
}

export const INITIAL_SETTINGS: DetectSettings = {
  sourceMode: 'window',
  windowTitle: 'SCREEN 720p · PrintWindow',
  captureMethod: 'PrintWindow',
  gameAreaAuto: true,
  cropLeft: 0,
  cropTop: 0,
  cropRight: 0,
  cropBottom: 0,
  videoFile: 'Rov_Match_2_720p.mp4',
  speed: '1x',
  detectRate: '2/s',
  acceptScore: 0.45,
  acceptMargin: 0.04,
  emptyDetail: 6.0,
  glyphScore: 0.6,
  confirmSamples: 2,
  unknownConfirmSamples: 6,
  changeThreshold: 2.0,
  searchStep: 3.0,
  threads: 4,
};

export const INITIAL_SCENES: SceneDef[] = [
  {
    id: 'banpick',
    name: 'Ban / Pick',
    category: 'default',
    phase: 'banpick',
    triggerType: 'Regions',
    triggerSummary: '14 of 18 recognised',
    minRegions: 10,
    acceptScore: 0.75,
    triggerBox: undefined,
    labelBox: { x: 50, y: 4.5, w: 12, h: 4.5, bind: 'draft.action', visible: true },
    enabled: true,
    frameSrc: './asset/frames/banpick.png',
    frameLabel: 'Draft Screen (1280×720)',
    regions: [
      { id: 'draft_timer', kind: 'Number', shape: 'rect', layerGroup: 'Draft Header', visible: true, x: 50, y: 8.8, w: 6.2, h: 5.5, output: 'draft.seconds_remaining', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '41', baseScore: 0.91, baseDetails: 'digits 0.91', offset: '0,0', rematched: true },
      { id: 'ban_blue1', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 2.6, y: 4.8, w: 3.2, h: 5.6, output: 'ban.blue1', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Florentino' }, baseReading: 'Florentino', baseScore: 0.89, baseDetails: 'Florentino 0.89 | Elsu 0.52', offset: '0,0', rematched: false },
      { id: 'ban_blue2', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 6.4, y: 4.8, w: 3.2, h: 5.6, output: 'ban.blue2', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Elsu' }, baseReading: 'Elsu', baseScore: 0.87, baseDetails: 'Elsu 0.87 | Hayate 0.44', offset: '0,0', rematched: false },
      { id: 'ban_blue3', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 10.2, y: 4.8, w: 3.2, h: 5.6, output: 'ban.blue3', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Keera' }, baseReading: 'Keera', baseScore: 0.91, baseDetails: 'Keera 0.91 | Aoi 0.49', offset: '0,0', rematched: false },
      { id: 'ban_blue4', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 14.0, y: 4.8, w: 3.2, h: 5.6, output: 'ban.blue4', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Aya' }, baseReading: 'Aya', baseScore: 0.93, baseDetails: 'Aya 0.93 | Alice 0.48', offset: '0,0', rematched: false },
      { id: 'ban_red1', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 97.4, y: 4.8, w: 3.2, h: 5.6, output: 'ban.red1', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Aoi' }, baseReading: 'Aoi', baseScore: 0.90, baseDetails: 'Aoi 0.90 | Nakroth 0.51', offset: '0,0', rematched: false },
      { id: 'ban_red2', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 93.6, y: 4.8, w: 3.2, h: 5.6, output: 'ban.red2', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Dolia' }, baseReading: 'Dolia', baseScore: 0.88, baseDetails: 'Dolia 0.88 | Helen 0.44', offset: '0,0', rematched: false },
      { id: 'ban_red3', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 89.8, y: 4.8, w: 3.2, h: 5.6, output: 'ban.red3', assetGroup: 'ban', baseReading: 'empty', baseScore: 0.96, baseDetails: '__empty_ban 0.96', offset: '0,0', rematched: false },
      { id: 'ban_red4', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 86.0, y: 4.8, w: 3.2, h: 5.6, output: 'ban.red4', assetGroup: 'ban', baseReading: 'empty', baseScore: 0.96, baseDetails: '__empty_ban 0.96', offset: '0,0', rematched: false },
      { id: 'blue1', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.1, y: 17.5, w: 4.4, h: 7.8, output: 'player.blue1.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Aya' }, baseReading: 'Aya', baseScore: 0.95, baseDetails: 'Aya 0.95 | Annette 0.49', offset: '0,0', rematched: false },
      { id: 'blue2', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.1, y: 31.0, w: 4.4, h: 7.8, output: 'player.blue2.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Zata' }, baseReading: 'Zata', baseScore: 0.93, baseDetails: 'Zata 0.93 | Raz 0.45', offset: '0,0', rematched: false },
      { id: 'blue3', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.1, y: 44.5, w: 4.4, h: 7.8, output: 'player.blue3.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Violet' }, baseReading: 'Violet', baseScore: 0.94, baseDetails: 'Violet 0.94 | Capheny 0.47', offset: '0,0', rematched: false },
      { id: 'blue4', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 13.4, y: 58.0, w: 4.4, h: 7.8, output: 'player.blue4.hero', assetGroup: 'pick', baseReading: 'empty', baseScore: 0.92, baseDetails: 'active shift +44px (hovering)', offset: '44,0', rematched: true, isActiveDraft: true },
      { id: 'blue5', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.1, y: 71.5, w: 4.4, h: 7.8, output: 'player.blue5.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Kil Groth' }, baseReading: 'Kil Groth', baseScore: 0.92, baseDetails: 'Kil Groth 0.92 | Omen 0.44', offset: '0,0', rematched: false },
      { id: 'red1', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 17.5, w: 4.4, h: 7.8, output: 'player.red1.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Murad' }, baseReading: 'Murad', baseScore: 0.91, baseDetails: 'Murad 0.91 | Nakroth 0.50', offset: '0,0', rematched: false },
      { id: 'red2', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 31.0, w: 4.4, h: 7.8, output: 'player.red2.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Errol' }, baseReading: 'Errol', baseScore: 0.92, baseDetails: 'Errol 0.92 | Richter 0.45', offset: '0,0', rematched: false },
      { id: 'red3', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 44.5, w: 4.4, h: 7.8, output: 'player.red3.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Yorn' }, baseReading: 'Yorn', baseScore: 0.95, baseDetails: 'Yorn 0.95 | Tel Annas 0.48', offset: '0,0', rematched: false },
      { id: 'red4', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 58.0, w: 4.4, h: 7.8, output: 'player.red4.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Veres' }, baseReading: 'Veres', baseScore: 0.93, baseDetails: 'Veres 0.93 | Qi 0.46', offset: '0,0', rematched: false },
      { id: 'red5', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 71.5, w: 4.4, h: 7.8, output: 'player.red5.hero', assetGroup: 'pick', baseReading: 'empty', baseScore: 0.94, baseDetails: '__empty_pick_red 0.94', offset: '0,0', rematched: false },
    ],
  },
  {
    id: 'gameplay',
    name: 'Gameplay (Battle Stats)',
    category: 'default',
    phase: 'gameplay',
    triggerType: 'Image',
    triggerSummary: '0.93 (battle_stats)',
    acceptScore: 0.75,
    triggerBox: { x: 11.8, y: 15.2, w: 12.0, h: 4.6, visible: true },
    labelBox: null,
    enabled: true,
    frameSrc: './asset/frames/gameplay.png',
    frameLabel: 'Gameplay Battle Stats (720p)',
    regions: [
      { id: 'clock', kind: 'Number', shape: 'rect', layerGroup: 'Match HUD', visible: true, x: 50.0, y: 4.8, w: 4.5, h: 3.2, output: 'match.time', assetGroup: 'digits', numberFormat: 'text', ink: 'auto', baseReading: '05:57', baseScore: 0.91, baseDetails: 'digits 0.91', offset: '0,0', rematched: true },
      { id: 'blue_kills', kind: 'Number', shape: 'rect', layerGroup: 'Match HUD', visible: true, x: 46.5, y: 8.6, w: 2.8, h: 4.5, output: 'team.blue.kills', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '7', baseScore: 0.95, baseDetails: 'digits 0.95', offset: '0,0', rematched: false },
      { id: 'red_kills', kind: 'Number', shape: 'rect', layerGroup: 'Match HUD', visible: true, x: 53.5, y: 8.6, w: 2.8, h: 4.5, output: 'team.red.kills', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '6', baseScore: 0.94, baseDetails: 'digits 0.94', offset: '0,0', rematched: false },

      {
        id: 'blue1_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.7, y: 35.6, w: 4.6, h: 8.2,
        output: 'player.blue1.hero', assetGroup: 'pick',
        requireAsset: { group: 'pick', name: 'Helen' },
        lowScoreUntilRefAdded: {
          refName: 'Helen (720p)',
          lowScore: 0.49,
          lowDetails: 'detail 19.8 Helen 0.49 | Ryoma 0.46 | Wiro 0.44 (margin 0.03 < 0.04)',
          fixedScore: 0.96,
          fixedDetails: 'Helen 0.96 | Ryoma 0.46 | Wiro 0.44',
        },
        baseReading: '?', baseScore: 0.49, baseDetails: 'detail 19.8 Helen 0.49 | Ryoma 0.46 | Wiro 0.44', offset: '3,3', rematched: false,
      },
      { id: 'blue1_kda', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 33.0, y: 32.5, w: 9.8, h: 3.6, output: 'player.blue1.kda', assetGroup: 'digits', numberFormat: 'list', ink: 'auto', baseReading: '0/0/2', baseScore: 0.89, baseDetails: 'digits 0.89', offset: '0,0', rematched: false },
      { id: 'blue1_gold', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 44.8, y: 32.5, w: 5.5, h: 3.6, output: 'player.blue1.gold', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '2570', baseScore: 0.92, baseDetails: 'digits 0.92', offset: '0,0', rematched: true },
      { id: 'blue1_item1', kind: 'Icon', shape: 'rect', layerGroup: 'Blue Items', visible: true, x: 25.4, y: 37.8, w: 2.9, h: 5.2, output: 'player.blue1.items.0', assetGroup: 'item', requireAsset: { group: 'item', name: 'Mother_Earth_Barrier' }, baseReading: 'Mother_Earth_Barrier', baseScore: 0.91, baseDetails: 'Mother_Earth_Barrier 0.91', offset: '0,0', rematched: false },
      { id: 'blue1_item2', kind: 'Icon', shape: 'rect', layerGroup: 'Blue Items', visible: true, x: 29.0, y: 37.8, w: 2.9, h: 5.2, output: 'player.blue1.items.1', assetGroup: 'item', requireAsset: { group: 'item', name: 'Boots_of_speed' }, baseReading: 'Boots_of_speed', baseScore: 0.89, baseDetails: 'Boots_of_speed 0.89', offset: '0,0', rematched: false },

      { id: 'blue2_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.7, y: 47.0, w: 4.6, h: 8.2, output: 'player.blue2.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Zata' }, baseReading: 'Zata', baseScore: 0.91, baseDetails: 'Zata 0.91 | Raz 0.43', offset: '0,0', rematched: false },
      { id: 'blue2_kda', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 33.0, y: 44.0, w: 9.8, h: 3.6, output: 'player.blue2.kda', assetGroup: 'digits', numberFormat: 'list', ink: 'auto', baseReading: '2/2/0', baseScore: 0.93, baseDetails: 'digits 0.93', offset: '0,0', rematched: false },
      { id: 'blue2_gold', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 44.8, y: 44.0, w: 5.5, h: 3.6, output: 'player.blue2.gold', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '2942', baseScore: 0.94, baseDetails: 'digits 0.94', offset: '0,0', rematched: true },

      { id: 'blue3_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.7, y: 58.6, w: 4.6, h: 8.2, output: 'player.blue3.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Richter' }, baseReading: '?', baseScore: 0.31, baseDetails: 'dead portrait covered by respawn timer (cached row_hero)', offset: '0,0', rematched: true, isDeadOverlay: true },
      { id: 'blue3_respawn', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 11.7, y: 58.6, w: 3.5, h: 4.4, output: 'player.blue3.respawn', assetGroup: 'digits', numberFormat: 'int', ink: 'red', baseReading: '21', baseScore: 0.88, baseDetails: 'Ink::Red 0.88', offset: '0,0', rematched: true, isDeadOverlay: true },
      { id: 'blue3_kda', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 33.0, y: 55.6, w: 9.8, h: 3.6, output: 'player.blue3.kda', assetGroup: 'digits', numberFormat: 'list', ink: 'auto', baseReading: '3/2/1', baseScore: 0.91, baseDetails: 'digits 0.91', offset: '0,0', rematched: false },
      { id: 'blue3_gold', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 44.8, y: 55.6, w: 5.5, h: 3.6, output: 'player.blue3.gold', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '4005', baseScore: 0.93, baseDetails: 'digits 0.93', offset: '0,0', rematched: true },

      { id: 'blue4_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.7, y: 70.2, w: 4.6, h: 8.2, output: 'player.blue4.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Florentino' }, baseReading: 'Florentino', baseScore: 0.94, baseDetails: 'Florentino 0.94 | Yena 0.48', offset: '0,0', rematched: false },
      { id: 'blue4_kda', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 33.0, y: 67.2, w: 9.8, h: 3.6, output: 'player.blue4.kda', assetGroup: 'digits', numberFormat: 'list', ink: 'auto', baseReading: '1/0/1', baseScore: 0.94, baseDetails: 'digits 0.94', offset: '0,0', rematched: false },
      { id: 'blue4_gold', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 44.8, y: 67.2, w: 5.5, h: 3.6, output: 'player.blue4.gold', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '3346', baseScore: 0.92, baseDetails: 'digits 0.92', offset: '0,0', rematched: true },

      { id: 'blue5_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.7, y: 81.8, w: 4.6, h: 8.2, output: 'player.blue5.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Violet' }, baseReading: 'Violet', baseScore: 0.92, baseDetails: 'Violet 0.92 | Tel Annas 0.44', offset: '0,0', rematched: false },
      { id: 'blue5_kda', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 33.0, y: 78.8, w: 9.8, h: 3.6, output: 'player.blue5.kda', assetGroup: 'digits', numberFormat: 'list', ink: 'auto', baseReading: '1/2/0', baseScore: 0.91, baseDetails: 'digits 0.91', offset: '0,0', rematched: false },
      { id: 'blue5_gold', kind: 'Number', shape: 'rect', layerGroup: 'Blue Team', visible: true, x: 44.8, y: 78.8, w: 5.5, h: 3.6, output: 'player.blue5.gold', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '3482', baseScore: 0.93, baseDetails: 'digits 0.93', offset: '0,0', rematched: true },

      { id: 'red1_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 56.0, y: 35.6, w: 4.6, h: 8.2, output: 'player.red1.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Aya' }, baseReading: 'Aya', baseScore: 0.95, baseDetails: 'Aya 0.95 | Helen 0.41', offset: '0,0', rematched: false },
      { id: 'red1_kda', kind: 'Number', shape: 'rect', layerGroup: 'Red Team', visible: true, x: 77.2, y: 32.5, w: 9.8, h: 3.6, output: 'player.red1.kda', assetGroup: 'digits', numberFormat: 'list', ink: 'auto', baseReading: '0/1/3', baseScore: 0.92, baseDetails: 'digits 0.92', offset: '0,0', rematched: false },
      { id: 'red1_gold', kind: 'Number', shape: 'rect', layerGroup: 'Red Team', visible: true, x: 85.8, y: 32.5, w: 5.5, h: 3.6, output: 'player.red1.gold', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '2822', baseScore: 0.94, baseDetails: 'digits 0.94', offset: '0,0', rematched: true },

      { id: 'red2_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 56.0, y: 47.0, w: 4.6, h: 8.2, output: 'player.red2.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Valhein' }, baseReading: 'Valhein', baseScore: 0.93, baseDetails: 'Valhein 0.93 | Thorne 0.44', offset: '0,0', rematched: false },
      { id: 'red2_kda', kind: 'Number', shape: 'rect', layerGroup: 'Red Team', visible: true, x: 77.2, y: 44.0, w: 9.8, h: 3.6, output: 'player.red2.kda', assetGroup: 'digits', numberFormat: 'list', ink: 'auto', baseReading: '5/1/0', baseScore: 0.95, baseDetails: 'digits 0.95', offset: '0,0', rematched: false },
      { id: 'red2_gold', kind: 'Number', shape: 'rect', layerGroup: 'Red Team', visible: true, x: 85.8, y: 44.0, w: 5.5, h: 3.6, output: 'player.red2.gold', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '3904', baseScore: 0.94, baseDetails: 'digits 0.94', offset: '0,0', rematched: true },

      { id: 'red3_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 56.0, y: 58.6, w: 4.6, h: 8.2, output: 'player.red3.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Annette' }, baseReading: 'Annette', baseScore: 0.91, baseDetails: 'Annette 0.91 | Ishar 0.46', offset: '0,0', rematched: false },
      { id: 'red4_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 56.0, y: 70.2, w: 4.6, h: 8.2, output: 'player.red4.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Yan' }, baseReading: 'Yan', baseScore: 0.92, baseDetails: 'Yan 0.92 | Airi 0.45', offset: '0,0', rematched: false },
      { id: 'red5_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 56.0, y: 81.8, w: 4.6, h: 8.2, output: 'player.red5.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Marja' }, baseReading: 'Marja', baseScore: 0.90, baseDetails: 'Marja 0.90 | Lorion 0.47', offset: '0,0', rematched: false },
    ],
  },
  {
    id: 'summary',
    name: 'Summary',
    category: 'default',
    phase: 'summary',
    triggerType: 'Image',
    triggerSummary: '0.91 (summary_tab)',
    acceptScore: 0.75,
    triggerBox: { x: 8.0, y: 9.0, w: 12.0, h: 4.5, visible: true },
    labelBox: null,
    enabled: true,
    frameSrc: './asset/frames/summary.png',
    frameLabel: 'Post-Match Summary',
    regions: [
      { id: 'blue1_hero', kind: 'Text', shape: 'rect', layerGroup: 'Blue Summary', visible: true, x: 4.2, y: 31.0, w: 7.2, h: 3.6, output: 'player.blue1.hero', ocrLang: 'en-US', snapTo: 'drafted_team', baseReading: 'Ryoma', baseScore: 0.95, baseDetails: 'OCR: "Ryoma" (snap: drafted_team)', offset: '0,0', rematched: true },
      { id: 'blue1_rating', kind: 'Number', shape: 'rect', layerGroup: 'Blue Summary', visible: true, x: 14.2, y: 26.2, w: 4.4, h: 4.8, output: 'player.blue1.rating', assetGroup: 'digits', numberFormat: 'text', ink: 'auto', baseReading: '3.7', baseScore: 0.92, baseDetails: 'digits 0.92', offset: '0,0', rematched: true },
      { id: 'blue3_result', kind: 'Icon', shape: 'rect', layerGroup: 'MVP Badges', visible: true, x: 4.2, y: 52.0, w: 4.2, h: 4.0, output: 'team.blue.result', assetGroup: 'result', requireAsset: { group: 'result', name: 'lose (Silver MVP)' }, baseReading: 'lose', baseScore: 0.89, baseDetails: 'lose 0.89 | win 0.28', offset: '0,0', rematched: true },
      { id: 'red1_hero', kind: 'Text', shape: 'rect', layerGroup: 'Red Summary', visible: true, x: 54.0, y: 31.0, w: 7.2, h: 3.6, output: 'player.red1.hero', ocrLang: 'en-US', snapTo: 'drafted_team', baseReading: 'Heino', baseScore: 0.92, baseDetails: 'OCR: "Heino" (snap: drafted_team)', offset: '0,0', rematched: true },
      { id: 'red1_rating', kind: 'Number', shape: 'rect', layerGroup: 'Red Summary', visible: true, x: 64.0, y: 26.2, w: 4.4, h: 4.8, output: 'player.red1.rating', assetGroup: 'digits', numberFormat: 'text', ink: 'auto', baseReading: '11.4', baseScore: 0.93, baseDetails: 'digits 0.93', offset: '0,0', rematched: true },
      { id: 'red3_result', kind: 'Icon', shape: 'rect', layerGroup: 'MVP Badges', visible: true, x: 54.0, y: 52.0, w: 4.2, h: 4.0, output: 'team.red.result', assetGroup: 'result', requireAsset: { group: 'result', name: 'win (Gold MVP)' }, baseReading: 'win', baseScore: 0.93, baseDetails: 'win 0.93 | lose 0.24', offset: '0,0', rematched: true },
    ],
  },
  {
    id: 'custom_objectives',
    name: 'Objective & Tower HUD',
    category: 'custom',
    phase: 'gameplay_hud',
    triggerType: 'Text',
    triggerSummary: '1.00 (OCR "05:57")',
    triggerWords: '05:57',
    triggerBox: { x: 50.0, y: 4.8, w: 6.0, h: 4.0, visible: true },
    labelBox: null,
    enabled: true,
    frameSrc: './asset/frames/gameplay.png',
    frameLabel: 'Custom HUD Overlay Regions',
    regions: [
      { id: 'blue_towers', kind: 'Number', shape: 'rect', layerGroup: 'Objectives', visible: true, x: 38.2, y: 4.6, w: 2.2, h: 3.0, output: 'custom.blue_towers', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '1', baseScore: 0.94, baseDetails: 'digits 0.94', offset: '0,0', rematched: true },
      { id: 'red_towers', kind: 'Number', shape: 'rect', layerGroup: 'Objectives', visible: true, x: 61.5, y: 4.6, w: 2.2, h: 3.0, output: 'custom.red_towers', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '1', baseScore: 0.95, baseDetails: 'digits 0.95', offset: '0,0', rematched: true },
      { id: 'blue_dragon', kind: 'Number', shape: 'rect', layerGroup: 'Objectives', visible: true, x: 33.4, y: 4.6, w: 2.2, h: 3.0, output: 'custom.blue_dragons', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '1', baseScore: 0.91, baseDetails: 'digits 0.91', offset: '0,0', rematched: true },
      { id: 'red_slayer', kind: 'Number', shape: 'rect', layerGroup: 'Objectives', visible: true, x: 66.4, y: 4.6, w: 2.2, h: 3.0, output: 'custom.red_slayers', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '1', baseScore: 0.90, baseDetails: 'digits 0.90', offset: '0,0', rematched: true },
    ],
  },
  {
    id: 'custom_caster_bar',
    name: 'Broadcast Lobby & Caster Banner',
    category: 'custom',
    phase: 'lobby',
    triggerType: 'Never',
    triggerSummary: 'Manual / Custom',
    triggerBox: undefined,
    labelBox: null,
    enabled: true,
    frameSrc: './asset/frames/banpick.png',
    frameLabel: 'Custom Added Scene (Lobby)',
    regions: [
      { id: 'lobby_title', kind: 'Text', shape: 'rect', layerGroup: 'Banner', visible: true, x: 50.0, y: 82.0, w: 26.0, h: 5.0, output: 'custom.lobby_banner', ocrLang: 'en-US', snapTo: 'none', baseReading: 'Grand Finals BO3', baseScore: 0.98, baseDetails: 'OCR: "Grand Finals BO3"', offset: '0,0', rematched: true },
      { id: 'featured_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Banner', visible: true, x: 11.1, y: 17.5, w: 4.4, h: 7.8, output: 'custom.featured_hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Aya' }, baseReading: 'Aya', baseScore: 0.95, baseDetails: 'Aya 0.95', offset: '0,0', rematched: false },
    ],
  },
];
