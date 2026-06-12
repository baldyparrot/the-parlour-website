import {
  VehicleState, GameMap, ActiveMission, GameProgress,
  Particle, Toast, TileType, NPC, MissionDef
} from './types';
import { TILE_SIZE } from './maps';

const CANVAS_W = 800;
const CANVAS_H = 600;

// ─── Tile helpers ─────────────────────────────────────────────────────────────

function tileAt(tiles: TileType[][], tx: number, ty: number): TileType | null {
  if (ty < 0 || ty >= tiles.length || tx < 0 || tx >= tiles[0].length) return null;
  return tiles[ty][tx];
}

function isSolid(t: TileType | null): boolean {
  return t === 2 || t === 4; // building or water = impassable
}

function tileSpeed(t: TileType | null): number {
  if (t === 5) return 0.7;  // sand
  if (t === 6) return 0.9;  // snow (slightly slippery but fast)
  if (t === 1) return 0.6;  // grass (off-road)
  if (t === 3) return 0.7;  // park
  return 1.0;               // road
}

// ─── Vehicle physics ─────────────────────────────────────────────────────────

export function createVehicle(wx: number, wy: number, progress: GameProgress): VehicleState {
  const skins = ['#4488ff', '#ff4444', '#44cc44', '#ffaa00'];
  const speedBonus = progress.speedLevel * 0.4;
  const turnBonus = progress.handlingLevel * 0.015;
  return {
    x: wx, y: wy,
    angle: 0,
    speed: 0,
    maxSpeed: 3.0 + speedBonus,
    accel: 0.12,
    turnRate: 0.045 + turnBonus,
    w: 22, h: 36,
    color: skins[progress.vehicleSkin % skins.length],
    skin: progress.vehicleSkin,
  };
}

export function updateVehicle(
  v: VehicleState,
  keys: Set<string>,
  dt: number,
  tiles: TileType[][]
): VehicleState {
  const nv = { ...v };
  const up = keys.has('ArrowUp') || keys.has('w') || keys.has('W');
  const down = keys.has('ArrowDown') || keys.has('s') || keys.has('S');
  const left = keys.has('ArrowLeft') || keys.has('a') || keys.has('A');
  const right = keys.has('ArrowRight') || keys.has('d') || keys.has('D');

  const scale = dt * 60; // normalize to 60fps

  // Current tile speed modifier
  const tx = Math.floor(nv.x / TILE_SIZE);
  const ty = Math.floor(nv.y / TILE_SIZE);
  const speedMod = tileSpeed(tileAt(tiles, tx, ty));

  // Accelerate / decelerate
  if (up) {
    nv.speed = Math.min(nv.speed + nv.accel * scale, nv.maxSpeed * speedMod);
  } else if (down) {
    if (nv.speed > 0.1) {
      nv.speed = Math.max(0, nv.speed - nv.accel * 2.5 * scale);
    } else {
      nv.speed = Math.max(-nv.maxSpeed * 0.35 * speedMod, nv.speed - nv.accel * scale);
    }
  } else {
    const friction = Math.pow(0.88, scale);
    nv.speed *= friction;
    if (Math.abs(nv.speed) < 0.05) nv.speed = 0;
  }

  // Turning (scaled by speed, disabled at very low speed)
  const absSpeed = Math.abs(nv.speed);
  if (absSpeed > 0.1) {
    const turnAmt = nv.turnRate * scale * Math.min(absSpeed / nv.maxSpeed, 1) * Math.sign(nv.speed);
    if (left) nv.angle -= turnAmt;
    if (right) nv.angle += turnAmt;
  }

  // Move
  const nx = nv.x + Math.cos(nv.angle) * nv.speed * scale;
  const ny = nv.y + Math.sin(nv.angle) * nv.speed * scale;

  // Resolve collisions (try x then y independently for sliding)
  const resolved = resolveMovement(v, nx, ny, nv.angle, tiles);
  nv.x = resolved.x;
  nv.y = resolved.y;
  if (resolved.blocked) nv.speed *= 0.4;

  // Clamp to map bounds
  const mapW = tiles[0].length * TILE_SIZE;
  const mapH = tiles.length * TILE_SIZE;
  nv.x = Math.max(nv.w / 2, Math.min(mapW - nv.w / 2, nv.x));
  nv.y = Math.max(nv.h / 2, Math.min(mapH - nv.h / 2, nv.y));

  return nv;
}

function resolveMovement(
  prev: VehicleState,
  nx: number,
  ny: number,
  angle: number,
  tiles: TileType[][]
): { x: number; y: number; blocked: boolean } {
  const hw = prev.w / 2 - 2;
  const hh = prev.h / 2 - 2;

  function anyCornerSolid(cx: number, cy: number): boolean {
    const corners = [
      [cx - hw, cy - hh],
      [cx + hw, cy - hh],
      [cx - hw, cy + hh],
      [cx + hw, cy + hh],
    ];
    return corners.some(([fx, fy]) => isSolid(tileAt(tiles, Math.floor(fx / TILE_SIZE), Math.floor(fy / TILE_SIZE))));
  }

  // Try full move
  if (!anyCornerSolid(nx, ny)) return { x: nx, y: ny, blocked: false };

  // Try X only
  if (!anyCornerSolid(nx, prev.y)) return { x: nx, y: prev.y, blocked: true };

  // Try Y only
  if (!anyCornerSolid(prev.x, ny)) return { x: prev.x, y: ny, blocked: true };

  // Fully blocked
  return { x: prev.x, y: prev.y, blocked: true };
}

// ─── Camera ───────────────────────────────────────────────────────────────────

export function updateCamera(
  cam: { x: number; y: number },
  vehicle: VehicleState,
  map: GameMap
): { x: number; y: number } {
  const targetX = vehicle.x - CANVAS_W / 2;
  const targetY = vehicle.y - CANVAS_H / 2;
  const maxX = map.w * TILE_SIZE - CANVAS_W;
  const maxY = map.h * TILE_SIZE - CANVAS_H;
  const clampedX = Math.max(0, Math.min(maxX, targetX));
  const clampedY = Math.max(0, Math.min(maxY, targetY));
  const LERP = 0.12;
  return {
    x: cam.x + (clampedX - cam.x) * LERP,
    y: cam.y + (clampedY - cam.y) * LERP,
  };
}

// ─── Proximity checks ─────────────────────────────────────────────────────────

export function findNearbyNPC(vehicle: VehicleState, npcs: NPC[], activeMission: ActiveMission | null): NPC | null {
  if (activeMission) return null; // can't start new mission while one is active
  const THRESH = 55;
  for (const npc of npcs) {
    const wx = (npc.tx + 0.5) * TILE_SIZE;
    const wy = (npc.ty + 0.5) * TILE_SIZE;
    const dx = vehicle.x - wx;
    const dy = vehicle.y - wy;
    if (Math.sqrt(dx * dx + dy * dy) < THRESH) return npc;
  }
  return null;
}

export function isNearDestination(vehicle: VehicleState, mission: ActiveMission): boolean {
  if (mission.phase === 'collecting') {
    return mission.collectibles.every(c => c.collected);
  }
  const wx = (mission.def.destTx + 0.5) * TILE_SIZE;
  const wy = (mission.def.destTy + 0.5) * TILE_SIZE;
  const dx = vehicle.x - wx;
  const dy = vehicle.y - wy;
  return Math.sqrt(dx * dx + dy * dy) < 60;
}

export function checkCollectibles(
  vehicle: VehicleState,
  mission: ActiveMission
): { mission: ActiveMission; collected: number } {
  const THRESH = 45;
  let collected = 0;
  const newCollectibles = mission.collectibles.map(c => {
    if (c.collected) return c;
    const dx = vehicle.x - c.wx;
    const dy = vehicle.y - c.wy;
    if (Math.sqrt(dx * dx + dy * dy) < THRESH) {
      collected++;
      return { ...c, collected: true };
    }
    return c;
  });
  return {
    mission: { ...mission, collectibles: newCollectibles, collectedCount: mission.collectedCount + collected },
    collected,
  };
}

// ─── Mission helpers ──────────────────────────────────────────────────────────

export function startMission(def: MissionDef, npcId: string): ActiveMission {
  const phase = def.type === 'collect' ? 'collecting' : 'deliver';
  const collectibles = (def.collectibles || []).map((c, i) => ({
    ...c,
    collected: false,
    wx: (c.tx + 0.5) * TILE_SIZE,
    wy: (c.ty + 0.5) * TILE_SIZE,
    id: `${def.id}_c${i}`,
  }));
  return {
    def,
    npcId,
    startTime: Date.now(),
    phase,
    collectedCount: 0,
    collectibles,
  };
}

export function getMissionTimeRemaining(mission: ActiveMission): number | null {
  if (!mission.def.timeLimit) return null;
  const elapsed = (Date.now() - mission.startTime) / 1000;
  return Math.max(0, mission.def.timeLimit - elapsed);
}

export function isMissionExpired(mission: ActiveMission): boolean {
  const remaining = getMissionTimeRemaining(mission);
  return remaining !== null && remaining <= 0;
}

// ─── Particles ────────────────────────────────────────────────────────────────

const CONFETTI_COLORS = [
  '#ff4444', '#ffaa00', '#44cc44', '#4488ff', '#cc44cc',
  '#ff88aa', '#88ffaa', '#aaff44', '#ff44cc', '#44ffff',
];

export function spawnMissionCompleteParticles(x: number, y: number): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < 40; i++) {
    const angle = (Math.PI * 2 * i) / 40 + Math.random() * 0.3;
    const speed = 3 + Math.random() * 4;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3,
      life: 60 + Math.random() * 60,
      maxLife: 120,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      size: 5 + Math.random() * 5,
      type: 'confetti',
    });
  }
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    particles.push({
      x, y,
      vx: Math.cos(angle) * 2,
      vy: Math.sin(angle) * 2,
      life: 90,
      maxLife: 90,
      color: '#ffdd00',
      size: 14,
      type: 'star',
      text: '⭐',
    });
  }
  return particles;
}

export function spawnCollectParticles(x: number, y: number, emoji: string): Particle[] {
  return [
    {
      x, y,
      vx: (Math.random() - 0.5) * 3,
      vy: -3 - Math.random() * 2,
      life: 40,
      maxLife: 40,
      color: '#ffdd00',
      size: 16,
      type: 'star',
      text: emoji,
    },
  ];
}

export function spawnDriveSmoke(x: number, y: number, speed: number): Particle[] {
  if (Math.abs(speed) < 0.5 || Math.random() > 0.15) return [];
  return [{
    x: x + (Math.random() - 0.5) * 8,
    y: y + (Math.random() - 0.5) * 8,
    vx: (Math.random() - 0.5) * 0.5,
    vy: -0.3 - Math.random() * 0.3,
    life: 25 + Math.random() * 15,
    maxLife: 40,
    color: '#cccccc88',
    size: 5 + Math.random() * 4,
    type: 'smoke',
  }];
}

export function updateParticles(particles: Particle[]): Particle[] {
  return particles
    .map(p => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      vy: p.vy + 0.1,
      vx: p.vx * 0.98,
      life: p.life - 1,
    }))
    .filter(p => p.life > 0);
}

// ─── Progress helpers ─────────────────────────────────────────────────────────

export const UPGRADE_COSTS = {
  speed: [0, 15, 30, 60, 100],
  handling: [0, 15, 30, 60, 100],
  skin: [0, 40, 80, 150],
};

export function canAfford(progress: GameProgress, coins: number): boolean {
  return progress.coins >= coins;
}

export function getNextMission(
  npc: NPC,
  missions: MissionDef[],
  completedIds: string[]
): MissionDef | null {
  for (const id of npc.missionIds) {
    const def = missions.find(m => m.id === id);
    if (def && !completedIds.includes(id)) return def;
  }
  // Repeat last mission if all done
  const lastId = npc.missionIds[npc.missionIds.length - 1];
  return missions.find(m => m.id === lastId) ?? null;
}

export function calcMissionReward(mission: ActiveMission): { coins: number; stars: number } {
  const timeRemaining = getMissionTimeRemaining(mission);
  const def = mission.def;
  let coins = def.reward;
  let stars = 1;

  if (timeRemaining !== null) {
    const totalTime = def.timeLimit!;
    const fraction = timeRemaining / totalTime;
    if (fraction > 0.5) stars = 3;
    else if (fraction > 0.2) stars = 2;
  } else {
    // No time limit - always 3 stars (collect missions)
    stars = 3;
  }

  coins += (stars - 1) * 5;
  return { coins, stars };
}
