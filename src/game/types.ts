// 0=road, 1=grass, 2=building, 3=park, 4=water, 5=sand, 6=snow
export type TileType = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Vec2 {
  x: number;
  y: number;
}

export interface VehicleState {
  x: number;
  y: number;
  angle: number;   // radians (0 = pointing right)
  speed: number;
  maxSpeed: number;
  accel: number;
  turnRate: number;
  w: number;       // width
  h: number;       // height
  color: string;
  skin: number;    // 0-3
}

export interface NPC {
  id: string;
  name: string;
  emoji: string;
  tx: number;
  ty: number;
  color: string;
  missionIds: string[];
}

export type MissionType = 'deliver' | 'transport' | 'collect' | 'fix';

export interface MissionDef {
  id: string;
  type: MissionType;
  npcId: string;
  title: string;
  story: string;
  goalEmoji: string;
  destTx: number;
  destTy: number;
  reward: number;
  timeLimit?: number;
  collectibles?: { tx: number; ty: number; emoji: string }[];
}

export interface GameMap {
  id: number;
  name: string;
  emoji: string;
  subtitle: string;
  tiles: TileType[][];
  w: number;
  h: number;
  npcs: NPC[];
  missions: MissionDef[];
  spawnTx: number;
  spawnTy: number;
  unlockCost: number;
  theme: MapTheme;
}

export interface MapTheme {
  bg: string;
  grass: string;
  road: string;
  roadMark: string;
  park: string;
  water: string;
  sand: string;
  snow: string;
  buildingPalette: string[];
  buildingOutline: string;
  skyColor: string;
}

export interface ActiveMission {
  def: MissionDef;
  npcId: string;
  startTime: number;
  phase: 'deliver' | 'collecting';
  collectedCount: number;
  collectibles: { tx: number; ty: number; emoji: string; collected: boolean; wx: number; wy: number }[];
}

export interface GameProgress {
  coins: number;
  stars: number;
  currentMapId: number;
  unlockedMapIds: number[];
  completedMissionIds: string[];
  speedLevel: number;
  handlingLevel: number;
  vehicleSkin: number;
  totalMissions: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  type: 'star' | 'coin' | 'confetti' | 'smoke';
  text?: string;
}

export interface Toast {
  text: string;
  sub?: string;
  icon?: string;
  life: number;
  maxLife: number;
  color: string;
}

export type GamePhase = 'menu' | 'playing' | 'shop' | 'mapselect' | 'missioncomplete' | 'paused';
