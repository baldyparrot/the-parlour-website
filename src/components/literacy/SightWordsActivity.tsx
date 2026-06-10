import React, { useState, useEffect, useCallback } from 'react';
import { SIGHT_WORDS } from './data';
import { speakWord } from './speech';

interface Props {
  learnedWords: string[];
  onComplete: (newWords: string[], correct: number, total: number) => void;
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

export default function SightWordsActivity({ learnedWords, onComplete, onBack }: Props) {
  const allWords = Object.values(SIGHT_WORDS).flat();

  // Prioritize unlearned words, fill with review words
  const newWords = allWords.filter(w => !learnedWords.includes(w));
  const reviewWords = shuffle(learnedWords).slice(0, 3);
  const pool = shuffle([...newWords.slice(0, 7), ...reviewWords]);
  const sessionWords = pool.slice(0, 10);

  const [words] = useState<string[]>(sessionWords);
  const [wIndex, setWIndex] = useState(0);
  const [carPosition, setCarPosition] = useState(5);
  const [options, setOptions] = useState<string[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [wrongShake, setWrongShake] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (words.length === 0) return;
    buildOptions(wIndex);
  }, [wIndex, words.length]);

  const buildOptions = (idx: number) => {
    if (idx >= words.length) return;
    const target = words[idx];
    const distractors = shuffle(allWords.filter(w => w !== target)).slice(0, 3);
    setOptions(shuffle([target, ...distractors]));
    setChosen(null);
  };

  const handleAnswer = (opt: string, idx: number) => {
    if (chosen !== null) return;
    setChosen(idx);
    const isCorrect = opt === words[wIndex];

    if (isCorrect) {
      setCorrect(c => c + 1);
      speakWord(words[wIndex]);
      const newPos = Math.min(90, carPosition + Math.floor(80 / words.length));
      setCarPosition(newPos);
    } else {
      speakWord('Try again. The word is ' + words[wIndex]);
      setWrongShake(true);
      setTimeout(() => setWrongShake(false), 500);
    }

    setTimeout(() => {
      if (wIndex + 1 >= words.length) {
        setDone(true);
      } else {
        setWIndex(i => i + 1);
      }
    }, 1300);
  };

  if (words.length === 0) {
    return (
      <GameShell title="Pit Stop Words" color="#ffd700" onBack={onBack}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏆</div>
          <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 26, color: '#ffd700' }}>All sight words learned!</div>
          <div style={{ fontSize: 14, color: '#94a3b8', marginTop: 8, marginBottom: 24 }}>Amazing work, Jasper!</div>
          <BigBtn color="#ffd700" onClick={() => onComplete([], 0, 0)}>Back to Home</BigBtn>
        </div>
      </GameShell>
    );
  }

  if (done) {
    const stars = correct >= words.length * 0.85 ? 3 : correct >= words.length * 0.65 ? 2 : 1;
    const newLearned = words.filter(w => !learnedWords.includes(w));
    return (
      <GameShell title="Pit Stop Words" color="#ffd700" onBack={onBack}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: 72, marginBottom: 8 }}>{'⭐'.repeat(stars)}</div>
          <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 36, color: '#ffd700', marginBottom: 8 }}>
            {stars === 3 ? 'Race Complete!' : stars === 2 ? 'Great Drive!' : 'Keep Racing!'}
          </div>
          <div style={{ fontSize: 18, color: '#fff', marginBottom: 4 }}>{correct}/{words.length} correct</div>
          {newLearned.length > 0 && (
            <div style={{ fontSize: 14, color: '#22c55e', marginBottom: 4 }}>+{newLearned.length} new words learned!</div>
          )}
          <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 32 }}>+{correct * 5} XP earned</div>
          <BigBtn color="#ffd700" onClick={() => onComplete(newLearned, correct, words.length)}>Back to Home 🏁</BigBtn>
        </div>
      </GameShell>
    );
  }

  const currentWord = words[wIndex];

  return (
    <GameShell title="Pit Stop Words" color="#ffd700" onBack={onBack}>
      <ProgressBar current={wIndex} total={words.length} />

      {/* Race track */}
      <div style={{ background: '#1e2030', borderRadius: 14, padding: '12px 12px 8px', marginBottom: 14, border: '2px solid rgba(255,215,0,0.12)', overflow: 'hidden' }}>
        <div style={{ height: 50, background: '#2a2a2a', borderRadius: 8, position: 'relative', marginBottom: 8, overflow: 'hidden' }}>
          {/* Road dashes */}
          <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 3, marginTop: -1.5, background: 'repeating-linear-gradient(90deg, #ffd700 0px, #ffd700 18px, transparent 18px, transparent 36px)' }} className="road-scroll" />
          {/* Finish flag */}
          <div style={{ position: 'absolute', right: 6, top: 0, bottom: 0, width: 14, background: 'repeating-linear-gradient(0deg, #000 0px, #000 7px, #fff 7px, #fff 14px)', borderRadius: '0 4px 4px 0', opacity: 0.8 }} />
          {/* Car */}
          <div style={{ position: 'absolute', bottom: 6, left: `${carPosition}%`, transition: 'left 0.4s ease', fontSize: 26, lineHeight: 1 }}>🏎️</div>
        </div>
        <div style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: '#94a3b8' }}>
          {wIndex + 1} / {words.length} words
        </div>
      </div>

      {/* Word to identify */}
      <div style={{ background: '#1e2030', borderRadius: 18, padding: '20px 20px 16px', marginBottom: 14, textAlign: 'center', border: '2px solid rgba(255,215,0,0.15)' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>
          Find this word:
        </div>
        <div
          onClick={() => speakWord(currentWord)}
          style={{ fontFamily: 'Fredoka One, cursive', fontSize: 58, color: '#ffd700', cursor: 'pointer', lineHeight: 1, marginBottom: 6 }}>
          {currentWord}
        </div>
        <div style={{ fontSize: 12, color: '#94a3b8' }}>Tap to hear it</div>
      </div>

      {/* Options */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {options.map((opt, i) => {
          let bg = '#252840';
          let border = 'rgba(255,255,255,0.1)';
          if (chosen !== null && opt === currentWord) { bg = 'rgba(34,197,94,0.2)'; border = '#22c55e'; }
          else if (chosen === i && opt !== currentWord) { bg = 'rgba(255,59,59,0.2)'; border = '#ff3b3b'; }
          return (
            <button key={i} onClick={() => handleAnswer(opt, i)}
              style={{ background: bg, border: `2px solid ${border}`, borderRadius: 14, padding: '20px 10px', cursor: 'pointer', textAlign: 'center', transition: 'all 0.15s', WebkitTapHighlightColor: 'transparent', animation: wrongShake && chosen === i ? 'shake 0.3s' : 'none' }}>
              <span style={{ fontFamily: 'Fredoka One, cursive', fontSize: 26, color: '#fff' }}>{opt}</span>
            </button>
          );
        })}
      </div>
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

function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div style={{ display: 'flex', gap: 5, marginBottom: 12 }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i < current ? '#22c55e' : i === current ? '#ffd700' : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }} />
      ))}
    </div>
  );
}

function BigBtn({ color, onClick, children }: { color: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} style={{ width: '100%', padding: 16, background: color, border: 'none', borderRadius: 14, color: '#111', fontFamily: 'Fredoka One, cursive', fontSize: 20, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
      {children}
    </button>
  );
}
