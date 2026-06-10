import React, { useState, useEffect, useCallback } from 'react';
import { PHONICS_UNITS, ALL_WORD_PICTURES } from './data';
import { speakLetter, speakWord, stopSpeaking } from './speech';
import type { PhonicWord, PhonicsUnit } from './types';

interface Props {
  completedUnits: string[];
  onComplete: (unitId: string, correct: number, total: number) => void;
  onBack: () => void;
}

interface Question {
  type: 'letter-to-picture' | 'picture-to-letter';
  letter?: { letter: string; lowercase: string; keyword: string; picture: string };
  word?: PhonicWord;
  options: { picture: string; word: string; letter?: string }[];
  correctIndex: number;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickDistractors(correct: { picture: string; word: string }, n: number) {
  const pool = ALL_WORD_PICTURES.filter(w => w.word !== correct.word && w.picture !== correct.picture);
  return shuffle(pool).slice(0, n);
}

export default function PhonicsActivity({ completedUnits, onComplete, onBack }: Props) {
  const currentUnit: PhonicsUnit = (() => {
    const next = PHONICS_UNITS.find(u => !completedUnits.includes(u.id));
    return next ?? PHONICS_UNITS[PHONICS_UNITS.length - 1];
  })();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [phase, setPhase] = useState<'intro' | 'quiz' | 'done'>('intro');
  const [introIdx, setIntroIdx] = useState(0);

  useEffect(() => {
    const qs: Question[] = [];
    const wordPool = shuffle([...currentUnit.words]).slice(0, 8);

    wordPool.forEach(word => {
      const distractors = pickDistractors({ picture: word.picture, word: word.word }, 3);
      const correctOpt = { picture: word.picture, word: word.word };
      const opts = shuffle([correctOpt, ...distractors]);
      qs.push({
        type: 'letter-to-picture',
        word,
        options: opts,
        correctIndex: opts.findIndex(o => o.word === word.word),
      });
    });

    setQuestions(shuffle(qs).slice(0, 8));
  }, [currentUnit.id]);

  const handleAnswer = useCallback((idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    const q = questions[qIndex];
    const isCorrect = idx === q.correctIndex;
    if (isCorrect) {
      setCorrect(c => c + 1);
      speakWord('Great job! ' + (q.word?.word ?? ''));
    } else {
      speakWord('Try again next time. The answer is ' + (q.word?.word ?? ''));
    }
    setShowResult(true);
    setTimeout(() => {
      setSelected(null);
      setShowResult(false);
      if (qIndex + 1 >= questions.length) {
        setPhase('done');
      } else {
        setQIndex(i => i + 1);
      }
    }, 1400);
  }, [selected, qIndex, questions]);

  const q = questions[qIndex];
  const letters = currentUnit.letters;

  // Intro: show each letter card
  if (phase === 'intro') {
    const letter = letters[introIdx];
    return (
      <div style={{ minHeight: '100vh', background: '#0f1117', padding: 16, fontFamily: 'Nunito, sans-serif', maxWidth: 480, margin: '0 auto' }}>
        <ActivityHeader title="Alphabet Alley" color="#ff3b3b" onBack={onBack} />

        {letters.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>⚙️</div>
            <div style={{ fontSize: 20, fontFamily: 'Fredoka One, cursive', color: '#fff' }}>{currentUnit.name}</div>
            <div style={{ fontSize: 15, color: '#94a3b8', marginTop: 8, marginBottom: 24 }}>Practice blending words!</div>
            <ActionButton color="#ff3b3b" onClick={() => setPhase('quiz')}>Start Blending!</ActionButton>
          </div>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', letterSpacing: 1, textTransform: 'uppercase' }}>
                Meet the letters — {introIdx + 1} of {letters.length}
              </div>
            </div>
            <div style={{ background: '#1e2030', borderRadius: 20, padding: 28, textAlign: 'center', marginBottom: 14, border: '2px solid rgba(255,59,59,0.2)' }}>
              <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 100, color: '#ff3b3b', cursor: 'pointer', lineHeight: 1 }}
                onClick={() => speakLetter(letter.letter, letter.keyword)}>
                {letter.letter}
              </div>
              <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 54, color: 'rgba(255,59,59,0.5)', marginBottom: 8 }}>
                {letter.lowercase}
              </div>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{letter.picture}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#ffd700' }}>{letter.keyword}</div>
              <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 6 }}>{letter.soundDesc}</div>
              <button onClick={() => speakLetter(letter.letter, letter.keyword)}
                style={{ marginTop: 16, background: 'rgba(59,123,255,0.2)', border: '2px solid rgba(59,123,255,0.4)', borderRadius: 24, padding: '10px 24px', color: '#88aaff', fontSize: 15, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                🔊 Hear the sound
              </button>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              {introIdx > 0 && (
                <button onClick={() => setIntroIdx(i => i - 1)} style={secondaryBtnStyle}>Back</button>
              )}
              {introIdx < letters.length - 1 ? (
                <ActionButton color="#ff3b3b" onClick={() => setIntroIdx(i => i + 1)}>Next Letter →</ActionButton>
              ) : (
                <ActionButton color="#ff3b3b" onClick={() => setPhase('quiz')}>Start Quiz! 🚗</ActionButton>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  if (phase === 'done') {
    const stars = correct >= questions.length * 0.85 ? 3 : correct >= questions.length * 0.65 ? 2 : 1;
    return (
      <div style={{ minHeight: '100vh', background: '#0f1117', padding: 16, fontFamily: 'Nunito, sans-serif', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>
        <ActivityHeader title="Alphabet Alley" color="#ff3b3b" onBack={onBack} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: 72, marginBottom: 8 }}>
            {'⭐'.repeat(stars)}
          </div>
          <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 36, color: '#ffd700', marginBottom: 8 }}>
            {stars === 3 ? 'Amazing!' : stars === 2 ? 'Great Job!' : 'Keep Going!'}
          </div>
          <div style={{ fontSize: 18, color: '#fff', marginBottom: 4 }}>{correct} out of {questions.length} correct</div>
          <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 32 }}>+{correct * 5} XP earned</div>
          <ActionButton color="#ff3b3b" onClick={() => onComplete(currentUnit.id, correct, questions.length)}>
            Back to Home 🏁
          </ActionButton>
        </div>
      </div>
    );
  }

  if (!q) return null;

  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', padding: 16, fontFamily: 'Nunito, sans-serif', maxWidth: 480, margin: '0 auto' }}>
      <ActivityHeader title="Alphabet Alley" color="#ff3b3b" onBack={onBack} />

      <ProgressDots total={questions.length} current={qIndex} correct={correct} />

      <div style={{ background: '#1e2030', borderRadius: 18, padding: '20px 20px 16px', marginBottom: 14, textAlign: 'center', border: '2px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>
          Which picture starts with this sound?
        </div>
        <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 88, color: '#ff3b3b', cursor: 'pointer', lineHeight: 1, marginBottom: 6 }}
          onClick={() => q.word && speakWord(q.word.sounds.join('... '))}>
          {q.word?.sounds[0].toUpperCase()}
        </div>
        <div style={{ fontSize: 13, color: '#94a3b8' }}>Tap the letter to hear the sound</div>
        {q.word?.hint && <div style={{ fontSize: 12, color: '#ffd700', marginTop: 4 }}>Hint: {q.word.hint}</div>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
        {q.options.map((opt, i) => {
          let bg = '#252840';
          let border = 'rgba(255,255,255,0.1)';
          if (selected !== null && i === q.correctIndex) { bg = 'rgba(34,197,94,0.2)'; border = '#22c55e'; }
          else if (selected === i && i !== q.correctIndex) { bg = 'rgba(255,59,59,0.2)'; border = '#ff3b3b'; }
          return (
            <button key={i} onClick={() => handleAnswer(i)}
              style={{ background: bg, border: `2px solid ${border}`, borderRadius: 14, padding: '14px 10px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transition: 'all 0.15s', minHeight: 90, WebkitTapHighlightColor: 'transparent' }}>
              <span style={{ fontSize: 40 }}>{opt.picture}</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{opt.word}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ActivityHeader({ title, color, onBack }: { title: string; color: string; onBack: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingTop: 4 }}>
      <button onClick={onBack} style={{ width: 40, height: 40, background: '#252840', border: 'none', borderRadius: '50%', color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', WebkitTapHighlightColor: 'transparent' }}>
        ←
      </button>
      <span style={{ fontFamily: 'Fredoka One, cursive', fontSize: 22, color: color }}>{title}</span>
    </div>
  );
}

function ProgressDots({ total, current, correct }: { total: number; current: number; correct: number }) {
  return (
    <div style={{ display: 'flex', gap: 5, marginBottom: 14, flexWrap: 'wrap' }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{
          flex: 1, minWidth: 8, height: 8, borderRadius: 4,
          background: i < current ? '#22c55e' : i === current ? '#ffd700' : 'rgba(255,255,255,0.1)',
          transition: 'background 0.3s',
        }} />
      ))}
    </div>
  );
}

function ActionButton({ color, onClick, children }: { color: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} style={{ width: '100%', padding: 16, background: color, border: 'none', borderRadius: 14, color: '#fff', fontFamily: 'Fredoka One, cursive', fontSize: 20, cursor: 'pointer', letterSpacing: 0.5, WebkitTapHighlightColor: 'transparent' }}>
      {children}
    </button>
  );
}

const secondaryBtnStyle: React.CSSProperties = {
  flex: 1, padding: 14, background: 'transparent', border: '2px solid rgba(255,255,255,0.15)', borderRadius: 14, color: '#94a3b8', fontFamily: 'Nunito, sans-serif', fontSize: 16, fontWeight: 700, cursor: 'pointer',
};
