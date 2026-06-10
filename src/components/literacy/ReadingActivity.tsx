import React, { useState } from 'react';
import { STORIES } from './data';
import { speak, speakWord, speakInstruction } from './speech';
import type { Story } from './types';

interface Props {
  storiesRead: string[];
  storyStars: Record<string, number>;
  onComplete: (storyId: string, stars: number, xp: number) => void;
  onBack: () => void;
}

type SubPhase = 'select' | 'read' | 'questions' | 'done';

export default function ReadingActivity({ storiesRead, storyStars, onComplete, onBack }: Props) {
  const [subPhase, setSubPhase] = useState<SubPhase>('select');
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [lineIdx, setLineIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [highlightedWord, setHighlightedWord] = useState<string | null>(null);

  const startStory = (story: Story) => {
    setSelectedStory(story);
    setLineIdx(0);
    setAnswers([]);
    setRevealed([]);
    setCurrentQ(0);
    setHighlightedWord(null);
    setSubPhase('read');
    speakInstruction('Let\'s read ' + story.title);
  };

  const readLine = (line: string) => {
    speak(line, 0.75);
  };

  const tapWord = (word: string) => {
    const clean = word.replace(/[^a-zA-Z]/g, '');
    setHighlightedWord(clean);
    speakWord(clean);
    setTimeout(() => setHighlightedWord(null), 1500);
  };

  const nextLine = () => {
    if (!selectedStory) return;
    if (lineIdx < selectedStory.lines.length - 1) {
      setLineIdx(l => l + 1);
    } else {
      setSubPhase('questions');
      setCurrentQ(0);
      setAnswers(Array(selectedStory.questions.length).fill(null));
      setRevealed(Array(selectedStory.questions.length).fill(false));
    }
  };

  const answerQ = (optIdx: number) => {
    if (!selectedStory || revealed[currentQ]) return;
    const newAnswers = [...answers];
    newAnswers[currentQ] = optIdx;
    const newRevealed = [...revealed];
    newRevealed[currentQ] = true;
    setAnswers(newAnswers);
    setRevealed(newRevealed);

    const isCorrect = optIdx === selectedStory.questions[currentQ].correct;
    speakWord(isCorrect ? 'Correct!' : 'Not quite. The answer is ' + selectedStory.questions[currentQ].options[selectedStory.questions[currentQ].correct]);

    setTimeout(() => {
      if (currentQ + 1 >= selectedStory.questions.length) {
        setSubPhase('done');
      } else {
        setCurrentQ(q => q + 1);
      }
    }, 1400);
  };

  // Select screen
  if (subPhase === 'select') {
    return (
      <Shell onBack={onBack}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>
          Choose a story:
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {STORIES.map(story => {
            const read = storiesRead.includes(story.id);
            const stars = storyStars[story.id] ?? 0;
            return (
              <button key={story.id} onClick={() => startStory(story)}
                style={{ background: '#1e2030', border: `2px solid ${read ? 'rgba(147,51,234,0.3)' : 'rgba(255,255,255,0.08)'}`, borderRadius: 16, padding: '16px 18px', color: '#fff', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 14, WebkitTapHighlightColor: 'transparent' }}>
                <span style={{ fontSize: 36, flexShrink: 0 }}>{story.illustration}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 16 }}>{story.title}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 3 }}>Level {story.level} · {story.lines.length} lines</div>
                  {read && <div style={{ fontSize: 14, color: '#ffd700', marginTop: 3 }}>{'⭐'.repeat(stars)}</div>}
                </div>
                {read && <span style={{ fontSize: 20, color: '#22c55e' }}>✓</span>}
              </button>
            );
          })}
        </div>
      </Shell>
    );
  }

  // Done screen
  if (subPhase === 'done' && selectedStory) {
    const correctCount = answers.filter((a, i) => a === selectedStory.questions[i].correct).length;
    const stars = correctCount >= selectedStory.questions.length ? 3 : correctCount >= selectedStory.questions.length * 0.67 ? 2 : 1;
    const xp = 20 + correctCount * 10;

    return (
      <Shell onBack={onBack}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: 64, marginBottom: 8 }}>{selectedStory.illustration}</div>
          <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 20, color: '#9333ea', marginBottom: 4 }}>{selectedStory.title}</div>
          <div style={{ fontSize: 64, marginBottom: 8 }}>{'⭐'.repeat(stars)}</div>
          <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 30, color: '#ffd700', marginBottom: 8 }}>
            {stars === 3 ? 'Perfect Reading!' : stars === 2 ? 'Great Reading!' : 'Good Start!'}
          </div>
          <div style={{ fontSize: 17, color: '#fff', marginBottom: 4 }}>{correctCount}/{selectedStory.questions.length} questions right</div>
          <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 32 }}>+{xp} XP earned!</div>
          <div style={{ display: 'flex', gap: 10, width: '100%' }}>
            <button onClick={() => setSubPhase('select')}
              style={{ flex: 1, padding: 14, background: 'transparent', border: '2px solid rgba(255,255,255,0.15)', borderRadius: 14, color: '#94a3b8', fontFamily: 'Nunito, sans-serif', fontSize: 15, fontWeight: 700, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
              More Stories
            </button>
            <button onClick={() => onComplete(selectedStory.id, stars, xp)}
              style={{ flex: 1, padding: 14, background: '#9333ea', border: 'none', borderRadius: 14, color: '#fff', fontFamily: 'Fredoka One, cursive', fontSize: 17, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
              Home 🏁
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  if (!selectedStory) return null;

  // Reading screen
  if (subPhase === 'read') {
    return (
      <Shell onBack={() => setSubPhase('select')}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
          Line {lineIdx + 1} of {selectedStory.lines.length}
        </div>
        <div style={{ display: 'flex', gap: 5, marginBottom: 14 }}>
          {selectedStory.lines.map((_, i) => (
            <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i < lineIdx ? '#22c55e' : i === lineIdx ? '#9333ea' : 'rgba(255,255,255,0.1)', transition: 'background 0.3s' }} />
          ))}
        </div>

        <div style={{ background: '#1e2030', borderRadius: 18, padding: '24px 20px', marginBottom: 14, border: '2px solid rgba(147,51,234,0.2)' }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 48 }}>{selectedStory.illustration}</span>
            <div style={{ fontFamily: 'Fredoka One, cursive', fontSize: 18, color: '#9333ea', marginTop: 8 }}>{selectedStory.title}</div>
          </div>
          <div style={{ lineHeight: 2.2, fontSize: 22, fontWeight: 700, color: '#f1f5f9' }}>
            {selectedStory.lines[lineIdx].split(/(\s+)/).map((token, i) => {
              const word = token.trim();
              if (!word) return <span key={i}>{token}</span>;
              return (
                <span key={i} onClick={() => tapWord(word)}
                  style={{ cursor: 'pointer', padding: '1px 3px', borderRadius: 4, background: highlightedWord === word ? 'rgba(255,215,0,0.25)' : 'transparent', color: highlightedWord === word ? '#ffd700' : 'inherit', transition: 'all 0.15s', display: 'inline' }}>
                  {word}
                </span>
              );
            })}
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 14, textAlign: 'center' }}>Tap any word to hear it</div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => readLine(selectedStory.lines[lineIdx])}
            style={{ flex: 1, padding: 14, background: 'rgba(147,51,234,0.2)', border: '2px solid rgba(147,51,234,0.35)', borderRadius: 14, color: '#c084fc', fontFamily: 'Nunito, sans-serif', fontSize: 15, fontWeight: 700, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
            🔊 Read to me
          </button>
          <button onClick={nextLine}
            style={{ flex: 1, padding: 14, background: '#9333ea', border: 'none', borderRadius: 14, color: '#fff', fontFamily: 'Fredoka One, cursive', fontSize: 17, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}>
            {lineIdx < selectedStory.lines.length - 1 ? 'Next →' : 'Questions! →'}
          </button>
        </div>
      </Shell>
    );
  }

  // Questions screen
  if (subPhase === 'questions') {
    const q = selectedStory.questions[currentQ];
    return (
      <Shell onBack={() => setSubPhase('select')}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>
          Question {currentQ + 1} of {selectedStory.questions.length}
        </div>

        <div style={{ background: '#1e2030', borderRadius: 18, padding: '20px 20px 16px', marginBottom: 14, border: '2px solid rgba(147,51,234,0.15)' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9', lineHeight: 1.4 }}>{q.question}</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {q.options.map((opt, i) => {
            let bg = '#252840';
            let border = 'rgba(255,255,255,0.1)';
            if (revealed[currentQ] && i === q.correct) { bg = 'rgba(34,197,94,0.2)'; border = '#22c55e'; }
            else if (revealed[currentQ] && answers[currentQ] === i && i !== q.correct) { bg = 'rgba(255,59,59,0.2)'; border = '#ff3b3b'; }
            return (
              <button key={i} onClick={() => answerQ(i)}
                style={{ background: bg, border: `2px solid ${border}`, borderRadius: 14, padding: '14px 16px', color: '#fff', cursor: 'pointer', textAlign: 'left', fontFamily: 'Nunito, sans-serif', fontSize: 16, fontWeight: 700, transition: 'all 0.15s', WebkitTapHighlightColor: 'transparent' }}>
                {opt}
              </button>
            );
          })}
        </div>
      </Shell>
    );
  }

  return null;
}

function Shell({ onBack, children }: { onBack: () => void; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: '#0f1117', padding: 16, fontFamily: 'Nunito, sans-serif', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, paddingTop: 4 }}>
        <button onClick={onBack} style={{ width: 40, height: 40, background: '#252840', border: 'none', borderRadius: '50%', color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', WebkitTapHighlightColor: 'transparent' }}>←</button>
        <span style={{ fontFamily: 'Fredoka One, cursive', fontSize: 22, color: '#9333ea' }}>Story Garage</span>
      </div>
      {children}
    </div>
  );
}
