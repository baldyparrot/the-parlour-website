export type Screen =
  | 'home'
  | 'phonics'
  | 'blending'
  | 'sightwords'
  | 'wordbuilding'
  | 'reading'
  | 'progress';

export interface LetterCard {
  letter: string;
  lowercase: string;
  sound: string;
  keyword: string;
  example: string;
  picture: string;
  soundDesc: string;
  isVowel?: boolean;
}

export interface PhonicWord {
  word: string;
  sounds: string[];
  picture: string;
  hint: string;
}

export interface PhonicsUnit {
  id: string;
  name: string;
  phase: number;
  letters: LetterCard[];
  words: PhonicWord[];
}

export interface CompQuestion {
  question: string;
  options: string[];
  correct: number;
}

export interface Story {
  id: string;
  title: string;
  level: number;
  phaseRequired: number;
  illustration: string;
  lines: string[];
  questions: CompQuestion[];
}

export interface CarReward {
  id: string;
  name: string;
  emoji: string;
  color: string;
  xpRequired: number;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface PlayerState {
  level: number;
  xp: number;
  streak: number;
  lastPlayed: string;
  totalCorrect: number;
  totalAttempts: number;
}

export interface ProgressState {
  phonicsUnitsCompleted: string[];
  sightWordsLearned: string[];
  wordsBlended: number;
  wordsBuilt: number;
  storiesRead: string[];
  storyStars: Record<string, number>;
  badgesEarned: string[];
  weeklyActivity: number[];
}

export interface GameState {
  player: PlayerState;
  progress: ProgressState;
}
