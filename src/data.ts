import type { AssetGroupId, DetectSettings, RegionDef, SceneDef, TmAssetItem, TmTournament } from './types';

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
  'Lauriel', 'Laville', 'Liliana', 'Lorion', 'Lu bu', 'Maloch', 'Marja', 'Ming', 'Mortos', 'Murad',
  'Nakroth', 'Natalya', 'Omen', 'Paine', 'Preyta', 'Qi', 'Raz', 'Richter', 'Rouie', 'Ryoma',
  'Sinestrea', 'Stuart', 'Superman', 'Taara', 'Tamyn', 'Teeri', 'Tel Annas', 'Thane', 'The Flash',
  'Thorne', 'Toro', 'Tulen', 'Valhein', 'Veera', 'Veres', 'Violet', 'Wiro', 'Wukong', 'Xeniel',
  'Yan', 'Yena', 'Yorn', 'Yue', 'Zanis', 'Zata', 'Zephys', 'Zill', 'Zip', 'Zuka',
];

const ITEM_FILE_MAP: Record<string, string> = {
  Mother_Earth_Barrier: 'Mother_Earth_Barrier.png',
  Mother_Earth_Accelerate: 'Mother_Earth_Accelerate.png',
  Boots_of_speed: 'Boots_of_speed.png',
  Gladiatior_Gauntlets: 'Gladiatior_Gauntlets.png',
  Flashy_boots: 'Flashy_boots.png',
  Enchanted_kicks: 'Enchanted_kicks.png',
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
  Shuriken: 'Shuriken.png',
  Chainhammer: 'Chainhammer.png',
  Loki_s_curse: 'Loki_s_curse.png',
  Soulreaver: 'Soulreaver.png',
  Evil_Secrets: 'Evil_Secrets.png',
  Fafnir_s_talon: 'Fafnir_s_talon.png',
  Curse_of_death: 'Curse_of_death.png',
};

export function itemImg(name: string): string | undefined {
  const f = ITEM_FILE_MAP[name];
  return f ? `./asset/item/${f}` : undefined;
}

export function heroPickImg(name: string): string {
  const n = name === 'Arthur' ? 'Mortos' : name;
  if (n === 'Evita') return './asset/pick/Evita.png';
  return `./asset/pick/${encodeURIComponent(n)}.jpg`;
}

export function heroBanImg(name: string): string {
  const n = name === 'Arthur' ? 'Mortos' : name;
  if (n === 'Evita') return './asset/ban/Evita.png';
  return `./asset/ban/${encodeURIComponent(n)}.jpg`;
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

interface GameplayRowSpec {
  slot: string;
  side: 'blue' | 'red';
  rowIdx: number;
  hero: string;
  kda: string;
  gold: string;
  respawn: string;
  items: [string, string, string, string, string, string];
  isHelenDemo?: boolean;
}

const GAMEPLAY_ROW_SPECS: GameplayRowSpec[] = [
  // Blue Team (rows 0..4)
  {
    slot: 'blue1',
    side: 'blue',
    rowIdx: 0,
    hero: 'Helen',
    kda: '0 / 0 / 6',
    gold: '3210',
    respawn: 'empty',
    items: ['Mother_Earth_Accelerate', 'Boots_of_speed', 'Spell_Tome', 'empty', 'empty', 'empty'],
    isHelenDemo: true,
  },
  {
    slot: 'blue2',
    side: 'blue',
    rowIdx: 1,
    hero: 'Fennik',
    kda: '0 / 2 / 6',
    gold: '3964',
    respawn: '25',
    items: ['War_boots', 'Astral_Spear', 'Shuriken', 'Chainhammer', 'empty', 'empty'],
  },
  {
    slot: 'blue3',
    side: 'blue',
    rowIdx: 2,
    hero: 'Veera',
    kda: '3 / 2 / 2',
    gold: '3191',
    respawn: 'empty',
    items: ['Loki_s_curse', 'Enchanted_kicks', 'Spell_Tome', 'Spell_Tome', 'empty', 'empty'],
  },
  {
    slot: 'blue4',
    side: 'blue',
    rowIdx: 3,
    hero: 'Keera',
    kda: '5 / 1 / 2',
    gold: '4621',
    respawn: '17',
    items: ['Soulreaver', 'Sonic_boots', 'Rankbreaker', 'empty', 'empty', 'empty'],
  },
  {
    slot: 'blue5',
    side: 'blue',
    rowIdx: 4,
    hero: 'Yan',
    kda: '1 / 1 / 3',
    gold: '3706',
    respawn: '28',
    items: ['Gilded_greaves', 'Boomstick', 'Evil_Secrets', 'Cleaving_claymore', 'Magic_Ring', 'Ring_of_Vitality'],
  },

  // Red Team (rows 0..4)
  {
    slot: 'red1',
    side: 'red',
    rowIdx: 0,
    hero: 'Ilumia',
    kda: '1 / 1 / 1',
    gold: '3677',
    respawn: 'empty',
    items: ['Flashy_boots', 'Berith_Agony', 'Arctic_Orb', 'Spell_Tome', 'empty', 'empty'],
  },
  {
    slot: 'red2',
    side: 'red',
    rowIdx: 1,
    hero: 'Mortos',
    kda: '0 / 2 / 3',
    gold: '3157',
    respawn: 'empty',
    items: ['Mother_Earth_Barrier', 'Boots_of_speed', 'Talisman_of_strength', 'Light_Armor', 'empty', 'empty'],
  },
  {
    slot: 'red3',
    side: 'red',
    rowIdx: 2,
    hero: 'Hayate',
    kda: '2 / 2 / 0',
    gold: '4310',
    respawn: 'empty',
    items: ['War_boots', 'Fafnir_s_talon', 'Shuriken', 'Ring_of_Vitality', 'empty', 'empty'],
  },
  {
    slot: 'red4',
    side: 'red',
    rowIdx: 3,
    hero: 'Edras',
    kda: '2 / 3 / 0',
    gold: '3985',
    respawn: 'empty',
    items: ['Curse_of_death', 'Gilded_greaves', 'Magic_Ring', 'Short_Sword', 'Ring_of_Vitality', 'empty'],
  },
  {
    slot: 'red5',
    side: 'red',
    rowIdx: 4,
    hero: 'Aoi',
    kda: '1 / 1 / 2',
    gold: '3974',
    respawn: 'empty',
    items: ['Curse_of_death', 'Gilded_greaves', 'Evil_Secrets', 'Short_Sword', 'empty', 'empty'],
  },
];

function buildGameplayRegions(): RegionDef[] {
  const out: RegionDef[] = [
    { id: 'clock', kind: 'Number', shape: 'rect', layerGroup: 'Match HUD', visible: true, x: 50.0, y: 2.3, w: 4.0, h: 2.8, output: 'match.time', assetGroup: 'digits', numberFormat: 'text', ink: 'auto', baseReading: '06:45', baseScore: 0.93, baseDetails: 'digits 0.93', offset: '0,0', rematched: true },
    { id: 'blue_kills', kind: 'Number', shape: 'rect', layerGroup: 'Match HUD', visible: true, x: 47.2, y: 6.2, w: 2.5, h: 3.8, output: 'team.blue.kills', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '9', baseScore: 0.95, baseDetails: 'digits 0.95', offset: '0,0', rematched: false },
    { id: 'red_kills', kind: 'Number', shape: 'rect', layerGroup: 'Match HUD', visible: true, x: 52.8, y: 6.2, w: 2.5, h: 3.8, output: 'team.red.kills', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '6', baseScore: 0.94, baseDetails: 'digits 0.94', offset: '0,0', rematched: false },
    { id: 'blue_towers', kind: 'Number', shape: 'rect', layerGroup: 'Match HUD', visible: true, x: 36.6, y: 6.2, w: 2.2, h: 3.6, output: 'team.blue.towers', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '1', baseScore: 0.92, baseDetails: 'digits 0.92', offset: '0,0', rematched: false },
    { id: 'red_towers', kind: 'Number', shape: 'rect', layerGroup: 'Match HUD', visible: true, x: 66.2, y: 6.2, w: 2.2, h: 3.6, output: 'team.red.towers', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '2', baseScore: 0.92, baseDetails: 'digits 0.92', offset: '0,0', rematched: false },
  ];

  for (const p of GAMEPLAY_ROW_SPECS) {
    const isBlue = p.side === 'blue';
    const teamGrp = isBlue ? 'Blue Team' : 'Red Team';
    const spellGrp = isBlue ? 'Blue Spells & Runes' : 'Red Spells & Runes';
    const itemGrp = isBlue ? 'Blue Items' : 'Red Items';

    const rowHeroY = +(35.4 + p.rowIdx * 12.0).toFixed(1);
    const rowKdaY = +(rowHeroY - 3.4).toFixed(1);
    const rowItemY = +(rowHeroY + 2.2).toFixed(1);

    const badgeX = isBlue ? 1.9 : 51.6;
    const heroX = isBlue ? 6.2 : 56.0;
    const kdaX = isBlue ? 29.8 : 79.4;
    const goldX = isBlue ? 41.6 : 91.2;
    const itemStartX = isBlue ? 22.8 : 72.4;

    // 1. Enchantment / Rune badge
    out.push({
      id: `${p.slot}_enchant`,
      kind: 'Icon',
      shape: 'circle',
      layerGroup: spellGrp,
      visible: true,
      x: badgeX,
      y: +(rowHeroY - 2.6).toFixed(1),
      w: 2.0,
      h: 3.6,
      output: `player.${p.slot}.enchantment`,
      assetGroup: 'item',
      baseReading: 'empty',
      baseScore: 0.92,
      baseDetails: '__empty_rune 0.92',
      offset: '0,0',
      rematched: false,
    });

    // 2. Talent / Spell icon
    out.push({
      id: `${p.slot}_spell`,
      kind: 'Icon',
      shape: 'rect',
      layerGroup: spellGrp,
      visible: true,
      x: badgeX,
      y: +(rowHeroY + 2.0).toFixed(1),
      w: 2.0,
      h: 3.6,
      output: `player.${p.slot}.spell`,
      assetGroup: 'item',
      baseReading: 'empty',
      baseScore: 0.91,
      baseDetails: '__empty_spell 0.91',
      offset: '0,0',
      rematched: false,
    });

    // 3. Hero portrait (circle)
    const isDead = p.respawn !== 'empty';
    out.push({
      id: `${p.slot}_hero`,
      kind: 'Icon',
      shape: 'circle',
      layerGroup: teamGrp,
      visible: true,
      x: heroX,
      y: rowHeroY,
      w: 4.6,
      h: 8.2,
      output: `player.${p.slot}.hero`,
      assetGroup: 'pick',
      requireAsset: { group: 'pick', name: p.hero },
      ...(p.isHelenDemo
        ? {
            lowScoreUntilRefAdded: {
              refName: 'Helen (720p)',
              lowScore: 0.49,
              lowDetails: 'detail 19.8 Helen 0.49 | Ryoma 0.46 | Wiro 0.44 (margin 0.03 < 0.04)',
              fixedScore: 0.96,
              fixedDetails: 'Helen 0.96 | Ryoma 0.46 | Wiro 0.44',
            },
            baseReading: '?',
            baseScore: 0.49,
            baseDetails: 'detail 19.8 Helen 0.49 | Ryoma 0.46 | Wiro 0.44',
            offset: '3,3',
          }
        : isDead
        ? {
            baseReading: p.hero,
            baseScore: 0.87,
            baseDetails: `${p.hero} 0.87 (dead respawn overlay "${p.respawn}")`,
            offset: '0,0',
            isDeadOverlay: true,
          }
        : {
            baseReading: p.hero,
            baseScore: 0.94,
            baseDetails: `${p.hero} 0.94`,
            offset: '0,0',
          }),
      rematched: isDead,
    });

    // 4. Respawn timer (red ink over hero portrait)
    out.push({
      id: `${p.slot}_respawn`,
      kind: 'Number',
      shape: 'rect',
      layerGroup: teamGrp,
      visible: true,
      x: heroX,
      y: rowHeroY,
      w: 3.2,
      h: 4.2,
      output: `player.${p.slot}.respawn`,
      assetGroup: 'digits',
      numberFormat: 'int',
      ink: 'red',
      baseReading: p.respawn,
      baseScore: isDead ? 0.89 : 0.95,
      baseDetails: isDead ? 'Ink::Red 0.89' : '__empty_respawn 0.95',
      offset: '0,0',
      rematched: isDead,
      isDeadOverlay: isDead,
    });

    // 5. K/D/A
    out.push({
      id: `${p.slot}_kda`,
      kind: 'Number',
      shape: 'rect',
      layerGroup: teamGrp,
      visible: true,
      x: kdaX,
      y: rowKdaY,
      w: 9.5,
      h: 3.4,
      output: `player.${p.slot}.kda`,
      assetGroup: 'digits',
      numberFormat: 'list',
      ink: 'auto',
      baseReading: p.kda,
      baseScore: 0.92,
      baseDetails: 'digits 0.92',
      offset: '0,0',
      rematched: false,
    });

    // 6. Gold
    out.push({
      id: `${p.slot}_gold`,
      kind: 'Number',
      shape: 'rect',
      layerGroup: teamGrp,
      visible: true,
      x: goldX,
      y: rowKdaY,
      w: 5.4,
      h: 3.4,
      output: `player.${p.slot}.gold`,
      assetGroup: 'digits',
      numberFormat: 'int',
      ink: 'auto',
      baseReading: p.gold,
      baseScore: 0.93,
      baseDetails: 'digits 0.93',
      offset: '0,0',
      rematched: true,
    });

    // 7..12. All 6 Item slots per player
    p.items.forEach((it, idx) => {
      const slotX = +(itemStartX + idx * 3.8).toFixed(1);
      const isEmpty = it === 'empty';
      out.push({
        id: `${p.slot}_item${idx + 1}`,
        kind: 'Icon',
        shape: 'rect',
        layerGroup: itemGrp,
        visible: true,
        x: slotX,
        y: rowItemY,
        w: 2.9,
        h: 5.1,
        output: `player.${p.slot}.items.${idx}`,
        assetGroup: 'item',
        ...(isEmpty ? {} : { requireAsset: { group: 'item', name: it } }),
        baseReading: it,
        baseScore: isEmpty ? 0.95 : 0.91,
        baseDetails: isEmpty ? '__empty_item 0.95' : `${it} 0.91`,
        offset: '0,0',
        rematched: false,
      });
    });
  }

  return out;
}

interface SummaryRowSpec {
  slot: string;
  side: 'blue' | 'red';
  rowIdx: number;
  hero: string;
  rating: string;
  dmg: string;
  taken: string;
  tf: string;
}

const SUMMARY_ROW_SPECS: SummaryRowSpec[] = [
  { slot: 'blue1', side: 'blue', rowIdx: 0, hero: 'Ryoma', rating: '3.7', dmg: '26262', taken: '59743', tf: '2' },
  { slot: 'blue2', side: 'blue', rowIdx: 1, hero: 'Lorion', rating: '4.2', dmg: '54030', taken: '81150', tf: '9' },
  { slot: 'blue3', side: 'blue', rowIdx: 2, hero: 'Laville', rating: '5.2', dmg: '66790', taken: '62535', tf: '9' },
  { slot: 'blue4', side: 'blue', rowIdx: 3, hero: 'Ming', rating: '3.9', dmg: '36706', taken: '80657', tf: '10' },
  { slot: 'blue5', side: 'blue', rowIdx: 4, hero: 'Florentino', rating: '2.8', dmg: '31130', taken: '72362', tf: '4' },
  { slot: 'red1', side: 'red', rowIdx: 0, hero: 'Heino', rating: '11.4', dmg: '97506', taken: '86772', tf: '26' },
  { slot: 'red2', side: 'red', rowIdx: 1, hero: 'Biron', rating: '6.8', dmg: '40432', taken: '34794', tf: '6' },
  { slot: 'red3', side: 'red', rowIdx: 2, hero: 'Keera', rating: '13.0', dmg: '63558', taken: '33134', tf: '18' },
  { slot: 'red4', side: 'red', rowIdx: 3, hero: 'Violet', rating: '9.3', dmg: '71859', taken: '24430', tf: '17' },
  { slot: 'red5', side: 'red', rowIdx: 4, hero: 'Preyta', rating: '10.3', dmg: '83092', taken: '30313', tf: '19' },
];

function buildSummaryRegions(): RegionDef[] {
  const out: RegionDef[] = [
    { id: 'blue_score', kind: 'Number', shape: 'rect', layerGroup: 'Match Header', visible: true, x: 35.8, y: 6.2, w: 5.2, h: 6.0, output: 'team.blue.kills', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '12', baseScore: 0.96, baseDetails: 'digits 0.96', offset: '0,0', rematched: false },
    { id: 'red_score', kind: 'Number', shape: 'rect', layerGroup: 'Match Header', visible: true, x: 62.6, y: 6.2, w: 5.2, h: 6.0, output: 'team.red.kills', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '32', baseScore: 0.96, baseDetails: 'digits 0.96', offset: '0,0', rematched: false },
    { id: 'blue3_result', kind: 'Icon', shape: 'rect', layerGroup: 'MVP Badges', visible: true, x: 2.6, y: 45.8, w: 4.2, h: 3.8, output: 'team.blue.result', assetGroup: 'result', requireAsset: { group: 'result', name: 'lose (Silver MVP)' }, baseReading: 'lose', baseScore: 0.89, baseDetails: 'lose 0.89 | win 0.28', offset: '0,0', rematched: true },
    { id: 'red3_result', kind: 'Icon', shape: 'rect', layerGroup: 'MVP Badges', visible: true, x: 52.8, y: 45.8, w: 4.2, h: 3.8, output: 'team.red.result', assetGroup: 'result', requireAsset: { group: 'result', name: 'win (Gold MVP)' }, baseReading: 'win', baseScore: 0.93, baseDetails: 'win 0.93 | lose 0.24', offset: '0,0', rematched: true },
  ];

  for (const r of SUMMARY_ROW_SPECS) {
    const isBlue = r.side === 'blue';
    const grp = isBlue ? 'Blue Summary' : 'Red Summary';
    const baseY = +(24.8 + r.rowIdx * 12.0).toFixed(1);
    const heroX = isBlue ? 4.2 : 53.8;
    const ratingX = isBlue ? 13.6 : 63.4;
    const dmgX = isBlue ? 22.8 : 72.4;
    const takenX = isBlue ? 32.5 : 82.0;
    const tfX = isBlue ? 41.2 : 90.8;

    out.push(
      {
        id: `${r.slot}_hero`,
        kind: 'Text',
        shape: 'rect',
        layerGroup: grp,
        visible: true,
        x: heroX,
        y: +(baseY + 4.8).toFixed(1),
        w: 6.8,
        h: 3.2,
        output: `player.${r.slot}.hero`,
        ocrLang: 'en-US',
        snapTo: 'drafted_team',
        baseReading: r.hero,
        baseScore: 0.94,
        baseDetails: `OCR: "${r.hero}" (snap: drafted_team)`,
        offset: '0,0',
        rematched: true,
      },
      {
        id: `${r.slot}_rating`,
        kind: 'Number',
        shape: 'rect',
        layerGroup: grp,
        visible: true,
        x: ratingX,
        y: +(baseY + 1.0).toFixed(1),
        w: isBlue ? 4.4 : 4.8,
        h: 4.5,
        output: `player.${r.slot}.rating`,
        assetGroup: 'digits',
        numberFormat: 'text',
        ink: 'auto',
        baseReading: r.rating,
        baseScore: 0.92,
        baseDetails: 'digits 0.92',
        offset: '0,0',
        rematched: true,
      },
      {
        id: `${r.slot}_damage`,
        kind: 'Number',
        shape: 'rect',
        layerGroup: grp,
        visible: true,
        x: dmgX,
        y: +(baseY + 0.2).toFixed(1),
        w: 6.4,
        h: 3.4,
        output: `player.${r.slot}.damage`,
        assetGroup: 'digits',
        numberFormat: 'int',
        ink: 'auto',
        baseReading: r.dmg,
        baseScore: 0.91,
        baseDetails: 'digits 0.91',
        offset: '0,0',
        rematched: false,
      },
      {
        id: `${r.slot}_damage_taken`,
        kind: 'Number',
        shape: 'rect',
        layerGroup: grp,
        visible: true,
        x: takenX,
        y: +(baseY + 0.2).toFixed(1),
        w: 6.4,
        h: 3.4,
        output: `player.${r.slot}.damage_taken`,
        assetGroup: 'digits',
        numberFormat: 'int',
        ink: 'auto',
        baseReading: r.taken,
        baseScore: 0.90,
        baseDetails: 'digits 0.90',
        offset: '0,0',
        rematched: false,
      },
      {
        id: `${r.slot}_teamfight`,
        kind: 'Number',
        shape: 'rect',
        layerGroup: grp,
        visible: true,
        x: tfX,
        y: +(baseY + 0.2).toFixed(1),
        w: 3.6,
        h: 3.4,
        output: `player.${r.slot}.teamfight`,
        assetGroup: 'digits',
        numberFormat: 'int',
        ink: 'auto',
        baseReading: r.tf,
        baseScore: 0.92,
        baseDetails: 'digits 0.92',
        offset: '0,0',
        rematched: false,
      },
    );
  }

  return out;
}

export const INITIAL_SCENES: SceneDef[] = [
  {
    id: 'banpick',
    name: 'Ban / Pick',
    category: 'default',
    phase: 'banpick',
    triggerType: 'Regions',
    triggerSummary: '14 of 19 recognised',
    minRegions: 10,
    acceptScore: 0.75,
    triggerBox: undefined,
    labelBox: { x: 50, y: 4.0, w: 10, h: 4.0, bind: 'draft.action', visible: true },
    enabled: true,
    frameSrc: './asset/frames/banpick.png',
    frameLabel: 'Draft Screen (1280×720)',
    regions: [
      { id: 'draft_timer', kind: 'Number', shape: 'rect', layerGroup: 'Draft Header', visible: true, x: 50, y: 8.8, w: 6.2, h: 5.5, output: 'draft.seconds_remaining', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '41', baseScore: 0.91, baseDetails: 'digits 0.91', offset: '0,0', rematched: true },
      { id: 'ban_blue1', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 5.9, y: 4.8, w: 3.2, h: 5.7, output: 'ban.blue1', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Florentino' }, baseReading: 'Florentino', baseScore: 0.89, baseDetails: 'Florentino 0.89 | Elsu 0.52', offset: '0,0', rematched: false },
      { id: 'ban_blue2', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 9.8, y: 4.8, w: 3.2, h: 5.7, output: 'ban.blue2', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Elsu' }, baseReading: 'Elsu', baseScore: 0.87, baseDetails: 'Elsu 0.87 | Hayate 0.44', offset: '0,0', rematched: false },
      { id: 'ban_blue3', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 13.7, y: 4.8, w: 3.2, h: 5.7, output: 'ban.blue3', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Keera' }, baseReading: 'Keera', baseScore: 0.91, baseDetails: 'Keera 0.91 | Aoi 0.49', offset: '0,0', rematched: false },
      { id: 'ban_blue4', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 17.6, y: 4.8, w: 3.2, h: 5.7, output: 'ban.blue4', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Aya' }, baseReading: 'Aya', baseScore: 0.93, baseDetails: 'Aya 0.93 | Alice 0.48', offset: '0,0', rematched: false },
      { id: 'ban_red1', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 93.8, y: 4.8, w: 3.2, h: 5.7, output: 'ban.red1', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Aoi' }, baseReading: 'Aoi', baseScore: 0.90, baseDetails: 'Aoi 0.90 | Nakroth 0.51', offset: '0,0', rematched: false },
      { id: 'ban_red2', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 89.9, y: 4.8, w: 3.2, h: 5.7, output: 'ban.red2', assetGroup: 'ban', requireAsset: { group: 'ban', name: 'Dolia' }, baseReading: 'Dolia', baseScore: 0.88, baseDetails: 'Dolia 0.88 | Helen 0.44', offset: '0,0', rematched: false },
      { id: 'ban_red3', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 86.1, y: 4.8, w: 3.2, h: 5.7, output: 'ban.red3', assetGroup: 'ban', baseReading: 'empty', baseScore: 0.96, baseDetails: '__empty_ban 0.96', offset: '0,0', rematched: false },
      { id: 'ban_red4', kind: 'Icon', shape: 'circle', layerGroup: 'Bans', visible: true, x: 82.2, y: 4.8, w: 3.2, h: 5.7, output: 'ban.red4', assetGroup: 'ban', baseReading: 'empty', baseScore: 0.96, baseDetails: '__empty_ban 0.96', offset: '0,0', rematched: false },
      { id: 'blue1', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.1, y: 19.6, w: 4.6, h: 8.2, output: 'player.blue1.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Aya' }, baseReading: 'Aya', baseScore: 0.95, baseDetails: 'Aya 0.95 | Annette 0.49', offset: '0,0', rematched: false },
      { id: 'blue2', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.1, y: 33.2, w: 4.6, h: 8.2, output: 'player.blue2.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Zata' }, baseReading: 'Zata', baseScore: 0.93, baseDetails: 'Zata 0.93 | Raz 0.45', offset: '0,0', rematched: false },
      { id: 'blue3', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.1, y: 46.8, w: 4.6, h: 8.2, output: 'player.blue3.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Violet' }, baseReading: 'Violet', baseScore: 0.94, baseDetails: 'Violet 0.94 | Capheny 0.47', offset: '0,0', rematched: false },
      { id: 'blue4', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 13.4, y: 60.4, w: 4.6, h: 8.2, output: 'player.blue4.hero', assetGroup: 'pick', baseReading: 'empty', baseScore: 0.92, baseDetails: 'active shift +44px (hovering)', offset: '44,0', rematched: true, isActiveDraft: true },
      { id: 'blue5', kind: 'Icon', shape: 'circle', layerGroup: 'Blue Team', visible: true, x: 11.1, y: 74.0, w: 4.6, h: 8.2, output: 'player.blue5.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Kil Groth' }, baseReading: 'Kil Groth', baseScore: 0.92, baseDetails: 'Kil Groth 0.92 | Omen 0.44', offset: '0,0', rematched: false },
      { id: 'red1', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 19.6, w: 4.6, h: 8.2, output: 'player.red1.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Murad' }, baseReading: 'Murad', baseScore: 0.91, baseDetails: 'Murad 0.91 | Nakroth 0.50', offset: '0,0', rematched: false },
      { id: 'red2', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 33.2, w: 4.6, h: 8.2, output: 'player.red2.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Errol' }, baseReading: 'Errol', baseScore: 0.92, baseDetails: 'Errol 0.92 | Richter 0.45', offset: '0,0', rematched: false },
      { id: 'red3', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 46.8, w: 4.6, h: 8.2, output: 'player.red3.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Yorn' }, baseReading: 'Yorn', baseScore: 0.95, baseDetails: 'Yorn 0.95 | Tel Annas 0.48', offset: '0,0', rematched: false },
      { id: 'red4', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 60.4, w: 4.6, h: 8.2, output: 'player.red4.hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Veres' }, baseReading: 'Veres', baseScore: 0.93, baseDetails: 'Veres 0.93 | Qi 0.46', offset: '0,0', rematched: false },
      { id: 'red5', kind: 'Icon', shape: 'circle', layerGroup: 'Red Team', visible: true, x: 88.9, y: 74.0, w: 4.6, h: 8.2, output: 'player.red5.hero', assetGroup: 'pick', baseReading: 'empty', baseScore: 0.94, baseDetails: '__empty_pick_red 0.94', offset: '0,0', rematched: false },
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
    triggerBox: { x: 6.5, y: 13.8, w: 10.5, h: 4.4, visible: true },
    labelBox: null,
    enabled: true,
    frameSrc: './asset/frames/gameplay.png',
    frameLabel: 'Gameplay Battle Stats (1080p)',
    regions: buildGameplayRegions(),
  },
  {
    id: 'summary',
    name: 'Summary',
    category: 'default',
    phase: 'summary',
    triggerType: 'Image',
    triggerSummary: '0.91 (summary_tab)',
    acceptScore: 0.75,
    triggerBox: { x: 6.2, y: 90.8, w: 8.0, h: 4.6, visible: true },
    labelBox: null,
    enabled: true,
    frameSrc: './asset/frames/summary.png',
    frameLabel: 'Post-Match Summary',
    regions: buildSummaryRegions(),
  },
  {
    id: 'custom_objectives',
    name: 'Objective & Tower HUD',
    category: 'custom',
    phase: 'gameplay_hud',
    triggerType: 'Text',
    triggerSummary: '1.00 (OCR "06:45")',
    triggerWords: '06:45',
    triggerBox: { x: 50.0, y: 2.3, w: 5.5, h: 3.6, visible: true },
    labelBox: null,
    enabled: true,
    frameSrc: './asset/frames/gameplay.png',
    frameLabel: 'Custom HUD Overlay Regions',
    regions: [
      { id: 'blue_towers', kind: 'Number', shape: 'rect', layerGroup: 'Objectives', visible: true, x: 36.6, y: 6.2, w: 2.2, h: 3.6, output: 'custom.blue_towers', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '1', baseScore: 0.94, baseDetails: 'digits 0.94', offset: '0,0', rematched: true },
      { id: 'red_towers', kind: 'Number', shape: 'rect', layerGroup: 'Objectives', visible: true, x: 66.2, y: 6.2, w: 2.2, h: 3.6, output: 'custom.red_towers', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '2', baseScore: 0.95, baseDetails: 'digits 0.95', offset: '0,0', rematched: true },
      { id: 'blue_dragon', kind: 'Number', shape: 'rect', layerGroup: 'Objectives', visible: true, x: 28.8, y: 6.2, w: 2.2, h: 3.6, output: 'custom.blue_dragons', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '2', baseScore: 0.91, baseDetails: 'digits 0.91', offset: '0,0', rematched: true },
      { id: 'red_slayer', kind: 'Number', shape: 'rect', layerGroup: 'Objectives', visible: true, x: 69.8, y: 6.2, w: 2.2, h: 3.6, output: 'custom.red_slayers', assetGroup: 'digits', numberFormat: 'int', ink: 'auto', baseReading: '2', baseScore: 0.90, baseDetails: 'digits 0.90', offset: '0,0', rematched: true },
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
      { id: 'featured_hero', kind: 'Icon', shape: 'circle', layerGroup: 'Banner', visible: true, x: 11.1, y: 19.6, w: 4.6, h: 8.2, output: 'custom.featured_hero', assetGroup: 'pick', requireAsset: { group: 'pick', name: 'Aya' }, baseReading: 'Aya', baseScore: 0.95, baseDetails: 'Aya 0.95', offset: '0,0', rematched: false },
    ],
  },
];
