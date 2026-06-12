import { VehicleState, GameMap, ActiveMission, NPC, Particle, Toast, GameProgress } from './types';
import { TILE_SIZE } from './maps';
import { getMissionTimeRemaining } from './engine';

const CANVAS_W = 800;
const CANVAS_H = 600;

// ─── Tile rendering ───────────────────────────────────────────────────────────

function tileColor(tileType: number, theme: GameMap['theme']): string {
  switch (tileType) {
    case 0: return theme.road;
    case 1: return theme.grass;
    case 2: return theme.grass; // placeholder; buildings drawn separately
    case 3: return theme.park;
    case 4: return theme.water;
    case 5: return theme.sand;
    case 6: return theme.snow;
    default: return theme.grass;
  }
}

function hashTile(tx: number, ty: number): number {
  return ((tx * 31 + ty) * 17 + tx * 7) & 0xffff;
}

export function renderMap(
  ctx: CanvasRenderingContext2D,
  map: GameMap,
  camX: number,
  camY: number
): void {
  const theme = map.theme;
  const minTx = Math.max(0, Math.floor(camX / TILE_SIZE));
  const maxTx = Math.min(map.w - 1, Math.ceil((camX + CANVAS_W) / TILE_SIZE));
  const minTy = Math.max(0, Math.floor(camY / TILE_SIZE));
  const maxTy = Math.min(map.h - 1, Math.ceil((camY + CANVAS_H) / TILE_SIZE));

  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      const t = map.tiles[ty][tx];
      const sx = tx * TILE_SIZE - camX;
      const sy = ty * TILE_SIZE - camY;

      if (t === 2) {
        // Building: colored with variety based on position
        const h = hashTile(tx, ty) % theme.buildingPalette.length;
        ctx.fillStyle = theme.buildingPalette[h];
        ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);
        // Window grid effect
        ctx.fillStyle = 'rgba(255,255,200,0.35)';
        for (let wy = 8; wy < TILE_SIZE - 4; wy += 10) {
          for (let wx = 6; wx < TILE_SIZE - 4; wx += 10) {
            ctx.fillRect(sx + wx, sy + wy, 5, 6);
          }
        }
        ctx.strokeStyle = theme.buildingOutline;
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + 0.5, sy + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
      } else {
        ctx.fillStyle = tileColor(t, theme);
        ctx.fillRect(sx, sy, TILE_SIZE, TILE_SIZE);

        if (t === 3) {
          // Park: add tiny trees
          const h2 = hashTile(tx, ty);
          if (h2 % 3 === 0) {
            ctx.fillStyle = '#2a8c3a';
            ctx.beginPath();
            const cx = sx + (h2 % 20) + 8;
            const cy = sy + ((h2 >> 5) % 20) + 8;
            ctx.arc(cx, cy, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#1a7c2a';
            ctx.fillRect(cx - 2, cy + 5, 4, 6);
          }
        } else if (t === 4) {
          // Water: wavy shimmer
          ctx.fillStyle = 'rgba(80,200,255,0.2)';
          const wave = (tx + ty) % 2 === 0 ? 0 : 5;
          ctx.fillRect(sx + 4, sy + wave + 4, TILE_SIZE - 8, 5);
          ctx.fillRect(sx + 4, sy + wave + 16, TILE_SIZE - 8, 5);
          ctx.fillRect(sx + 4, sy + wave + 28, TILE_SIZE - 8, 5);
        } else if (t === 5) {
          // Sand: dotted texture
          if ((tx + ty) % 2 === 0) {
            ctx.fillStyle = 'rgba(255,230,150,0.3)';
            ctx.fillRect(sx + 10, sy + 10, 8, 8);
          }
        } else if (t === 6) {
          // Snow: sparkle
          ctx.fillStyle = 'rgba(255,255,255,0.4)';
          const h3 = hashTile(tx + 5, ty + 5);
          ctx.fillRect(sx + (h3 % 30), sy + ((h3 >> 4) % 30), 4, 4);
        }
      }
    }
  }

  // Road markings (center lines)
  ctx.strokeStyle = theme.roadMark;
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 12]);

  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      const t = map.tiles[ty][tx];
      if (t !== 0) continue;
      const sx = tx * TILE_SIZE - camX;
      const sy = ty * TILE_SIZE - camY;

      const left = tx > 0 ? map.tiles[ty][tx - 1] : null;
      const right = tx < map.w - 1 ? map.tiles[ty][tx + 1] : null;
      const up = ty > 0 ? map.tiles[ty - 1][tx] : null;
      const down = ty < map.h - 1 ? map.tiles[ty + 1][tx] : null;

      const isH = left === 0 || right === 0;
      const isV = up === 0 || down === 0;

      if (isH && !isV) {
        ctx.beginPath();
        ctx.moveTo(sx, sy + TILE_SIZE / 2);
        ctx.lineTo(sx + TILE_SIZE, sy + TILE_SIZE / 2);
        ctx.stroke();
      } else if (isV && !isH) {
        ctx.beginPath();
        ctx.moveTo(sx + TILE_SIZE / 2, sy);
        ctx.lineTo(sx + TILE_SIZE / 2, sy + TILE_SIZE);
        ctx.stroke();
      }
    }
  }
  ctx.setLineDash([]);
}

// ─── Vehicle ──────────────────────────────────────────────────────────────────

const SKIN_COLORS = ['#4488ff', '#ff4444', '#44cc44', '#ffaa00'];

export function renderVehicle(
  ctx: CanvasRenderingContext2D,
  v: VehicleState,
  camX: number,
  camY: number
): void {
  const sx = v.x - camX;
  const sy = v.y - camY;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(v.angle + Math.PI / 2); // angle 0 = right, +90° so front is up in car coords

  const hw = v.w / 2;
  const hh = v.h / 2;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-hw + 2, -hh + 2, v.w, v.h, 5);
  else ctx.rect(-hw + 2, -hh + 2, v.w, v.h);
  ctx.fill();

  // Body
  ctx.fillStyle = SKIN_COLORS[v.skin % SKIN_COLORS.length];
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-hw, -hh, v.w, v.h, 5);
  else ctx.rect(-hw, -hh, v.w, v.h);
  ctx.fill();

  // Windshield (front, top)
  ctx.fillStyle = 'rgba(160, 220, 255, 0.85)';
  ctx.fillRect(-hw + 3, -hh + 2, v.w - 6, 10);

  // Rear window
  ctx.fillStyle = 'rgba(160, 220, 255, 0.6)';
  ctx.fillRect(-hw + 3, hh - 10, v.w - 6, 8);

  // Wheels
  ctx.fillStyle = '#222';
  const wheelW = 5, wheelH = 9;
  // Front-left, front-right, rear-left, rear-right
  ctx.fillRect(-hw - 2, -hh + 3, wheelW, wheelH);
  ctx.fillRect(hw - wheelW + 2, -hh + 3, wheelW, wheelH);
  ctx.fillRect(-hw - 2, hh - wheelH - 3, wheelW, wheelH);
  ctx.fillRect(hw - wheelW + 2, hh - wheelH - 3, wheelW, wheelH);

  // Headlights
  ctx.fillStyle = '#ffff88';
  ctx.fillRect(-hw + 4, -hh - 1, 5, 3);
  ctx.fillRect(hw - 9, -hh - 1, 5, 3);

  // Taillights
  ctx.fillStyle = '#ff4444';
  ctx.fillRect(-hw + 4, hh - 2, 5, 3);
  ctx.fillRect(hw - 9, hh - 2, 5, 3);

  ctx.restore();
}

// ─── NPCs ─────────────────────────────────────────────────────────────────────

export function renderNPCs(
  ctx: CanvasRenderingContext2D,
  npcs: NPC[],
  nearNPC: NPC | null,
  camX: number,
  camY: number,
  time: number
): void {
  for (const npc of npcs) {
    const sx = (npc.tx + 0.5) * TILE_SIZE - camX;
    const sy = (npc.ty + 0.5) * TILE_SIZE - camY;
    if (sx < -60 || sx > CANVAS_W + 60 || sy < -60 || sy > CANVAS_H + 60) continue;

    const isNear = nearNPC?.id === npc.id;
    const bounce = isNear ? Math.sin(time * 0.006) * 4 : 0;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 2, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body circle
    ctx.fillStyle = npc.color;
    ctx.beginPath();
    ctx.arc(sx, sy - 4 + bounce, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Emoji
    ctx.font = '16px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(npc.emoji, sx, sy - 4 + bounce);

    // Name badge
    ctx.font = 'bold 9px sans-serif';
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    ctx.fillText(npc.name, sx, sy + 14 + bounce);

    // Interact prompt
    if (isNear) {
      const alpha = 0.7 + Math.sin(time * 0.008) * 0.3;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#22cc44';
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(sx - 42, sy - 36 + bounce, 84, 18, 6)
        : ctx.rect(sx - 42, sy - 36 + bounce, 84, 18);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('SPACE = Get Mission!', sx, sy - 27 + bounce);
      ctx.globalAlpha = 1;
    }
  }
}

// ─── Destination marker ────────────────────────────────────────────────────────

export function renderDestination(
  ctx: CanvasRenderingContext2D,
  mission: ActiveMission,
  camX: number,
  camY: number,
  time: number
): void {
  if (mission.phase === 'collecting') {
    // Draw each uncollected collectible
    for (const c of mission.collectibles) {
      if (c.collected) continue;
      const sx = c.wx - camX;
      const sy = c.wy - camY;
      if (sx < -40 || sx > CANVAS_W + 40 || sy < -40 || sy > CANVAS_H + 40) continue;

      const pulse = Math.sin(time * 0.007) * 5;
      ctx.fillStyle = 'rgba(255,220,0,0.3)';
      ctx.beginPath();
      ctx.arc(sx, sy, 28 + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffcc00';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '20px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.emoji, sx, sy);
    }
    return;
  }

  // Deliver destination
  const wx = (mission.def.destTx + 0.5) * TILE_SIZE;
  const wy = (mission.def.destTy + 0.5) * TILE_SIZE;
  const sx = wx - camX;
  const sy = wy - camY;

  const pulse = Math.sin(time * 0.006) * 6;
  ctx.fillStyle = 'rgba(0,220,80,0.25)';
  ctx.beginPath();
  ctx.arc(sx, sy, 36 + pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#00ee44';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '22px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(mission.def.goalEmoji, sx, sy - 12);
  ctx.font = 'bold 11px sans-serif';
  ctx.fillStyle = '#007722';
  ctx.fillText('DELIVER HERE', sx, sy + 10);
}

// ─── Waypoint arrow ───────────────────────────────────────────────────────────

export function renderWaypointArrow(
  ctx: CanvasRenderingContext2D,
  mission: ActiveMission,
  vehicle: VehicleState,
  camX: number,
  camY: number,
  time: number
): void {
  // Find nearest uncollected or destination
  let tx: number, ty: number;
  if (mission.phase === 'collecting') {
    const uncollected = mission.collectibles.filter(c => !c.collected);
    if (uncollected.length === 0) return;
    const nearest = uncollected.reduce((a, b) => {
      const da = (a.wx - vehicle.x) ** 2 + (a.wy - vehicle.y) ** 2;
      const db = (b.wx - vehicle.x) ** 2 + (b.wy - vehicle.y) ** 2;
      return da < db ? a : b;
    });
    tx = nearest.wx;
    ty = nearest.wy;
  } else {
    tx = (mission.def.destTx + 0.5) * TILE_SIZE;
    ty = (mission.def.destTy + 0.5) * TILE_SIZE;
  }

  const targetSx = tx - camX;
  const targetSy = ty - camY;
  const margin = 50;
  if (targetSx > margin && targetSx < CANVAS_W - margin && targetSy > margin && targetSy < CANVAS_H - margin) return;

  const vsx = vehicle.x - camX;
  const vsy = vehicle.y - camY;
  const angle = Math.atan2(targetSy - vsy, targetSx - vsx);

  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  const dist = Math.min(cx - 55, cy - 55);
  const ax = cx + Math.cos(angle) * dist;
  const ay = cy + Math.sin(angle) * dist;

  const pulse = 0.85 + Math.sin(time * 0.008) * 0.15;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(angle);
  ctx.scale(pulse, pulse);

  ctx.fillStyle = '#ffcc00';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-10, -12);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-10, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ─── Particles ────────────────────────────────────────────────────────────────

export function renderParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  camX: number,
  camY: number
): void {
  for (const p of particles) {
    const sx = p.x - camX;
    const sy = p.y - camY;
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;

    if (p.type === 'star' || p.type === 'coin') {
      if (p.text) {
        ctx.font = `${p.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.text, sx, sy);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.type === 'confetti') {
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(p.life * 0.1);
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    } else if (p.type === 'smoke') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

// ─── HUD ──────────────────────────────────────────────────────────────────────

export function renderHUD(
  ctx: CanvasRenderingContext2D,
  progress: GameProgress,
  mapName: string,
  mapEmoji: string,
  activeMission: ActiveMission | null,
  toast: Toast | null,
  time: number
): void {
  // Top bar
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, 44);

  // Coins
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#ffdd00';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🪙 ${progress.coins}`, 12, 22);

  // Stars
  ctx.fillStyle = '#ffffaa';
  ctx.fillText(`⭐ ${progress.stars}`, 120, 22);

  // Map name center
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`${mapEmoji} ${mapName}`, CANVAS_W / 2, 22);

  // Controls hint (right)
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = '11px sans-serif';
  ctx.fillText('WASD/Arrows=Drive  SPACE=Action  P=Pause', CANVAS_W - 10, 22);

  // Active mission panel
  if (activeMission) {
    const def = activeMission.def;
    ctx.fillStyle = 'rgba(0,20,40,0.7)';
    ctx.fillRect(0, CANVAS_H - 64, CANVAS_W, 64);

    // Mission title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffee88';
    ctx.font = 'bold 14px sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(`${def.goalEmoji} ${def.title}`, 12, CANVAS_H - 60);

    // Progress for collect missions
    if (activeMission.phase === 'collecting') {
      const total = activeMission.collectibles.length;
      const done = activeMission.collectedCount;
      ctx.fillStyle = '#88ffbb';
      ctx.font = '12px sans-serif';
      ctx.fillText(`Collected: ${done} / ${total}`, 12, CANVAS_H - 40);

      // Progress bar
      const bw = 200;
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(12, CANVAS_H - 20, bw, 10);
      ctx.fillStyle = '#44ee88';
      ctx.fillRect(12, CANVAS_H - 20, bw * (done / total), 10);
    } else {
      ctx.fillStyle = '#aaddff';
      ctx.font = '12px sans-serif';
      ctx.fillText('Drive to the green marker!', 12, CANVAS_H - 40);
    }

    // Timer
    const remaining = getMissionTimeRemaining(activeMission);
    if (remaining !== null) {
      const urgent = remaining < 10;
      const pulse = urgent ? (Math.sin(time * 0.015) > 0 ? '#ff4444' : '#ffaaaa') : '#ffdd44';
      ctx.textAlign = 'right';
      ctx.fillStyle = pulse;
      ctx.font = `bold ${urgent ? '20' : '16'}px sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.fillText(`⏱ ${Math.ceil(remaining)}s`, CANVAS_W - 12, CANVAS_H - 32);
    }
  }

  // Toast notification
  if (toast && toast.life > 0) {
    const alpha = Math.min(1, toast.life / 30, (toast.maxLife - toast.life) / 20 * 3);
    ctx.globalAlpha = alpha;
    const tw = 300, th = toast.sub ? 58 : 40;
    const tx = (CANVAS_W - tw) / 2;
    const ty = CANVAS_H / 2 - 100;
    ctx.fillStyle = toast.color;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(tx, ty, tw, th, 12);
    else ctx.rect(tx, ty, tw, th);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(toast.text, CANVAS_W / 2, toast.sub ? ty + 18 : ty + th / 2);
    if (toast.sub) {
      ctx.font = '12px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText(toast.sub, CANVAS_W / 2, ty + 38);
    }
    ctx.globalAlpha = 1;
  }
}

// ─── Background ───────────────────────────────────────────────────────────────

export function renderBackground(ctx: CanvasRenderingContext2D, theme: GameMap['theme']): void {
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

// ─── Collected count pop ──────────────────────────────────────────────────────

export function renderCollectedCount(
  ctx: CanvasRenderingContext2D,
  mission: ActiveMission,
  camX: number,
  camY: number
): void {
  // Already integrated into HUD progress bar
}
