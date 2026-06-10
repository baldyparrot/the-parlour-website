import React, { useState, useEffect, useCallback } from 'react';
import { PHONICS_UNITS } from './data';
import { speak, speakWord } from './speech';
import type { PhonicWord } from './types';

interface Props {
  onComplete: (correct: number, total: number) => void;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function BlendingActivity({ onComplete, onBack }: Props) {
  const allWords: PhonicWord[] = PHONICS_UNITS.flatMap(u => u.words);

  const [words, setWords] = useState<PhonicWord[]>([]);
  const [wIndex, setWIndex] = useState(0);
  const [tappedSounds, setTappedSounds] = useState<number[]>([]);
  const [blended, setBlended] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const [options, setOptions] = useState<PhonicWord[]>([]);
  const [correct, setCorrect] = useState(0);
  const [phase, setPhase] = useState<'blend' | 'pick' | 'done'>('blend');

  useEffect(() => {
    setWords(shuffle(allWords).slice(0, 8));
  }, []);

  const currentWord = words[wIndex];

  useEffect(() => {
    if (!currentWord) return;
    const others = shuffle(allWords.filter(w => w.word !== currentWord.word)).slice(0, 3);
    setOptions(shuffle([currentWord, ...others]));
    setTappedSounds([]);
    setBlended(false);
    setChosen(null);
  }, [wIndex, currentWord?.word]);

  const tapSound = (idx: number) => {
    const sound = currentWord.sounds[idx];
    speak(sound, 0.7);
    setTappedSounds(prev => [...new Set([...prev, idx])]);
  };

  const blend = () => {
    speakWord(currentWord.word);
    setBlended(true);
    setTimeout(() => setPhase('pick'), 800);
  };

  const pickAnswer = (opt: PhonicWord, idx: number) => {
    if (chosen !== null) return;
    setChosen(idx);
    const isCorrect = opt.word === currentWord.word;
    if (isCorrect) {
      setCorrect(c => c + 1);
      speakWord('Yes! ' + currentWord.word);
    } else {
      speakWord('The word was ' + currentWord.word);
    }
    setTimeout(() => {
      if (wIndex + 1 >= words.length) {
        setPhase('done');
      } else {
        setWIndex(i => i + 1);
        setPhase('blend');
      }
    }, 1400);
  };

  if (words.length === 0) return null;

  if (phase === 'done') {
    const stars = correct >= words.length * 0.85 ? 3 : correct >= words.length * 0.65 ? 2 : 1;
    return (
      <GameShell title="Sound Blender" color="#3b7bff" onBack={onBack}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: 72, marginBottom: 8 }}>{'⭐'.repeat(stars)}</div>
          <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 36, color: '#ffd700', marginBottom: 8 }}>
            {stars === 3 ? 'Awesome Blending!' : stars === 2 ? 'Nice Work!' : 'Keep Practicing!'}
          </div>
          <div style={{ fontSize: 18, color: '#fff', marginBottom: 4 }}>{correct}/{words.length} correct</div>
          <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 32 }}>+{correct * 6} XP earned</div>
          <BigBtn color="#3b7bff" onClick={() => onComplete(correct, words.length)}>Back to Home 🏁</BigBtn>
        </div>
      </GameShell>
    );
  }

  if (!currentWord) return null;

  return (
    <GameShell title="Sound Blender" color="#3b7bff" onBack={onBack}>
      <ProgressDots total={words.length} current={wIndex} correct={correct} color="#3b7bff" />

      <div style={{ background: '#1e2030', borderRadius: 18, padding: 20, marginBottom: 14, textAlign: 'center', border: '2px solid rgba(59,123,255,0.2)' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>
          {phase === 'blend' ? 'Tap each sound, then blend!' : 'Which word did you make?'}
        </div>

        {phase === 'blend' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
              {currentWord.sounds.map((s, i) => (
                <React.Fragment key={i}>
                  <button onClick={() => tapSound(i)}
                    style={{ background: tappedSounds.includes(i) ? 'rgba(59,123,255,0.3)' : '#252840', border: `3px solid ${tappedSounds.includes(i) ? '#3b7bff' : 'rgba(255,255,255,0.12)'}`, borderRadius: 14, padding: '18px 16px', minWidth: 66, fontFamily: 'Fredoka One, cursive', fontSize: 36, color: '#fff', cursor: 'pointer', transition: 'all 0.2s', transform: tappedSounds.includes(i) ? 'translateY(-4px)' : 'none', WebkitTapHighlightColor: 'transparent' }}>
                    {s}
                  </button>
                  {i < currentWord.sounds.length - 1 && (
                    <span style={{ fontSize: 22, color: '#94a3b8' }}>+</span>
                  )}
                </React.Fragment>
              ))}
            </div>

            <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>
              Tap all {currentWord.sounds.length} parts first!
            </div>

            <button onClick={blend}
              disabled={tappedSounds.length < currentWord.sounds.length}
              style={{ background: tappedSounds.length >= currentWord.sounds.length ? 'linear-gradient(135deg, #3b7bff, #6644ff)' : '#252840', border: 'none', borderRadius: 14, padding: '14px 32px', color: '#fff', fontFamily: 'Fredoka One, cursive', fontSize: 22, cursor: tappedSounds.length >= currentWord.sounds.length ? 'pointer' : 'default', opacity: tappedSounds.length >= currentWord.sounds.length ? 1 : 0.4, transition: 'all 0.2s', WebkitTapHighlightColor: 'transparent' }}>
              BLEND! 🔊
            </button>
          </>
        )}

        {phase === 'pick' && (
          <>
            <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 52, color: '#ffd700', marginBottom: 4 }}>
              {currentWord.word}
            </div>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{currentWord.picture}</div>
            <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 4 }}>Hint: {currentWord.hint}</div>
          </>
        )}
      </div>

      {phase === 'pick' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {options.map((opt, i) => {
            let bg = '#252840';
            let border = 'rgba(255,255,255,0.1)';
            if (chosen !== null && opt.word === currentWord.word) { bg = 'rgba(34,197,94,0.2)'; border = '#22c55e'; }
            else if (chosen === i && opt.word !== currentWord.word) { bg = 'rgba(255,59,59,0.2)'; border = '#ff3b3b'; }
            return (
              <button key={i} onClick={() => pickAnswer(opt, i)}
                style={{ background: bg, border: `2px solid ${border}`, borderRadius: 14, padding: '14px 10px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, minHeight: 90, transition: 'all 0.15s', WebkitTapHighlightColor: 'transparent' }}>
                <span style={{ fontSize: 38 }}>{opt.picture}</span>
                <span style={{ fontFamily: 'Fredoka One, cursive', fontSize: 18, color: '#fff' }}>{opt.word}</span>
              </button>
            );
          })}
        </div>
      )}
    </GameShell>
  );
}

function GameShell({ title, color, onBack, children }: { title: string; color: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', padding: 16, fontFamily: 'Nunito, sans-serif', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingTop: 4 }}>
        <button onClick={onBack} style={{ width: 40, height: 40, background: '#252840', border: 'none', borderRadius: '50%', color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', WebkitTapHighlightColor: 'transparent' }}>←</button>
        <span style={{ fontFamily: 'Fredoka One, cursive', fontSize: 22, color }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

function ProgressDots({ total, current, correct, color }: { total: number; current: number; correct: number; color: string }) {
  return (
    <div style={{ display: 'flex', gap: 5, marginBottom: 14 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i < current ? '#22c55e' : i === current ? color : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }} />
      ))}
    </div>
  );
}

function BigBtn({ color, onClick, children }: { color: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} style={{ width: '100%', padding: 16, background: color, border: 'none', borderRadius: 14, color: '#fff', fontFamily: 'Fredoka One, cursive', fontSize: 20, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
      {children}
    </button>
  );
}
