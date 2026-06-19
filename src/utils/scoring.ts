import type { Candle, PlayerDecision, RoundResult } from '../types';
import { generateFeedback } from './feedback';

export function scoreRound(
  decision: PlayerDecision,
  candles: Candle[],
  decisionIndex: number,
): RoundResult {
  const entryPrice = candles[decisionIndex].close;
  const exitCandle = candles[decisionIndex + 10];
  const exitPrice = exitCandle.close;
  const priceChangePct = ((exitPrice - entryPrice) / entryPrice) * 100;

  let score = 0;
  let xpGained = 0;
  let correct = false;

  if (decision === 'buy') {
    if (priceChangePct > 0.6) { score = 200; xpGained = 200; correct = true; }
    else if (priceChangePct > 0.25) { score = 100; xpGained = 100; correct = true; }
    else if (priceChangePct > 0) { score = 50; xpGained = 50; correct = true; }
    else if (priceChangePct < -0.5) { score = -100; xpGained = 0; correct = false; }
    else { score = -50; xpGained = 0; correct = false; }
  } else if (decision === 'sell') {
    if (priceChangePct < -0.6) { score = 200; xpGained = 200; correct = true; }
    else if (priceChangePct < -0.25) { score = 100; xpGained = 100; correct = true; }
    else if (priceChangePct < 0) { score = 50; xpGained = 50; correct = true; }
    else if (priceChangePct > 0.5) { score = -100; xpGained = 0; correct = false; }
    else { score = -50; xpGained = 0; correct = false; }
  } else {
    if (Math.abs(priceChangePct) < 0.12) { score = 75; xpGained = 75; correct = true; }
    else if (Math.abs(priceChangePct) < 0.25) { score = 30; xpGained = 30; correct = false; }
    else { score = 0; xpGained = 0; correct = false; }
  }

  const feedbackMessages = generateFeedback(decision, candles, decisionIndex, {
    decision, entryPrice, exitPrice, priceChangePct, score, xpGained, correct,
  });

  return { decision, entryPrice, exitPrice, priceChangePct, score, xpGained, correct, feedbackMessages };
}

export function calculateEMA(candles: Candle[], period: number): number {
  if (candles.length < period) return candles[candles.length - 1]?.close ?? 0;
  const k = 2 / (period + 1);
  let ema = candles.slice(0, period).reduce((s, c) => s + c.close, 0) / period;
  for (let i = period; i < candles.length; i++) {
    ema = candles[i].close * k + ema * (1 - k);
  }
  return ema;
}
