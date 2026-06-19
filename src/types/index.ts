export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type PlayerDecision = 'buy' | 'sell' | 'wait';

export type GamePhase = 'choosing' | 'revealing' | 'scoring';

export type DayType = 'trending_up' | 'trending_down' | 'volatile' | 'choppy' | 'reversal_up' | 'reversal_down';

export interface TradingDay {
  candles: Candle[];
  dayType: DayType;
  seed: number;
}

export interface RoundResult {
  decision: PlayerDecision;
  entryPrice: number;
  exitPrice: number;
  priceChangePct: number;
  score: number;
  xpGained: number;
  correct: boolean;
  feedbackMessages: string[];
}

export interface GameStats {
  totalRounds: number;
  correctDecisions: number;
  winStreak: number;
  bestScore: number;
  totalXP: number;
}

export const XP_PER_LEVEL = [0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500, 5500];

export function getLevelFromXP(xp: number): number {
  for (let i = XP_PER_LEVEL.length - 1; i >= 0; i--) {
    if (xp >= XP_PER_LEVEL[i]) return i + 1;
  }
  return 1;
}

export function getXPForNextLevel(level: number): number {
  return XP_PER_LEVEL[Math.min(level, XP_PER_LEVEL.length - 1)] ?? 99999;
}

export function getXPProgress(xp: number): { current: number; needed: number; pct: number } {
  const level = getLevelFromXP(xp);
  const currentLevelXP = XP_PER_LEVEL[level - 1] ?? 0;
  const nextLevelXP = XP_PER_LEVEL[level] ?? 99999;
  const current = xp - currentLevelXP;
  const needed = nextLevelXP - currentLevelXP;
  return { current, needed, pct: Math.min(100, (current / needed) * 100) };
}
