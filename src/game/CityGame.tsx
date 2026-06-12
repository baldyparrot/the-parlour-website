import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  VehicleState, GameMap, ActiveMission, GameProgress,
  Particle, Toast, GamePhase, MissionDef, NPC
} from './types';
import { ALL_MAPS, TILE_SIZE } from './maps';
import {
  createVehicle, updateVehicle, updateCamera,
  findNearbyNPC, isNearDestination, checkCollectibles,
  startMission, getMissionTimeRemaining, isMissionExpired,
  spawnMissionCompleteParticles, spawnCollectParticles, spawnDriveSmoke,
  updateParticles, calcMissionReward, getNextMission,
  UPGRADE_COSTS, canAfford,
} from './engine';
import {
  renderBackground, renderMap, renderVehicle, renderNPCs,
  renderDestination, renderWaypointArrow, renderParticles, renderHUD,
} from './renderer';

const CANVAS_W = 800;
const CANVAS_H = 600;

const DEFAULT_PROGRESS: GameProgress = {
  coins: 0,
  stars: 0,
  currentMapId: 1,
  unlockedMapIds: [1],
  completedMissionIds: [],
  speedLevel: 0,
  handlingLevel: 0,
  vehicleSkin: 0,
  totalMissions: 0,
};

// ─── Mutable game state (no re-render) ────────────────────────────────────────

interface GameStateRef {
  vehicle: VehicleState;
  camera: { x: number; y: number };
  particles: Particle[];
  nearNPC: NPC | null;
  nearDest: boolean;
  activeMission: ActiveMission | null;
  toast: Toast | null;
  time: number;
  map: GameMap;
  progress: GameProgress;
}

// ─── Shop overlay ─────────────────────────────────────────────────────────────

const UpgradeButton: React.FC<{
  label: string;
  emoji: string;
  level: number;
  maxLevel: number;
  cost: number;
  canAffordIt: boolean;
  onBuy: () => void;
}> = ({ label, emoji, level, maxLevel, cost, canAffordIt, onBuy }) => (
  <div style={{
    background: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: '12px 16px',
    marginBottom: 10,
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  }}>
    <span style={{ fontSize: 28 }}>{emoji}</span>
    <div style={{ flex: 1 }}>
      <div style={{ fontWeight: 'bold', color: '#fff', fontSize: 14 }}>{label}</div>
      <div style={{ display: 'flex', gap: 4, marginTop: 4 }}>
        {Array.from({ length: maxLevel }).map((_, i) => (
          <div key={i} style={{
            width: 16, height: 8, borderRadius: 4,
            background: i < level ? '#ffdd00' : 'rgba(255,255,255,0.2)',
          }} />
        ))}
      </div>
    </div>
    {level < maxLevel ? (
      <button
        onClick={onBuy}
        disabled={!canAffordIt}
        style={{
          background: canAffordIt ? '#ffdd00' : 'rgba(255,255,255,0.2)',
          color: canAffordIt ? '#222' : '#888',
          border: 'none',
          borderRadius: 8,
          padding: '6px 14px',
          fontWeight: 'bold',
          cursor: canAffordIt ? 'pointer' : 'not-allowed',
          fontSize: 13,
          whiteSpace: 'nowrap',
        }}
      >
        🪙 {cost}
      </button>
    ) : (
      <span style={{ color: '#44ff88', fontWeight: 'bold', fontSize: 13 }}>MAX!</span>
    )}
  </div>
);

// ─── Main Game Component ───────────────────────────────────────────────────────

const CityGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const stateRef = useRef<GameStateRef | null>(null);
  const rafRef = useRef<number>(0);

  const [phase, setPhase] = useState<GamePhase>('menu');
  const [progress, setProgress] = useState<GameProgress>(DEFAULT_PROGRESS);
  const [missionCompleteInfo, setMissionCompleteInfo] = useState<{ coins: number; stars: number; title: string } | null>(null);
  const [shopProgress, setShopProgress] = useState<GameProgress>(DEFAULT_PROGRESS);
  const [pendingMission, setPendingMission] = useState<{ def: MissionDef; npc: NPC } | null>(null);

  // ── Init game state ────────────────────────────────────────────────────────

  const initGameState = useCallback((prog: GameProgress) => {
    const map = ALL_MAPS.find(m => m.id === prog.currentMapId) ?? ALL_MAPS[0];
    const wx = (map.spawnTx + 0.5) * TILE_SIZE;
    const wy = (map.spawnTy + 0.5) * TILE_SIZE;
    stateRef.current = {
      vehicle: createVehicle(wx, wy, prog),
      camera: { x: wx - CANVAS_W / 2, y: wy - CANVAS_H / 2 },
      particles: [],
      nearNPC: null,
      nearDest: false,
      activeMission: null,
      toast: null,
      time: 0,
      map,
      progress: prog,
    };
  }, []);

  // ── Input handlers ─────────────────────────────────────────────────────────

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.key);
      if (e.key === ' ') e.preventDefault();
      if (e.key === 'p' || e.key === 'P') {
        setPhase(prev => prev === 'playing' ? 'paused' : (prev === 'paused' ? 'playing' : prev));
      }
    };
    const onUp = (e: KeyboardEvent) => keysRef.current.delete(e.key);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => { window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp); };
  }, []);

  // ── Game loop ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (phase !== 'playing' || !stateRef.current) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = 0;

    const loop = (timestamp: number) => {
      if (!stateRef.current) return;
      const rawDt = lastTime === 0 ? 0.016 : (timestamp - lastTime) / 1000;
      lastTime = timestamp;
      const dt = Math.min(rawDt, 0.05);
      const gs = stateRef.current;
      gs.time += 1;

      // Update vehicle
      gs.vehicle = updateVehicle(gs.vehicle, keysRef.current, dt, gs.map.tiles);

      // Smoke particles
      gs.particles.push(...spawnDriveSmoke(gs.vehicle.x, gs.vehicle.y, gs.vehicle.speed));

      // Camera
      gs.camera = updateCamera(gs.camera, gs.vehicle, gs.map);

      // NPC proximity
      gs.nearNPC = findNearbyNPC(gs.vehicle, gs.map.npcs, gs.activeMission);

      // Space key: interact
      if (keysRef.current.has(' ') && gs.nearNPC && !gs.activeMission) {
        keysRef.current.delete(' ');
        const npc = gs.nearNPC;
        const def = getNextMission(npc, gs.map.missions, gs.progress.completedMissionIds);
        if (def) {
          setPendingMission({ def, npc });
          setPhase('paused');
        }
      }

      // Mission logic
      if (gs.activeMission) {
        // Check for mission expiry
        if (isMissionExpired(gs.activeMission)) {
          gs.toast = {
            text: '⏰ Time\'s Up! Mission Failed!',
            sub: 'Try again - you can do it!',
            life: 120, maxLife: 120,
            color: 'rgba(200,40,40,0.9)',
          };
          gs.activeMission = null;
        } else if (gs.activeMission.phase === 'collecting') {
          // Check collectible pickups
          const result = checkCollectibles(gs.vehicle, gs.activeMission);
          const freshPickups = result.collected;
          if (freshPickups > 0) {
            gs.activeMission = result.mission;
            gs.particles.push(...spawnCollectParticles(gs.vehicle.x, gs.vehicle.y - 20, gs.activeMission.def.goalEmoji));
          }
          // All collected → go to destination
          if (gs.activeMission.collectibles.every(c => c.collected)) {
            gs.activeMission = { ...gs.activeMission, phase: 'deliver' };
            gs.toast = {
              text: '🎉 All collected! Go to the marker!',
              life: 90, maxLife: 90,
              color: 'rgba(0,120,60,0.9)',
            };
          }
        } else {
          // Deliver phase
          if (isNearDestination(gs.vehicle, gs.activeMission) && keysRef.current.has(' ')) {
            keysRef.current.delete(' ');
            const reward = calcMissionReward(gs.activeMission);
            gs.progress = {
              ...gs.progress,
              coins: gs.progress.coins + reward.coins,
              stars: gs.progress.stars + reward.stars,
              completedMissionIds: [...gs.progress.completedMissionIds, gs.activeMission.def.id],
              totalMissions: gs.progress.totalMissions + 1,
            };
            gs.particles.push(...spawnMissionCompleteParticles(gs.vehicle.x, gs.vehicle.y));
            const completedTitle = gs.activeMission.def.title;
            gs.activeMission = null;
            setProgress({ ...gs.progress });
            setMissionCompleteInfo({ ...reward, title: completedTitle });
            setPhase('missioncomplete');
          } else if (isNearDestination(gs.vehicle, gs.activeMission) && !keysRef.current.has(' ')) {
            // Show press space prompt via toast (once)
            if (!gs.toast || gs.toast.text !== '📦 Press SPACE to deliver!') {
              gs.toast = {
                text: '📦 Press SPACE to deliver!',
                life: 90, maxLife: 90,
                color: 'rgba(0,80,160,0.9)',
              };
            }
          }
        }
      }

      // Toast countdown
      if (gs.toast) {
        gs.toast = { ...gs.toast, life: gs.toast.life - 1 };
        if (gs.toast.life <= 0) gs.toast = null;
      }

      // Particles
      gs.particles = updateParticles(gs.particles);
      if (gs.particles.length > 200) gs.particles = gs.particles.slice(-200);

      // Render
      renderBackground(ctx, gs.map.theme);
      ctx.save();
      // No global camera transform: renderer handles it via camX/camY
      renderMap(ctx, gs.map, gs.camera.x, gs.camera.y);
      if (gs.activeMission) {
        renderDestination(ctx, gs.activeMission, gs.camera.x, gs.camera.y, gs.time);
        renderWaypointArrow(ctx, gs.activeMission, gs.vehicle, gs.camera.x, gs.camera.y, gs.time);
      }
      renderNPCs(ctx, gs.map.npcs, gs.nearNPC, gs.camera.x, gs.camera.y, gs.time);
      renderVehicle(ctx, gs.vehicle, gs.camera.x, gs.camera.y);
      renderParticles(ctx, gs.particles, gs.camera.x, gs.camera.y);
      renderHUD(ctx, gs.progress, gs.map.name, gs.map.emoji, gs.activeMission, gs.toast, gs.time);
      ctx.restore();

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase]);

  // ── Actions ────────────────────────────────────────────────────────────────

  const startGame = (prog: GameProgress) => {
    initGameState(prog);
    setPhase('playing');
  };

  const acceptMission = () => {
    if (!pendingMission || !stateRef.current) return;
    stateRef.current.activeMission = startMission(pendingMission.def, pendingMission.npc.id);
    stateRef.current.toast = {
      text: `${pendingMission.def.goalEmoji} ${pendingMission.def.title}`,
      sub: pendingMission.def.story.length > 55 ? pendingMission.def.story.slice(0, 55) + '…' : pendingMission.def.story,
      life: 150, maxLife: 150,
      color: 'rgba(10,80,160,0.9)',
    };
    setPendingMission(null);
    setPhase('playing');
  };

  const buyUpgrade = (type: 'speed' | 'handling' | 'skin') => {
    setShopProgress(prev => {
      const level = type === 'skin' ? prev.vehicleSkin : (type === 'speed' ? prev.speedLevel : prev.handlingLevel);
      const costs = UPGRADE_COSTS[type];
      const cost = costs[level + 1];
      if (!cost || prev.coins < cost) return prev;
      const updated = {
        ...prev,
        coins: prev.coins - cost,
        speedLevel: type === 'speed' ? prev.speedLevel + 1 : prev.speedLevel,
        handlingLevel: type === 'handling' ? prev.handlingLevel + 1 : prev.handlingLevel,
        vehicleSkin: type === 'skin' ? (prev.vehicleSkin + 1) % 4 : prev.vehicleSkin,
      };
      if (stateRef.current) stateRef.current.progress = updated;
      return updated;
    });
  };

  const openShop = () => {
    setShopProgress(progress);
    setPhase('shop');
  };

  const closeShop = () => {
    setProgress(shopProgress);
    if (stateRef.current) {
      stateRef.current.progress = shopProgress;
      stateRef.current.vehicle = createVehicle(stateRef.current.vehicle.x, stateRef.current.vehicle.y, shopProgress);
    }
    setPhase('playing');
  };

  const openMapSelect = () => setPhase('mapselect');

  const selectMap = (mapId: number) => {
    const newProg = { ...progress, currentMapId: mapId };
    setProgress(newProg);
    startGame(newProg);
  };

  const continuePlaying = () => {
    setMissionCompleteInfo(null);
    setPhase('playing');
  };

  // ── Rendered overlays ──────────────────────────────────────────────────────

  const overlayStyle: React.CSSProperties = {
    position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexDirection: 'column',
    background: 'rgba(0,0,0,0.75)', color: '#fff', fontFamily: 'sans-serif',
    zIndex: 10,
  };

  const btnStyle: React.CSSProperties = {
    background: '#ffdd00', color: '#222', border: 'none', borderRadius: 12,
    padding: '12px 28px', fontSize: 16, fontWeight: 'bold',
    cursor: 'pointer', margin: '6px', minWidth: 160,
  };

  const secondaryBtn: React.CSSProperties = {
    ...btnStyle, background: 'rgba(255,255,255,0.15)', color: '#fff',
  };

  return (
    <div style={{ position: 'relative', width: CANVAS_W, height: CANVAS_H, display: 'inline-block', outline: 'none' }}>
      <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} style={{ display: 'block' }} />

      {/* ── MENU ──────────────────────────────────────────── */}
      {phase === 'menu' && (
        <div style={{ ...overlayStyle, background: 'linear-gradient(135deg,#1a3060,#0a5020)' }}>
          <div style={{ fontSize: 60, marginBottom: 8 }}>🚗</div>
          <div style={{ fontSize: 32, fontWeight: 'bold', color: '#ffdd00', marginBottom: 4 }}>City Helper!</div>
          <div style={{ fontSize: 16, color: '#aaddff', marginBottom: 28, textAlign: 'center', maxWidth: 360 }}>
            Drive around the city helping people, delivering packages and completing fun missions!
          </div>
          <button style={btnStyle} onClick={() => startGame(progress)}>
            🚀 Start Driving!
          </button>
          <div style={{ marginTop: 20, fontSize: 13, color: 'rgba(255,255,255,0.6)', textAlign: 'center' }}>
            <div>🕹️ WASD / Arrow Keys = Drive</div>
            <div>SPACE = Talk to people &amp; Deliver</div>
            <div>P = Pause</div>
          </div>
        </div>
      )}

      {/* ── PAUSED + PENDING MISSION ──────────────────────── */}
      {phase === 'paused' && pendingMission && (
        <div style={overlayStyle}>
          <div style={{
            background: 'rgba(10,30,80,0.97)', borderRadius: 20, padding: '30px 36px',
            maxWidth: 400, textAlign: 'center', border: '2px solid rgba(255,255,255,0.15)',
          }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>{pendingMission.npc.emoji}</div>
            <div style={{ fontSize: 18, fontWeight: 'bold', color: '#ffdd00', marginBottom: 6 }}>
              {pendingMission.npc.name} says:
            </div>
            <div style={{ fontStyle: 'italic', color: '#aaddff', marginBottom: 14, lineHeight: 1.5 }}>
              "{pendingMission.def.story}"
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.1)', borderRadius: 10,
              padding: '10px 14px', marginBottom: 16,
            }}>
              <div style={{ color: '#ffee88', fontWeight: 'bold', fontSize: 15 }}>
                {pendingMission.def.goalEmoji} {pendingMission.def.title}
              </div>
              <div style={{ color: '#88ffcc', fontSize: 13, marginTop: 4 }}>
                Reward: 🪙 {pendingMission.def.reward} coins
                {pendingMission.def.timeLimit ? ` · ⏱ ${pendingMission.def.timeLimit}s` : ''}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button style={btnStyle} onClick={acceptMission}>
                ✅ Accept!
              </button>
              <button style={secondaryBtn} onClick={() => { setPendingMission(null); setPhase('playing'); }}>
                ❌ No thanks
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── PAUSED (normal) ───────────────────────────────── */}
      {phase === 'paused' && !pendingMission && (
        <div style={overlayStyle}>
          <div style={{ fontSize: 32, fontWeight: 'bold', marginBottom: 20 }}>⏸ Paused</div>
          <button style={btnStyle} onClick={() => setPhase('playing')}>▶️ Continue</button>
          <button style={secondaryBtn} onClick={openShop}>🛒 Upgrade Shop</button>
          <button style={secondaryBtn} onClick={openMapSelect}>🗺️ Change Map</button>
          <button style={{ ...secondaryBtn, marginTop: 10 }} onClick={() => setPhase('menu')}>🏠 Main Menu</button>
        </div>
      )}

      {/* ── MISSION COMPLETE ──────────────────────────────── */}
      {phase === 'missioncomplete' && missionCompleteInfo && (
        <div style={overlayStyle}>
          <div style={{
            background: 'rgba(0,60,20,0.97)', borderRadius: 20, padding: '30px 40px',
            textAlign: 'center', border: '2px solid #44ff88', maxWidth: 380,
          }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🎉</div>
            <div style={{ fontSize: 22, fontWeight: 'bold', color: '#44ff88', marginBottom: 6 }}>
              Mission Complete!
            </div>
            <div style={{ fontSize: 15, color: '#aaffcc', marginBottom: 16 }}>
              {missionCompleteInfo.title}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 18 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28 }}>🪙</div>
                <div style={{ fontWeight: 'bold', fontSize: 22, color: '#ffdd00' }}>+{missionCompleteInfo.coins}</div>
                <div style={{ fontSize: 11, color: '#aaa' }}>coins</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28 }}>⭐</div>
                <div style={{ fontWeight: 'bold', fontSize: 22, color: '#ffdd00' }}>+{missionCompleteInfo.stars}</div>
                <div style={{ fontSize: 11, color: '#aaa' }}>stars</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28 }}>📊</div>
                <div style={{ fontWeight: 'bold', fontSize: 22, color: '#88ccff' }}>{progress.totalMissions}</div>
                <div style={{ fontSize: 11, color: '#aaa' }}>total</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button style={btnStyle} onClick={continuePlaying}>
                ▶️ Keep Going!
              </button>
              <button style={secondaryBtn} onClick={openShop}>
                🛒 Shop
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SHOP ──────────────────────────────────────────── */}
      {phase === 'shop' && (
        <div style={overlayStyle}>
          <div style={{
            background: 'rgba(10,20,50,0.97)', borderRadius: 20, padding: '24px 32px',
            width: 360, border: '2px solid rgba(255,255,255,0.15)',
          }}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{ fontSize: 28, fontWeight: 'bold', color: '#ffdd00' }}>🛒 Upgrade Shop</div>
              <div style={{ color: '#aaa', fontSize: 13 }}>🪙 {shopProgress.coins} coins available</div>
            </div>

            <UpgradeButton
              label="Speed Boost"
              emoji="⚡"
              level={shopProgress.speedLevel}
              maxLevel={4}
              cost={UPGRADE_COSTS.speed[shopProgress.speedLevel + 1] ?? 0}
              canAffordIt={shopProgress.speedLevel < 4 && canAfford(shopProgress, UPGRADE_COSTS.speed[shopProgress.speedLevel + 1])}
              onBuy={() => buyUpgrade('speed')}
            />
            <UpgradeButton
              label="Better Handling"
              emoji="🔧"
              level={shopProgress.handlingLevel}
              maxLevel={4}
              cost={UPGRADE_COSTS.handling[shopProgress.handlingLevel + 1] ?? 0}
              canAffordIt={shopProgress.handlingLevel < 4 && canAfford(shopProgress, UPGRADE_COSTS.handling[shopProgress.handlingLevel + 1])}
              onBuy={() => buyUpgrade('handling')}
            />
            <UpgradeButton
              label={`Car Color (${['Blue', 'Red', 'Green', 'Orange'][shopProgress.vehicleSkin % 4]})`}
              emoji={['🔵', '🔴', '🟢', '🟡'][shopProgress.vehicleSkin % 4]}
              level={shopProgress.vehicleSkin}
              maxLevel={3}
              cost={shopProgress.vehicleSkin < 3 ? UPGRADE_COSTS.skin[shopProgress.vehicleSkin + 1] : 0}
              canAffordIt={shopProgress.vehicleSkin < 3 && canAfford(shopProgress, UPGRADE_COSTS.skin[shopProgress.vehicleSkin + 1])}
              onBuy={() => buyUpgrade('skin')}
            />

            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button style={btnStyle} onClick={closeShop}>✅ Done!</button>
            </div>
          </div>
        </div>
      )}

      {/* ── MAP SELECT ────────────────────────────────────── */}
      {phase === 'mapselect' && (
        <div style={overlayStyle}>
          <div style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#ffdd00' }}>
            🗺️ Choose a Map
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            {ALL_MAPS.map(map => {
              const unlocked = progress.unlockedMapIds.includes(map.id);
              return (
                <div
                  key={map.id}
                  style={{
                    background: unlocked ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.4)',
                    borderRadius: 16, padding: '20px 24px', textAlign: 'center',
                    border: `2px solid ${unlocked ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)'}`,
                    cursor: unlocked ? 'pointer' : 'not-allowed', width: 150,
                    opacity: unlocked ? 1 : 0.6,
                    transition: 'transform 0.1s',
                  }}
                  onClick={() => unlocked && selectMap(map.id)}
                >
                  <div style={{ fontSize: 40 }}>{unlocked ? map.emoji : '🔒'}</div>
                  <div style={{ fontWeight: 'bold', color: '#fff', marginTop: 8, fontSize: 14 }}>{map.name}</div>
                  <div style={{ color: '#aaa', fontSize: 11, marginTop: 4 }}>{map.subtitle}</div>
                  {!unlocked && (
                    <div style={{ color: '#ffdd00', fontSize: 13, marginTop: 10 }}>🪙 {map.unlockCost}</div>
                  )}
                  {unlocked && progress.currentMapId !== map.id && (
                    <button style={{ ...btnStyle, marginTop: 10, padding: '6px 14px', fontSize: 13 }}>
                      Play!
                    </button>
                  )}
                  {unlocked && progress.currentMapId === map.id && (
                    <div style={{ color: '#44ff88', fontSize: 13, marginTop: 10 }}>✅ Current</div>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 20, color: '#aaa', fontSize: 13 }}>
            Complete missions to earn coins and unlock new maps!
          </div>
          <button style={{ ...secondaryBtn, marginTop: 16 }} onClick={() => setPhase(stateRef.current ? 'playing' : 'menu')}>
            ← Back
          </button>

          {/* Unlock buttons */}
          {ALL_MAPS.filter(m => !progress.unlockedMapIds.includes(m.id) && progress.coins >= m.unlockCost).map(map => (
            <button
              key={map.id}
              style={{ ...btnStyle, marginTop: 8 }}
              onClick={() => {
                const updated = {
                  ...progress,
                  coins: progress.coins - map.unlockCost,
                  unlockedMapIds: [...progress.unlockedMapIds, map.id],
                };
                setProgress(updated);
                if (stateRef.current) stateRef.current.progress = updated;
              }}
            >
              Unlock {map.name} for 🪙 {map.unlockCost}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CityGame;
