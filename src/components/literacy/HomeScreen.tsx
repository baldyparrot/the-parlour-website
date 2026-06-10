import React from 'react';
import type { Screen } from './types';
import type { GameState } from './types';
import { getLevelName, getXPForNextLevel, computeGradeProgress } from './useGameState';
import { PHONICS_UNITS, SIGHT_WORDS, STORIES } from './data';

interface Props {
  state: GameState;
  onNavigate: (screen: Screen) => void;
}

const activities: { screen: Screen; icon: string; label: string; desc: string; color: string; bgColor: string }[] = [
  { screen: 'phonics',      icon: 'A',  label: 'Alphabet Alley',  desc: 'Learn letter sounds',     color: '#ff3b3b', bgColor: 'rgba(255,59,59,0.12)'   },
  { screen: 'blending',     icon: '+',  label: 'Sound Blender',   desc: 'Mix sounds into words',   color: '#3b7bff', bgColor: 'rgba(59,123,255,0.12)'  },
  { screen: 'sightwords',   icon: '★',  label: 'Pit Stop Words',  desc: 'Race with sight words',   color: '#ffd700', bgColor: 'rgba(255,215,0,0.12)'   },
  { screen: 'wordbuilding', icon: '⚙',  label: 'Word Workshop',   desc: 'Build words with letters',color: '#22c55e', bgColor: 'rgba(34,197,94,0.12)'   },
  { screen: 'reading',      icon: '📖', label: 'Story Garage',    desc: 'Read car stories',        color: '#9333ea', bgColor: 'rgba(147,51,234,0.12)'  },
];

export default function HomeScreen({ state, onNavigate }: Props) {
  const { player, progress } = state;
  const levelName = getLevelName(player.level);
  const xpInfo = getXPForNextLevel(player.xp);
  const gradePct = computeGradeProgress(progress);

  const getActivityProgress = (screen: Screen): number => {
    switch (screen) {
      case 'phonics': return Math.round((progress.phonicsUnitsCompleted.length / PHONICS_UNITS.length) * 100);
      case 'sightwords': {
        const total = Object.values(SIGHT_WORDS).flat().length;
        return Math.round((progress.sightWordsLearned.length / total) * 100);
      }
      case 'blending': return Math.min(100, Math.round((progress.wordsBlended / 50) * 100));
      case 'wordbuilding': return Math.min(100, Math.round((progress.wordsBuilt / 30) * 100));
      case 'reading': return Math.round((progress.storiesRead.length / STORIES.length) * 100);
      default: return 0;
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', padding: '16px', fontFamily: 'Nunito, sans-serif', maxWidth: 480, margin: '0 auto' }}>
      {/* Header card */}
      <div style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)', borderRadius: 20, padding: '20px 20px 16px', marginBottom: 14, border: '1px solid rgba(255,215,0,0.15)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ background: 'rgba(255,100,0,0.18)', border: '1px solid rgba(255,140,0,0.35)', borderRadius: 20, padding: '4px 12px', fontSize: 13, fontWeight: 800, color: '#ff8c00' }}>
            {player.streak > 0 ? `🔥 ${player.streak} day${player.streak !== 1 ? 's' : ''}` : '🚗 Let\'s ride!'}
          </div>
          <div style={{ background: 'rgba(255,215,0,0.15)', border: '1px solid rgba(255,215,0,0.3)', borderRadius: 20, padding: '4px 14px', fontSize: 13, fontWeight: 800, color: '#ffd700' }}>
            {levelName}
          </div>
        </div>

        <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 34, lineHeight: 1.1, background: 'linear-gradient(135deg, #ffd700, #ff4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 16 }}>
          Jasper's<br/>Speed Academy
        </div>

        <div style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 5 }}>
            <span>Level {player.level} — {levelName}</span>
            <span>{xpInfo.current} / {xpInfo.next} XP</span>
          </div>
          <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 5, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${xpInfo.pct}%`, background: 'linear-gradient(90deg, #ffd700, #ff8c00)', borderRadius: 5, transition: 'width 0.6s ease' }} />
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, color: '#94a3b8', marginBottom: 5 }}>
            <span>Grade 1 → Grade 2 Progress</span>
            <span>{gradePct}%</span>
          </div>
          <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 5, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${gradePct}%`, background: 'linear-gradient(90deg, #3b7bff, #9333ea)', borderRadius: 5, transition: 'width 0.6s ease' }} />
          </div>
        </div>
      </div>

      {/* Animated car scene */}
      <div style={{ height: 70, position: 'relative', overflow: 'hidden', marginBottom: 14, borderRadius: 12, background: 'linear-gradient(180deg, #0f1117 40%, #1a1a2e 100%)' }}>
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 28, background: '#252840', borderRadius: '0 0 12px 12px' }}>
          <div className="road-dashes" style={{ position: 'absolute', top: 12, left: 0, right: 0, height: 4 }} />
        </div>
        <div className="mascot-car" style={{ position: 'absolute', bottom: 14, left: 24 }}>
          <div style={{ width: 72, height: 24, background: '#ff3b3b', borderRadius: '6px 10px 4px 4px', position: 'relative' }}>
            <div style={{ position: 'absolute', top: -15, left: 12, width: 38, height: 17, background: '#cc2222', borderRadius: '6px 6px 0 0' }} />
            <div style={{ position: 'absolute', top: -13, left: 14, width: 34, height: 13, background: 'rgba(120,200,255,0.7)', borderRadius: '5px 5px 0 0' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 6px', marginTop: -4 }}>
            <div className="wheel" style={{ width: 18, height: 18, background: '#1a1a2e', borderRadius: '50%', border: '3px solid #444' }} />
            <div className="wheel" style={{ width: 18, height: 18, background: '#1a1a2e', borderRadius: '50%', border: '3px solid #444' }} />
          </div>
        </div>
      </div>

      {/* Activity grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
        {activities.slice(0, 4).map(a => {
          const pct = getActivityProgress(a.screen);
          return (
            <button key={a.screen} onClick={() => onNavigate(a.screen)}
              style={{ background: a.bgColor, border: `1.5px solid ${a.color}33`, borderRadius: 16, padding: '14px 12px', color: '#fff', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 4, minHeight: 105, transition: 'transform 0.15s', WebkitTapHighlightColor: 'transparent' }}
              onTouchStart={e => (e.currentTarget.style.transform = 'scale(0.96)')}
              onTouchEnd={e => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <span style={{ fontSize: 26, fontFamily: 'Fredoka One, cursive', color: a.color, fontWeight: 900 }}>{a.icon}</span>
              <span style={{ fontSize: 15, fontFamily: 'Fredoka One, cursive', lineHeight: 1.2 }}>{a.label}</span>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>{a.desc}</span>
              <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginTop: 6, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: a.color, borderRadius: 2 }} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Reading full-width */}
      {(() => {
        const a = activities[4];
        const pct = getActivityProgress(a.screen);
        return (
          <button onClick={() => onNavigate(a.screen)}
            style={{ width: '100%', background: a.bgColor, border: `1.5px solid ${a.color}33`, borderRadius: 16, padding: '14px 18px', color: '#fff', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10, WebkitTapHighlightColor: 'transparent' }}
            onTouchStart={e => (e.currentTarget.style.transform = 'scale(0.98)')}
            onTouchEnd={e => (e.currentTarget.style.transform = 'scale(1)')}
          >
            <span style={{ fontSize: 32 }}>{a.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 17, fontFamily: 'Fredoka One, cursive' }}>{a.label}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 6 }}>{a.desc}</div>
              <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: a.color, borderRadius: 2 }} />
              </div>
            </div>
            <span style={{ fontSize: 20, color: '#94a3b8' }}>→</span>
          </button>
        );
      })()}

      <button onClick={() => onNavigate('progress')}
        style={{ width: '100%', padding: 14, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, color: '#94a3b8', fontFamily: 'Nunito, sans-serif', fontSize: 15, fontWeight: 700, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
        View Progress Report
      </button>
    </div>
  );
}
