import React, { useState, useEffect } from 'react';
import { PHONICS_UNITS } from './data';
import { speak, speakWord } from './speech';
import type { PhonicWord } from './types';

interface Props {
  onComplete: (count: number, correct: number, total: number) => void;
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

const EXTRA_LETTERS = 'bdghlmnprstw'.split('');

export default function WordBuildingActivity({ onComplete, onBack }: Props) {
  const allWords: PhonicWord[] = PHONICS_UNITS.flatMap(u =>
    u.words.filter(w => w.word.length <= 4)
  );

  const [words] = useState<PhonicWord[]>(() => shuffle(allWords).slice(0, 8));
  const [wIndex, setWIndex] = useState(0);
  const [tiles, setTiles] = useState<{ letter: string; used: boolean; id: number }[]>([]);
  const [slotsFilled, setSlotsFilled] = useState<(string | null)[]>([]);
  const [completed, setCompleted] = useState<boolean[]>([]);
  const [celebrating, setCelebrating] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [wrongSlot, setWrongSlot] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const currentWord = words[wIndex];

  useEffect(() => {
    if (!currentWord) return;
    const wordLetters = currentWord.word.split('');
    const extras = shuffle(EXTRA_LETTERS.filter(l => !wordLetters.includes(l))).slice(0, Math.min(3, 8 - wordLetters.length));
    const allTiles = shuffle([...wordLetters, ...extras]).map((l, i) => ({ letter: l, used: false, id: i }));
    setTiles(allTiles);
    setSlotsFilled(Array(currentWord.word.length).fill(null));
    setCompleted(prev => prev);
    setCelebrating(false);
    setWrongSlot(null);
  }, [wIndex, currentWord?.word]);

  const tapTile = (tileIdx: number) => {
    if (celebrating) return;
    const tile = tiles[tileIdx];
    if (tile.used) return;

    const nextSlot = slotsFilled.findIndex(s => s === null);
    if (nextSlot === -1) return;

    const expected = currentWord.word[nextSlot];
    if (tile.letter === expected) {
      speak(tile.letter, 0.7);
      const newSlots = [...slotsFilled];
      newSlots[nextSlot] = tile.letter;
      setSlotsFilled(newSlots);
      const newTiles = [...tiles];
      newTiles[tileIdx] = { ...tile, used: true };
      setTiles(newTiles);

      if (newSlots.every(s => s !== null)) {
        speakWord('Great job! ' + currentWord.word);
        setCelebrating(true);
        setCorrect(c => c + 1);
        setTimeout(() => {
          setCelebrating(false);
          if (wIndex + 1 >= words.length) {
            setDone(true);
          } else {
            setWIndex(i => i + 1);
          }
        }, 1600);
      }
    } else {
      setWrongSlot(nextSlot);
      setTimeout(() => setWrongSlot(null), 500);
      speak('Try again', 0.9);
    }
  };

  const clearLast = () => {
    const lastFilled = [...slotsFilled].reverse().findIndex(s => s !== null);
    if (lastFilled === -1) return;
    const realIdx = slotsFilled.length - 1 - lastFilled;
    const letter = slotsFilled[realIdx];
    const newSlots = [...slotsFilled];
    newSlots[realIdx] = null;
    setSlotsFilled(newSlots);
    const tileIdx = tiles.findIndex(t => t.used && t.letter === letter);
    if (tileIdx !== -1) {
      const newTiles = [...tiles];
      newTiles[tileIdx] = { ...newTiles[tileIdx], used: false };
      setTiles(newTiles);
    }
  };

  if (done) {
    const stars = correct >= words.length * 0.85 ? 3 : correct >= words.length * 0.65 ? 2 : 1;
    return (
      <Shell color="#22c55e" onBack={onBack}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: 72, marginBottom: 8 }}>{'⭐'.repeat(stars)}</div>
          <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 32, color: '#ffd700', marginBottom: 8 }}>
            {stars === 3 ? 'Master Builder!' : stars === 2 ? 'Nice Building!' : 'Good Effort!'}
          </div>
          <div style={{ fontSize: 18, color: '#fff', marginBottom: 4 }}>{correct}/{words.length} words built</div>
          <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 32 }}>+{correct * 8} XP earned</div>
          <BigBtn color="#22c55e" onClick={() => onComplete(correct, correct, words.length)}>Back to Home 🏁</BigBtn>
        </div>
      </Shell>
    );
  }

  if (!currentWord) return null;

  return (
    <Shell color="#22c55e" onBack={onBack}>
      <div style={{ display: 'flex', gap: 5, marginBottom: 14 }}>
        {Array.from({ length: words.length }).map((_, i) => (
          <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i < wIndex ? '#22c55e' : i === wIndex ? '#ffd700' : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }} />
        ))}
      </div>

      {/* Blueprint card */}
      <div style={{ background: '#1e2030', borderRadius: 18, padding: 22, marginBottom: 14, textAlign: 'center', border: `2px solid ${celebrating ? '#22c55e' : 'rgba(34,197,94,0.15)'}`, transition: 'border-color 0.3s' }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>
          Build this word
        </div>

        {/* Picture + hint */}
        <div style={{ fontSize: 64, marginBottom: 6 }}>{currentWord.picture}</div>
        <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 18 }}>{currentWord.hint}</div>

        {/* Word slots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
          {currentWord.word.split('').map((_, i) => {
            const filled = slotsFilled[i];
            const isWrong = wrongSlot === i;
            const isCorrectSlot = celebrating && filled !== null;
            return (
              <div key={i} style={{
                width: 52, height: 62,
                background: isCorrectSlot ? 'rgba(34,197,94,0.2)' : filled ? 'rgba(255,215,0,0.12)' : 'rgba(255,255,255,0.05)',
                border: `3px solid ${isCorrectSlot ? '#22c55e' : isWrong ? '#ff3b3b' : filled ? 'rgba(255,215,0,0.4)' : 'rgba(255,255,255,0.15)'}`,
                borderRadius: 10,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'Fredoka One, cursive', fontSize: 32,
                color: isCorrectSlot ? '#22c55e' : '#ffd700',
                transition: 'all 0.2s',
                animation: isWrong ? 'shake 0.3s' : 'none',
              }}>
                {filled ?? ''}
              </div>
            );
          })}
        </div>
        {celebrating && (
          <div style={{ marginTop: 14, fontFamily: 'Fredoka One, cursive', fontSize: 24, color: '#22c55e' }}>
            {currentWord.word}! 🎉
          </div>
        )}
      </div>

      {/* Letter tiles */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 14 }}>
        {tiles.map((tile, i) => (
          <button key={tile.id} onClick={() => tapTile(i)}
            style={{ width: 52, height: 62, background: tile.used ? 'rgba(255,255,255,0.04)' : '#252840', border: `2px solid ${tile.used ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.18)'}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fredoka One, cursive', fontSize: 28, color: tile.used ? '#444' : '#fff', cursor: tile.used ? 'default' : 'pointer', transition: 'all 0.15s', WebkitTapHighlightColor: 'transparent' }}>
            {tile.letter}
          </button>
        ))}
      </div>

      <button onClick={clearLast}
        style={{ width: '100%', padding: 12, background: 'rgba(255,255,255,0.04)', border: '2px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#94a3b8', fontFamily: 'Nunito, sans-serif', fontSize: 15, fontWeight: 700, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
        ← Clear Last Letter
      </button>
    </Shell>
  );
}

function Shell({ color, onBack, children }: { color: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', padding: 16, fontFamily: 'Nunito, sans-serif', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingTop: 4 }}>
        <button onClick={onBack} style={{ width: 40, height: 40, background: '#252840', border: 'none', borderRadius: '50%', color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', WebkitTapHighlightColor: 'transparent' }}>←</button>
        <span style={{ fontFamily: 'Fredoka One, cursive', fontSize: 22, color }}>Word Workshop</span>
      </div>
      {children}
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
