import { create } from 'zustand';
import { getAllTradingDays, pickScenario, HISTORY_BARS, FUTURE_BARS } from '../data/generateCandles';
import { scoreRound } from '../utils/scoring';
import type { Candle, GamePhase, PlayerDecision, RoundResult, TradingDay } from '../types';
import { getLevelFromXP } from '../types';

interface GameStore {
  // Data
  tradingDays: TradingDay[];

  // Current scenario
  currentDay: TradingDay | null;
  startIndex: number;
  decisionIndex: number;
  revealedCount: number;

  // Phase
  phase: GamePhase;
  decision: PlayerDecision | null;
  roundResult: RoundResult | null;

  // Progression
  xp: number;
  level: number;
  accountBalance: number;
  roundsPlayed: number;
  correctDecisions: number;
  currentStreak: number;
  bestStreak: number;
  totalScore: number;
  lastRoundScore: number;

  // Computed helpers
  getVisibleCandles: () => Candle[];
  getDecisionCandle: () => Candle | null;

  // Actions
  initGame: () => void;
  makeDecision: (d: PlayerDecision) => void;
  revealCandle: () => void;
  finishReveal: () => void;
  nextRound: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  tradingDays: [],
  currentDay: null,
  startIndex: 0,
  decisionIndex: 0,
  revealedCount: 0,
  phase: 'choosing',
  decision: null,
  roundResult: null,
  xp: 0,
  level: 1,
  accountBalance: 10000,
  roundsPlayed: 0,
  correctDecisions: 0,
  currentStreak: 0,
  bestStreak: 0,
  totalScore: 0,
  lastRoundScore: 0,

  getVisibleCandles: () => {
    const { currentDay, startIndex, decisionIndex, revealedCount, phase } = get();
    if (!currentDay) return [];
    const end =
      phase === 'choosing'
        ? decisionIndex + 1
        : decisionIndex + 1 + revealedCount;
    return currentDay.candles.slice(startIndex, end);
  },

  getDecisionCandle: () => {
    const { currentDay, decisionIndex } = get();
    return currentDay?.candles[decisionIndex] ?? null;
  },

  initGame: () => {
    const days = getAllTradingDays();
    const { day, startIndex, decisionIndex } = pickScenario(days, 0);
    set({
      tradingDays: days,
      currentDay: day,
      startIndex,
      decisionIndex,
      revealedCount: 0,
      phase: 'choosing',
      decision: null,
      roundResult: null,
    });
  },

  makeDecision: (decision) => {
    const { currentDay, decisionIndex } = get();
    if (!currentDay || get().phase !== 'choosing') return;

    set({ decision, phase: 'revealing', revealedCount: 0 });
  },

  revealCandle: () => {
    const { revealedCount } = get();
    const next = revealedCount + 1;
    if (next >= FUTURE_BARS) {
      get().finishReveal();
    } else {
      set({ revealedCount: next });
    }
  },

  finishReveal: () => {
    const { currentDay, decisionIndex, decision } = get();
    if (!currentDay || !decision) return;

    const result = scoreRound(decision, currentDay.candles, decisionIndex);

    const { xp, currentStreak, bestStreak, totalScore, accountBalance, correctDecisions } = get();
    const newXP = xp + result.xpGained;
    const newLevel = getLevelFromXP(newXP);
    const newStreak = result.correct ? currentStreak + 1 : 0;
    const newBestStreak = Math.max(bestStreak, newStreak);

    // Account balance: 10% of account at risk per trade, gains/loses on outcome
    const riskAmount = accountBalance * 0.1;
    const balanceChange = decision === 'wait' ? 0
      : riskAmount * (result.priceChangePct / 100) * 10 * (decision === 'sell' ? -1 : 1);
    const newBalance = Math.max(100, accountBalance + balanceChange);

    set({
      revealedCount: FUTURE_BARS,
      phase: 'scoring',
      roundResult: result,
      xp: newXP,
      level: newLevel,
      currentStreak: newStreak,
      bestStreak: newBestStreak,
      correctDecisions: correctDecisions + (result.correct ? 1 : 0),
      totalScore: totalScore + result.score,
      lastRoundScore: result.score,
      accountBalance: parseFloat(newBalance.toFixed(2)),
    });
  },

  nextRound: () => {
    const { tradingDays, roundsPlayed } = get();
    const nextRound = roundsPlayed + 1;
    const { day, startIndex, decisionIndex } = pickScenario(tradingDays, nextRound);

    set({
      currentDay: day,
      startIndex,
      decisionIndex,
      revealedCount: 0,
      phase: 'choosing',
      decision: null,
      roundResult: null,
      roundsPlayed: nextRound,
    });
  },
}));
