import React from 'react';
import type { GameState } from './types';
import { getLevelName, getXPForNextLevel, computeGradeProgress } from './useGameState';
import { PHONICS_UNITS, SIGHT_WORDS, STORIES, CARS, BADGES } from './data';

interface Props {
  state: GameState;
  onBack: () => void;
  onReset: () => void;
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ProgressScreen({ state, onBack, onReset }: Props) {
  const { player, progress } = state;
  const levelName = getLevelName(player.level);
  const xpInfo = getXPForNextLevel(player.xp);
  const gradePct = computeGradeProgress(progress);
  const accuracy = player.totalAttempts > 0 ? Math.round((player.totalCorrect / player.totalAttempts) * 100) : 0;

  const totalSightWords = Object.values(SIGHT_WORDS).flat().length;
  const phoneticsPct = Math.round((progress.phonicsUnitsCompleted.length / PHONICS_UNITS.length) * 100);
  const sightPct = Math.round((progress.sightWordsLearned.length / totalSightWords) * 100);
  const blendPct = Math.min(100, Math.round((progress.wordsBlended / 50) * 100));
  const storyPct = Math.round((progress.storiesRead.length / STORIES.length) * 100);

  const today = new Date().getDay();

  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', padding: 16, fontFamily: 'Nunito, sans-serif', maxWidth: 480, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingTop: 4 }}>
        <button onClick={onBack} style={{ width: 40, height: 40, background: '#252840', border: 'none', borderRadius: '50%', color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', WebkitTapHighlightColor: 'transparent' }}>←</button>
        <span style={{ fontFamily: 'Fredoka One, cursive', fontSize: 22, color: '#ffd700' }}>Progress Report</span>
      </div>

      {/* Grade Progress */}
      <Section title="Grade 1 → Grade 2" color="#ffd700">
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 52, color: '#ffd700' }}>{gradePct}%</div>
          <div style={{ fontSize: 14, color: '#94a3b8' }}>Complete</div>
        </div>
        <div style={{ height: 16, background: 'rgba(255,255,255,0.08)', borderRadius: 8, overflow: 'hidden', marginBottom: 12 }}>
          <div style={{ height: '100%', width: `${gradePct}%`, background: 'linear-gradient(90deg, #3b7bff, #9333ea)', borderRadius: 8, transition: 'width 0.8s ease' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <StatCard value={player.xp} label="Total XP" color="#ffd700" />
          <StatCard value={player.streak} label="Day Streak" color="#ff8c00" />
          <StatCard value={`${accuracy}%`} label="Accuracy" color="#22c55e" />
        </div>
      </Section>

      {/* Level & XP */}
      <Section title="Level Progress" color="#3b7bff">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontFamily: 'Fredoka One, cursive', fontSize: 18, color: '#fff' }}>
            Level {player.level} — {levelName}
          </span>
          <span style={{ fontSize: 13, color: '#94a3b8' }}>{xpInfo.current}/{xpInfo.next} XP</span>
        </div>
        <div style={{ height: 12, background: 'rgba(255,255,255,0.08)', borderRadius: 6, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${xpInfo.pct}%`, background: 'linear-gradient(90deg, #ffd700, #ff8c00)', borderRadius: 6, transition: 'width 0.6s ease' }} />
        </div>
      </Section>

      {/* Skills */}
      <Section title="Skills Breakdown" color="#22c55e">
        <SkillRow label="Phonics" pct={phoneticsPct} color="#ff3b3b" />
        <SkillRow label="Sight Words" pct={sightPct} color="#ffd700" />
        <SkillRow label="Blending" pct={blendPct} color="#3b7bff" />
        <SkillRow label="Reading" pct={storyPct} color="#9333ea" />
      </Section>

      {/* Weekly Activity */}
      <Section title="This Week's Activity" color="#9333ea">
        <div style={{ display: 'flex', alignItems: 'flex-end', height: 90, gap: 6, marginBottom: 6 }}>
          {DAY_LABELS.map((day, i) => {
            const count = progress.weeklyActivity[i] ?? 0;
            const maxCount = Math.max(...progress.weeklyActivity, 1);
            const h = Math.max(6, Math.round((count / maxCount) * 80));
            return (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{ width: '100%', height: h, background: i === today ? 'rgba(255,215,0,0.6)' : 'rgba(147,51,234,0.4)', borderRadius: 4, transition: 'height 0.5s ease' }} />
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {DAY_LABELS.map((day, i) => (
            <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 10, fontWeight: 700, color: i === today ? '#ffd700' : '#94a3b8' }}>{day}</div>
          ))}
        </div>
      </Section>

      {/* Car Collection */}
      <Section title="Car Collection" color="#ffd700">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {CARS.map(car => {
            const unlocked = player.xp >= car.xpRequired;
            return (
              <div key={car.id} style={{ background: '#252840', borderRadius: 12, padding: '14px 8px', textAlign: 'center', border: `2px solid ${unlocked ? car.color + '44' : 'rgba(255,255,255,0.06)'}`, opacity: unlocked ? 1 : 0.4 }}>
                <div style={{ fontSize: 32, marginBottom: 4 }}>{car.emoji}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: unlocked ? car.color : '#94a3b8', lineHeight: 1.3 }}>{car.name}</div>
                {!unlocked && <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 3 }}>{car.xpRequired} XP</div>}
              </div>
            );
          })}
        </div>
      </Section>

      {/* Badges */}
      <Section title="Badges" color="#ff8c00">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
          {BADGES.map(badge => {
            const earned = progress.badgesEarned.includes(badge.id);
            return (
              <div key={badge.id} style={{ background: earned ? 'rgba(255,215,0,0.08)' : '#252840', borderRadius: 12, padding: '12px 8px', textAlign: 'center', border: `2px solid ${earned ? 'rgba(255,215,0,0.3)' : 'rgba(255,255,255,0.06)'}`, opacity: earned ? 1 : 0.4 }}>
                <div style={{ fontSize: 26, marginBottom: 4 }}>{badge.icon}</div>
                <div style={{ fontSize: 9, fontWeight: 700, color: earned ? '#ffd700' : '#94a3b8', lineHeight: 1.3 }}>{badge.name}</div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Phonics Units Completed */}
      <Section title="Phonics Units" color="#ff3b3b">
        {PHONICS_UNITS.map(unit => {
          const done = progress.phonicsUnitsCompleted.includes(unit.id);
          return (
            <div key={unit.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, padding: '10px 12px', background: '#252840', borderRadius: 10, border: `1.5px solid ${done ? '#22c55e44' : 'rgba(255,255,255,0.06)'}` }}>
              <span style={{ fontSize: 20, flexShrink: 0 }}>{done ? '✅' : '⬜'}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: done ? '#22c55e' : '#94a3b8' }}>{unit.name}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Phase {unit.phase} · {unit.words.length} words</div>
              </div>
            </div>
          );
        })}
      </Section>

      <button onClick={() => { if (window.confirm('Reset ALL progress? This cannot be undone.')) onReset(); }}
        style={{ width: '100%', padding: 14, background: 'rgba(255,59,59,0.1)', border: '2px solid rgba(255,59,59,0.2)', borderRadius: 14, color: 'rgba(255,100,100,0.7)', fontFamily: 'Nunito, sans-serif', fontSize: 14, fontWeight: 700, cursor: 'pointer', WebkitTapHighlightColor: 'transparent', marginTop: 8 }}>
        Reset All Progress
      </button>
    </div>
  );
}

function Section({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#1e2030', borderRadius: 18, padding: '18px 16px', marginBottom: 12, border: '2px solid rgba(255,255,255,0.05)' }}>
      <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 17, color, marginBottom: 14 }}>{title}</div>
      {children}
    </div>
  );
}

function StatCard({ value, label, color }: { value: string | number; label: string; color: string }) {
  return (
    <div style={{ background: '#252840', borderRadius: 12, padding: '12px 8px', textAlign: 'center' }}>
      <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 24, color }}>{value}</div>
      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{label}</div>
    </div>
  );
}

function SkillRow({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
      <span style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8', minWidth: 90 }}>{label}</span>
      <div style={{ flex: 1, height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 5, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 5, transition: 'width 0.6s ease' }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: 700, color, minWidth: 36, textAlign: 'right' }}>{pct}%</span>
    </div>
  );
}
