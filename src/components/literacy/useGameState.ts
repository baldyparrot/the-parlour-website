import { useState, useCallback } from 'react';
import type { GameState, PlayerState, ProgressState } from './types';
import { LEVEL_NAMES, XP_PER_LEVEL, BADGES, PHONICS_UNITS, SIGHT_WORDS, STORIES } from './data';

const STORAGE_KEY = 'jasper-speed-academy-v1';

const DEFAULT_STATE: GameState = {
  player: {
    level: 1,
    xp: 0,
    streak: 0,
    lastPlayed: '',
    totalCorrect: 0,
    totalAttempts: 0,
  },
  progress: {
    phonicsUnitsCompleted: [],
    sightWordsLearned: [],
    wordsBlended: 0,
    wordsBuilt: 0,
    storiesRead: [],
    storyStars: {},
    badgesEarned: [],
    weeklyActivity: [0, 0, 0, 0, 0, 0, 0],
  },
};

function loadFromStorage(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return {
      player: { ...DEFAULT_STATE.player, ...(parsed.player ?? {}) },
      progress: { ...DEFAULT_STATE.progress, ...(parsed.progress ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function computeLevel(xp: number): number {
  let lvl = 1;
  for (let i = XP_PER_LEVEL.length - 1; i >= 0; i--) {
    if (xp >= XP_PER_LEVEL[i]) { lvl = i + 1; break; }
  }
  return Math.min(lvl, LEVEL_NAMES.length);
}

export function getLevelName(level: number) {
  return LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)];
}

export function getXPForNextLevel(xp: number) {
  const level = computeLevel(xp);
  if (level >= LEVEL_NAMES.length) return { current: xp, next: xp, pct: 100 };
  const base = XP_PER_LEVEL[level - 1];
  const top = XP_PER_LEVEL[level] ?? xp;
  return {
    current: xp - base,
    next: top - base,
    pct: Math.min(100, Math.round(((xp - base) / (top - base)) * 100)),
  };
}

export function computeGradeProgress(progress: ProgressState): number {
  const totalUnits = PHONICS_UNITS.length;
  const totalSightSets = Object.keys(SIGHT_WORDS).length;
  const totalStories = STORIES.length;

  const unitsScore = (progress.phonicsUnitsCompleted.length / totalUnits) * 40;
  const sightScore = (Math.min(progress.sightWordsLearned.length, totalSightSets * 8) / (totalSightSets * 8)) * 30;
  const storyScore = (progress.storiesRead.length / totalStories) * 30;

  return Math.round(unitsScore + sightScore + storyScore);
}

function updateStreak(player: PlayerState): PlayerState {
  const today = new Date().toDateString();
  if (player.lastPlayed === today) return player;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const streak = player.lastPlayed === yesterday ? player.streak + 1 : 1;
  return { ...player, streak, lastPlayed: today };
}

function checkBadges(state: GameState): string[] {
  const earned = [...state.progress.badgesEarned];
  const { progress, player } = state;

  const add = (id: string) => { if (!earned.includes(id)) earned.push(id); };

  if (progress.wordsBuilt >= 1) add('first-word');
  if (progress.sightWordsLearned.length >= 10) add('sight-star');
  if (progress.storiesRead.length >= 1) add('speed-reader');
  if (progress.phonicsUnitsCompleted.length >= PHONICS_UNITS.length) add('phonics-pro');
  if (player.streak >= 7) add('week-streak');
  if (progress.wordsBlended >= 20) add('blend-master');
  if (progress.storiesRead.length >= STORIES.length) add('story-collector');
  if (player.level >= 6) add('champion');

  return earned;
}

export function useGameState() {
  const [state, setState] = useState<GameState>(() => {
    const loaded = loadFromStorage();
    loaded.player = updateStreak(loaded.player);
    return loaded;
  });

  const save = useCallback((next: GameState) => {
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addXP = useCallback((amount: number) => {
    setState(prev => {
      const newXP = prev.player.xp + amount;
      const newLevel = computeLevel(newXP);
      const leveled = newLevel > prev.player.level;
      const next: GameState = {
        ...prev,
        player: { ...prev.player, xp: newXP, level: newLevel },
      };
      next.progress = { ...next.progress, badgesEarned: checkBadges(next) };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const markCorrect = useCallback(() => {
    setState(prev => {
      const next = { ...prev, player: { ...prev.player, totalCorrect: prev.player.totalCorrect + 1, totalAttempts: prev.player.totalAttempts + 1 } };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const markAttempt = useCallback(() => {
    setState(prev => {
      const next = { ...prev, player: { ...prev.player, totalAttempts: prev.player.totalAttempts + 1 } };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const completePhonicsUnit = useCallback((unitId: string) => {
    setState(prev => {
      if (prev.progress.phonicsUnitsCompleted.includes(unitId)) return prev;
      const next: GameState = {
        ...prev,
        progress: {
          ...prev.progress,
          phonicsUnitsCompleted: [...prev.progress.phonicsUnitsCompleted, unitId],
        },
      };
      next.progress.badgesEarned = checkBadges(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const learnSightWords = useCallback((words: string[]) => {
    setState(prev => {
      const merged = Array.from(new Set([...prev.progress.sightWordsLearned, ...words]));
      const next: GameState = {
        ...prev,
        progress: { ...prev.progress, sightWordsLearned: merged },
      };
      next.progress.badgesEarned = checkBadges(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const recordBlend = useCallback((count = 1) => {
    setState(prev => {
      const next: GameState = {
        ...prev,
        progress: { ...prev.progress, wordsBlended: prev.progress.wordsBlended + count },
      };
      next.progress.badgesEarned = checkBadges(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const recordWordBuilt = useCallback(() => {
    setState(prev => {
      const next: GameState = {
        ...prev,
        progress: { ...prev.progress, wordsBuilt: prev.progress.wordsBuilt + 1 },
      };
      next.progress.badgesEarned = checkBadges(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const completeStory = useCallback((storyId: string, stars: number) => {
    setState(prev => {
      const storiesRead = prev.progress.storiesRead.includes(storyId)
        ? prev.progress.storiesRead
        : [...prev.progress.storiesRead, storyId];
      const storyStars = { ...prev.progress.storyStars, [storyId]: Math.max(prev.progress.storyStars[storyId] ?? 0, stars) };
      const next: GameState = {
        ...prev,
        progress: { ...prev.progress, storiesRead, storyStars },
      };
      next.progress.badgesEarned = checkBadges(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const recordActivity = useCallback(() => {
    setState(prev => {
      const today = new Date().getDay();
      const weekly = [...prev.progress.weeklyActivity];
      weekly[today] = (weekly[today] ?? 0) + 1;
      const next: GameState = { ...prev, progress: { ...prev.progress, weeklyActivity: weekly } };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  }, []);

  return {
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
    computeLevel: () => computeLevel(state.player.xp),
  };
}
