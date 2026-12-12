import { ultimate } from './ultimates';
import { metalSeries } from './metalSeries';

export type BeyType = 'Attack' | 'Defense' | 'Stamina' | 'Balance';
export type BeySeries = 'Fusion' | 'Baku' | '4D' | 'Zero-G';
export type SpinDirection = 'Right' | 'Left' | 'Dual';

export interface BeybladeData {
  id: string;
  name: string;
  series: BeySeries;
  type: BeyType;
  spinDirection: SpinDirection;
  bladerName: string;
  bladerTitle: string;
  stats: {
    attack: number;
    defense: number;
    stamina: number;
    weight: number;
    speed: number;
  };
  specialMove: ReturnType<typeof ultimate>;
  visuals: {
    primaryColor: string;
    secondaryColor: string;
    metalColor: string;
    wheel: 'wing' | 'claw' | 'shield' | 'disc';
    lobes: number;
    accent: string;
    tipType: 'flat' | 'ball' | 'sharp' | 'semi-flat';
  };
}

export const BEYBLADES: BeybladeData[] = [
  // === ATTACK ===
  {
    id: 'galaxy-pegasis',
    name: 'Galaxy Pegasis W105R2F',
    series: 'Baku',
    type: 'Attack',
    spinDirection: 'Right',
    bladerName: 'Gingka Hagane',
    bladerTitle: 'Legendary Blader of Pegasus',
    stats: { attack: 92, defense: 45, stamina: 55, weight: 72, speed: 95 },
    specialMove: ultimate("Starbooster Attack", 'comet', '#3b82f6'),
    visuals: {
      primaryColor: '#168cf5',
      secondaryColor: '#ff392b',
      metalColor: '#1846bf',
      accent: '#c8fbff',
      wheel: 'wing',
      lobes: 3,
      tipType: 'flat',
    },
  },
  {
    id: 'big-bang-pegasis',
    name: 'Big Bang Pegasis F:D',
    series: '4D',
    type: 'Attack',
    spinDirection: 'Right',
    bladerName: 'Gingka Hagane',
    bladerTitle: 'Star Fragment Blader',
    stats: { attack: 98, defense: 55, stamina: 65, weight: 86, speed: 97 },
    specialMove: ultimate("Cosmic Nova", 'comet', '#38bdf8'),
    visuals: {
      primaryColor: '#213797',
      secondaryColor: '#ed183c',
      metalColor: '#cdd8e6',
      accent: '#72caff',
      wheel: 'wing',
      lobes: 3,
      tipType: 'flat',
    },
  },
  {
    id: 'meteo-ldrago',
    name: 'Meteo L-Drago LW105LF',
    series: 'Baku',
    type: 'Attack',
    spinDirection: 'Left',
    bladerName: 'Ryuga',
    bladerTitle: 'Dragon Emperor',
    stats: { attack: 95, defense: 50, stamina: 70, weight: 78, speed: 90 },
    specialMove: ultimate("Supreme Flight", 'drain', '#ef4444'),
    visuals: {
      primaryColor: '#fff5e5',
      secondaryColor: '#db1e27',
      metalColor: '#b9bfcc',
      accent: '#d99b39',
      wheel: 'claw',
      lobes: 3,
      tipType: 'flat',
    },
  },
  {
    id: 'ldrago-destructor',
    name: 'L-Drago Destructor F:S',
    series: '4D',
    type: 'Attack',
    spinDirection: 'Left',
    bladerName: 'Ryuga',
    bladerTitle: 'Emperor of Destruction',
    stats: { attack: 99, defense: 62, stamina: 72, weight: 92, speed: 93 },
    specialMove: ultimate("Dragon Emperor Life Destructor", 'drain', '#f97316'),
    visuals: {
      primaryColor: '#252b37',
      secondaryColor: '#f32a33',
      metalColor: '#a1a6b1',
      accent: '#79dfff',
      wheel: 'claw',
      lobes: 3,
      tipType: 'flat',
    },
  },
  {
    id: 'blitz-striker',
    name: 'Blitz Striker 100RSF',
    series: '4D',
    type: 'Attack',
    spinDirection: 'Right',
    bladerName: 'Masamune Kadoya',
    bladerTitle: 'Number One Blader',
    stats: { attack: 94, defense: 48, stamina: 52, weight: 80, speed: 99 },
    specialMove: ultimate("Flash Lightning Sword", 'slash', '#22c55e'),
    visuals: {
      primaryColor: '#00bcec',
      secondaryColor: '#296cf5',
      metalColor: '#d2dce9',
      accent: '#ffea57',
      wheel: 'wing',
      lobes: 6,
      tipType: 'flat',
    },
  },

  // === DEFENSE ===
  {
    id: 'fang-leone',
    name: 'Fang Leone 130W2D',
    series: '4D',
    type: 'Defense',
    spinDirection: 'Right',
    bladerName: 'Kyoya Tategami',
    bladerTitle: 'King of Beasts',
    stats: { attack: 75, defense: 94, stamina: 80, weight: 85, speed: 70 },
    specialMove: ultimate("King Lion Reverse Wind Strike", 'cyclone', '#22c55e'),
    visuals: {
      primaryColor: '#7bbb23',
      secondaryColor: '#fdd842',
      metalColor: '#b2bec7',
      accent: '#edffc4',
      wheel: 'claw',
      lobes: 5,
      tipType: 'ball',
    },
  },
  {
    id: 'gravity-destroyer',
    name: 'Gravity Destroyer AD145WD',
    series: 'Baku',
    type: 'Defense',
    spinDirection: 'Dual',
    bladerName: 'Julian Konzern',
    bladerTitle: 'European Champion',
    stats: { attack: 80, defense: 90, stamina: 76, weight: 88, speed: 68 },
    specialMove: ultimate("Black Excalibur", 'gravity', '#8b5cf6'),
    visuals: {
      primaryColor: '#292735',
      secondaryColor: '#b071c7',
      metalColor: '#484653',
      accent: '#f6d9ff',
      wheel: 'shield',
      lobes: 6,
      tipType: 'ball',
    },
  },
  {
    id: 'variares',
    name: 'Variares D:D',
    series: '4D',
    type: 'Defense',
    spinDirection: 'Dual',
    bladerName: 'King',
    bladerTitle: 'God of War Mars',
    stats: { attack: 85, defense: 92, stamina: 78, weight: 90, speed: 74 },
    specialMove: ultimate("King of Thunder Sword", 'shield', '#ef4444'),
    visuals: {
      primaryColor: '#273453',
      secondaryColor: '#ffd21f',
      metalColor: '#969eac',
      accent: '#f44a34',
      wheel: 'shield',
      lobes: 3,
      tipType: 'ball',
    },
  },
  {
    id: 'basalt-horogium',
    name: 'Basalt Horogium 145WD',
    series: 'Baku',
    type: 'Defense',
    spinDirection: 'Right',
    bladerName: 'Faust',
    bladerTitle: 'Spiral Force Vessel',
    stats: { attack: 72, defense: 99, stamina: 88, weight: 99, speed: 55 },
    specialMove: ultimate("Spiral Dimension", 'gravity', '#94a3b8'),
    visuals: {
      primaryColor: '#36465a',
      secondaryColor: '#f1eee5',
      metalColor: '#cbd2dc',
      accent: '#ffffff',
      wheel: 'disc',
      lobes: 12,
      tipType: 'ball',
    },
  },

  // === STAMINA ===
  {
    id: 'phantom-orion',
    name: 'Phantom Orion B:D',
    series: '4D',
    type: 'Stamina',
    spinDirection: 'Right',
    bladerName: 'Chris',
    bladerTitle: 'Legendary Blader of Orion',
    stats: { attack: 68, defense: 78, stamina: 99, weight: 84, speed: 75 },
    specialMove: ultimate("Barnard's Loop", 'orbit', '#a855f7'),
    visuals: {
      primaryColor: '#35204f',
      secondaryColor: '#fbb332',
      metalColor: '#aebed4',
      accent: '#9587ff',
      wheel: 'disc',
      lobes: 4,
      tipType: 'sharp',
    },
  },
  {
    id: 'flame-byxis',
    name: 'Flame Byxis 230WD',
    series: 'Baku',
    type: 'Stamina',
    spinDirection: 'Right',
    bladerName: 'Zeo Abyss',
    bladerTitle: 'Star Breaker',
    stats: { attack: 65, defense: 80, stamina: 92, weight: 76, speed: 72 },
    specialMove: ultimate("Destiny Needle", 'cyclone', '#f97316'),
    visuals: {
      primaryColor: '#12d4d5',
      secondaryColor: '#ed76cb',
      metalColor: '#d5deee',
      accent: '#4845a7',
      wheel: 'wing',
      lobes: 2,
      tipType: 'sharp',
    },
  },
  {
    id: 'scythe-kronos',
    name: 'Scythe Kronos T125EDS',
    series: '4D',
    type: 'Stamina',
    spinDirection: 'Right',
    bladerName: 'Aguma',
    bladerTitle: 'Beylin Fist Master',
    stats: { attack: 74, defense: 76, stamina: 95, weight: 83, speed: 76 },
    specialMove: ultimate("Great Ring of Destruction", 'orbit', '#eab308'),
    visuals: {
      primaryColor: '#645b73',
      secondaryColor: '#d8c2ff',
      metalColor: '#d4d7db',
      accent: '#ffd64c',
      wheel: 'disc',
      lobes: 3,
      tipType: 'sharp',
    },
  },
  {
    id: 'hell-kerbecs',
    name: 'Hell Kerbecs BD145DS',
    series: 'Baku',
    type: 'Stamina',
    spinDirection: 'Right',
    bladerName: 'Damian Hart',
    bladerTitle: 'Hades Gatekeeper',
    stats: { attack: 82, defense: 84, stamina: 94, weight: 91, speed: 70 },
    specialMove: ultimate("Hades Drive", 'flame', '#facc15'),
    visuals: {
      primaryColor: '#ffb514',
      secondaryColor: '#66330d',
      metalColor: '#e1a025',
      accent: '#fff29c',
      wheel: 'claw',
      lobes: 3,
      tipType: 'sharp',
    },
  },

  // === BALANCE ===
  {
    id: 'diablo-nemesis',
    name: 'Diablo Nemesis X:D',
    series: '4D',
    type: 'Balance',
    spinDirection: 'Right',
    bladerName: 'Rago',
    bladerTitle: 'Child of Nemesis',
    stats: { attack: 95, defense: 92, stamina: 90, weight: 98, speed: 85 },
    specialMove: ultimate("Armageddon", 'gravity', '#9333ea'),
    visuals: {
      primaryColor: '#312b40',
      secondaryColor: '#92296b',
      metalColor: '#727583',
      accent: '#eab8fc',
      wheel: 'shield',
      lobes: 6,
      tipType: 'semi-flat',
    },
  },
  {
    id: 'death-quetzalcoatl',
    name: 'Death Quetzalcoatl 125RDF',
    series: '4D',
    type: 'Balance',
    spinDirection: 'Right',
    bladerName: 'Tithi',
    bladerTitle: 'Legendary Blader of Venus',
    stats: { attack: 84, defense: 86, stamina: 84, weight: 87, speed: 82 },
    specialMove: ultimate("Ixtlan", 'shield', '#14b8a6'),
    visuals: {
      primaryColor: '#ffd840',
      secondaryColor: '#fff6ba',
      metalColor: '#d0d6e0',
      accent: '#bf6839',
      wheel: 'shield',
      lobes: 4,
      tipType: 'semi-flat',
    },
  },
  {
    id: 'ray-unicorno',
    name: 'Ray Unicorno D125CS',
    series: 'Baku',
    type: 'Balance',
    spinDirection: 'Right',
    bladerName: 'Masamune Kadoya',
    bladerTitle: 'Challenger of Stars',
    stats: { attack: 85, defense: 75, stamina: 78, weight: 76, speed: 88 },
    specialMove: ultimate("Lightning Sword Flash", 'slash', '#10b981'),
    visuals: {
      primaryColor: '#10cfbd',
      secondaryColor: '#2136aa',
      metalColor: '#d2d9e3',
      accent: '#ffe532',
      wheel: 'wing',
      lobes: 3,
      tipType: 'semi-flat',
    },
  },
  {
    id: 'fusion-hades',
    name: 'Fusion Hades AD145SWD',
    series: '4D',
    type: 'Balance',
    spinDirection: 'Right',
    bladerName: 'Pluto',
    bladerTitle: 'Servant of Nemesis',
    stats: { attack: 82, defense: 84, stamina: 82, weight: 85, speed: 78 },
    specialMove: ultimate("Hellfire Blast", 'flame', '#ef4444'),
    visuals: {
      primaryColor: '#dbc6dd',
      secondaryColor: '#e73319',
      metalColor: '#c7c1ce',
      accent: '#6631ab',
      wheel: 'disc',
      lobes: 6,
      tipType: 'semi-flat',
    },
  },
  ...metalSeries,
];

// Returning equipment remains a single tournament entry across seasons.
const appearances: Record<string, BeySeries[]> = {
  'Rock Leone 145WB': ['Baku'],
  'Dark Bull H145SD': ['Baku', '4D'],
  'Earth Eagle 145WD': ['Baku', '4D'],
  'Flame Libra T125ES': ['Baku', '4D'],
  'Flame Sagittario C145S': ['Baku', '4D'],
  'Storm Capricorn M145Q': ['Baku', '4D'],
  'Galaxy Pegasis W105R2F': ['4D'],
  'Meteo L-Drago LW105LF': ['4D'],
  'Ray Unicorno D125CS': ['4D'],
  'Rock Zurafa R145WB': ['4D'],
  'Thermal Lacerta WA130HF': ['4D'],
  'Poison Virgo ED145ES': ['4D'],
  'Aquario 105F': ['4D'],
  'Ray Gil 100RSF': ['4D'],
  'Cyclone Herculeo 105F': ['4D'],
  'Ray Gasher 125SF': ['4D'],
  'Ray Gasher M145Q': ['4D'],
  'Evil Befall UW145EWD': ['4D'],
};

export function appearsIn(bey: BeybladeData, series: BeySeries) {
  return bey.series === series || (bey.bladerName !== 'Blader DJ' && appearances[bey.name]?.includes(series));
}
