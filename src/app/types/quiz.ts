export type Difficulty = 'easy' | 'medium' | 'hard';

export type PowerUpType = 'fifty-fifty' | 'time-freeze' | 'double-points';

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  difficulty: Difficulty;
  basePoints: number;
  timeLimit: number;
}

export interface PowerUp {
  type: PowerUpType;
  used: boolean;
}

export interface Player {
  id: string;
  name: string;
  code: string;
  score: number;
  streak: number;
  accuracy: number;
  speedAverage: number;
  answersCorrect: number;
  answersTotal: number;
  powerUps: PowerUp[];
  teamId?: string;
}

export interface Team {
  id: string;
  name: string;
  playerIds: string[];
  score: number;
  captain: string;
}

export interface Answer {
  playerId: string;
  questionId: string;
  selectedOption: number;
  timeRemaining: number;
  timestamp: number;
}

export interface GameSession {
  id: string;
  players: Player[];
  teams?: Team[];
  currentQuestionIndex: number;
  questions: Question[];
  status: 'waiting' | 'active' | 'completed';
  mode: 'solo' | 'team' | 'tournament';
  round: number;
  startTime?: number;
}

export interface LeaderboardEntry {
  playerId: string;
  playerName: string;
  score: number;
  accuracy: number;
  speedAverage: number;
  date: number;
}

export interface ScoreResult {
  correct: boolean;
  points: number;
  speedBonus: number;
  streakBonus: number;
  totalPoints: number;
  newStreak: number;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, { timeLimit: number; basePoints: number }> = {
  easy: { timeLimit: 15, basePoints: 10 },
  medium: { timeLimit: 10, basePoints: 20 },
  hard: { timeLimit: 7, basePoints: 30 },
};

export const STREAK_BONUSES: Record<number, number> = {
  3: 10,
  5: 20,
  10: 50,
};

export const GAME_MULTIPLIERS: Record<string, number> = {
  solo: 1,
  team: 1,
  tournament: 2,
  special: 3,
};
