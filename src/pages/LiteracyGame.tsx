import React, { useState, useEffect } from 'react';
import type { Screen } from '@/components/literacy/types';
import { useGameState } from '@/components/literacy/useGameState';
import HomeScreen from '@/components/literacy/HomeScreen';
import PhonicsActivity from '@/components/literacy/PhonicsActivity';
import BlendingActivity from '@/components/literacy/BlendingActivity';
import SightWordsActivity from '@/components/literacy/SightWordsActivity';
import WordBuildingActivity from '@/components/literacy/WordBuildingActivity';
import ReadingActivity from '@/components/literacy/ReadingActivity';
import ProgressScreen from '@/components/literacy/ProgressScreen';

export default function LiteracyGame() {
  const [screen, setScreen] = useState<Screen>('home');
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [prevLevel, setPrevLevel] = useState(1);
  const [toast, setToast] = useState<{ msg: string; type: 'good' | 'bad' } | null>(null);

  const {
    state,
    addXP,
    markCorrect,
    markAttempt,
    completePhonicsUnit,
    learnSightWords,
    recordBlend,
    recordWordBuilt,
    completeStory,
    recordActivity,
    resetProgress,
  } = useGameState();

  const navigate = (s: Screen) => setScreen(s);

  const showToast = (msg: string, type: 'good' | 'bad' = 'good') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2000);
  };

  const gainXP = (amount: number, message?: string) => {
    const oldLevel = state.player.level;
    addXP(amount);
    if (message) showToast(message, 'good');
    // Check level up after state settles
    setTimeout(() => {
      if (state.player.level > oldLevel) {
        setPrevLevel(oldLevel);
        setShowLevelUp(true);
      }
    }, 300);
  };

  const handlePhonicsComplete = (unitId: string, correct: number, total: number) => {
    const xp = correct * 5 + (correct === total ? 20 : 0);
    gainXP(xp, `+${xp} XP! Phonics done!`);
    if (correct >= Math.ceil(total * 0.75)) completePhonicsUnit(unitId);
    for (let i = 0; i < total; i++) markAttempt();
    for (let i = 0; i < correct; i++) markCorrect();
    recordActivity();
    setScreen('home');
  };

  const handleBlendingComplete = (correct: number, total: number) => {
    const xp = correct * 6;
    gainXP(xp, `+${xp} XP! Nice blending!`);
    recordBlend(correct);
    for (let i = 0; i < total; i++) markAttempt();
    for (let i = 0; i < correct; i++) markCorrect();
    recordActivity();
    setScreen('home');
  };

  const handleSightWordsComplete = (newWords: string[], correct: number, total: number) => {
    const xp = correct * 5 + newWords.length * 10;
    gainXP(xp, `+${xp} XP! ${newWords.length > 0 ? `${newWords.length} new words!` : 'Great review!'}`);
    if (newWords.length > 0) learnSightWords(newWords);
    for (let i = 0; i < total; i++) markAttempt();
    for (let i = 0; i < correct; i++) markCorrect();
    recordActivity();
    setScreen('home');
  };

  const handleWordBuildingComplete = (count: number, correct: number, total: number) => {
    const xp = correct * 8;
    gainXP(xp, `+${xp} XP! Words built!`);
    for (let i = 0; i < correct; i++) recordWordBuilt();
    for (let i = 0; i < total; i++) markAttempt();
    for (let i = 0; i < correct; i++) markCorrect();
    recordActivity();
    setScreen('home');
  };

  const handleReadingComplete = (storyId: string, stars: number, xp: number) => {
    gainXP(xp, `+${xp} XP! Story complete!`);
    completeStory(storyId, stars);
    recordActivity();
    setScreen('home');
  };

  return (
    <div style={{ background: '#0f1117', minHeight: '100vh' }}>
      {screen === 'home' && (
        <HomeScreen state={state} onNavigate={navigate} />
      )}
      {screen === 'phonics' && (
        <PhonicsActivity
          completedUnits={state.progress.phonicsUnitsCompleted}
          onComplete={handlePhonicsComplete}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'blending' && (
        <BlendingActivity
          onComplete={handleBlendingComplete}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'sightwords' && (
        <SightWordsActivity
          learnedWords={state.progress.sightWordsLearned}
          onComplete={handleSightWordsComplete}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'wordbuilding' && (
        <WordBuildingActivity
          onComplete={handleWordBuildingComplete}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'reading' && (
        <ReadingActivity
          storiesRead={state.progress.storiesRead}
          storyStars={state.progress.storyStars}
          onComplete={handleReadingComplete}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'progress' && (
        <ProgressScreen
          state={state}
          onBack={() => setScreen('home')}
          onReset={() => { resetProgress(); setScreen('home'); }}
        />
      )}

      {/* XP Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
          background: toast.type === 'good' ? 'rgba(34,197,94,0.25)' : 'rgba(255,59,59,0.25)',
          border: `2px solid ${toast.type === 'good' ? '#22c55e' : '#ff3b3b'}`,
          borderRadius: 24, padding: '12px 24px',
          fontFamily: 'Fredoka One, cursive', fontSize: 20,
          color: toast.type === 'good' ? '#22c55e' : '#ff6666',
          zIndex: 1000, whiteSpace: 'nowrap',
          animation: 'fadeInUp 0.3s ease',
          pointerEvents: 'none',
        }}>
          {toast.msg}
        </div>
      )}

      {/* Level up modal */}
      {showLevelUp && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, padding: 20 }}>
          <div style={{ background: '#1e2030', borderRadius: 24, padding: '36px 28px', textAlign: 'center', maxWidth: 320, width: '100%', border: '2px solid rgba(255,215,0,0.4)' }}>
            <div style={{ fontSize: 64, marginBottom: 8 }}>🏆</div>
            <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 42, background: 'linear-gradient(135deg, #ffd700, #ff8c00)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 6 }}>
              Level Up!
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#fff', marginBottom: 6 }}>
              You're now Level {state.player.level}!
            </div>
            <div style={{ fontSize: 16, color: '#ffd700', marginBottom: 24 }}>
              Keep racing, Jasper!
            </div>
            <button onClick={() => setShowLevelUp(false)}
              style={{ width: '100%', padding: 16, background: 'linear-gradient(135deg, #ffd700, #ff8c00)', border: 'none', borderRadius: 14, color: '#111', fontFamily: 'Fredoka One, cursive', fontSize: 20, cursor: 'pointer' }}>
              Keep Racing! 🚗
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
