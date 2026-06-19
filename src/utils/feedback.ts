import type { Candle, PlayerDecision, RoundResult } from '../types';
import { calculateEMA } from './scoring';

export function generateFeedback(
  decision: PlayerDecision,
  candles: Candle[],
  decisionIndex: number,
  result: Omit<RoundResult, 'feedbackMessages'>,
): string[] {
  const messages: string[] = [];
  const { priceChangePct, correct } = result;

  const windowStart = Math.max(0, decisionIndex - 19);
  const recentCandles = candles.slice(windowStart, decisionIndex + 1);
  const currentPrice = candles[decisionIndex].close;

  const recent20High = Math.max(...recentCandles.map(c => c.high));
  const recent20Low = Math.min(...recentCandles.map(c => c.low));
  const ema9 = calculateEMA(recentCandles, Math.min(9, recentCandles.length));
  const ema20 = recentCandles.reduce((s, c) => s + c.close, 0) / recentCandles.length;

  const isTrendUp = currentPrice > ema20;
  const nearResistance = currentPrice >= recent20High * 0.9975;
  const nearSupport = currentPrice <= recent20Low * 1.0025;

  const avgVol = recentCandles.reduce((s, c) => s + c.volume, 0) / recentCandles.length;
  const lastVol = candles[decisionIndex].volume;
  const highVolume = lastVol > avgVol * 1.5;
  const lowVolume = lastVol < avgVol * 0.6;

  const lastCandle = candles[decisionIndex];
  const bodySize = Math.abs(lastCandle.close - lastCandle.open);
  const upperWick = lastCandle.high - Math.max(lastCandle.open, lastCandle.close);
  const lowerWick = Math.min(lastCandle.open, lastCandle.close) - lastCandle.low;
  const isBullishCandle = lastCandle.close > lastCandle.open;
  const isDoji = bodySize < (lastCandle.high - lastCandle.low) * 0.15;

  // Main outcome message
  if (decision === 'buy') {
    if (correct && priceChangePct > 0.5) {
      messages.push('Excellent buy! Price surged strongly in your favor.');
    } else if (correct && priceChangePct > 0.25) {
      messages.push('Good buy — price moved up as expected.');
    } else if (correct) {
      messages.push('Slight gain. You were right on direction, but the move was small.');
    } else if (priceChangePct < -0.5) {
      messages.push('Price dropped sharply after your buy. This was a painful loss.');
    } else {
      messages.push('Price drifted slightly lower after your entry.');
    }
  } else if (decision === 'sell') {
    if (correct && priceChangePct < -0.5) {
      messages.push('Excellent short! Price fell sharply in your favor.');
    } else if (correct && priceChangePct < -0.25) {
      messages.push('Good short — price declined as expected.');
    } else if (correct) {
      messages.push('Small win on the short. Right direction, modest move.');
    } else if (priceChangePct > 0.5) {
      messages.push('Price ripped higher against your short — a painful squeeze.');
    } else {
      messages.push('Price crept higher against your short position.');
    }
  } else {
    if (correct) {
      messages.push('Smart patience. The market was choppy — staying out was the right call.');
    } else if (priceChangePct > 0.3) {
      messages.push(`Price moved up ${priceChangePct.toFixed(2)}% while you waited. A breakout entry above recent highs could have captured this.`);
    } else {
      messages.push(`Price fell ${Math.abs(priceChangePct).toFixed(2)}% while you waited. Waiting actually saved you from that loss.`);
    }
  }

  // Position relative to resistance/support
  if (decision === 'buy' && nearResistance) {
    messages.push('You bought right at the 20-bar high — a resistance zone. Professionals look for breaks ABOVE resistance before buying, not into it.');
  } else if (decision === 'buy' && nearSupport) {
    messages.push('Nice entry near 20-bar support. Buying at support gives you a clear stop loss below and risk-defined trade.');
  } else if (decision === 'sell' && nearResistance) {
    messages.push('Selling at resistance is textbook — this is where supply tends to overwhelm demand.');
  } else if (decision === 'sell' && nearSupport) {
    messages.push('Shorting near support is risky. Buyers defend these levels, creating sharp counter-moves.');
  }

  // Trend context
  if (decision === 'buy' && isTrendUp) {
    messages.push('You bought with the trend — price was above the 20-bar average. Trading with momentum increases your edge.');
  } else if (decision === 'buy' && !isTrendUp) {
    messages.push('Counter-trend buy. Price was below its 20-bar average. These setups require stronger confirmation.');
  } else if (decision === 'sell' && !isTrendUp) {
    messages.push('Selling into a downtrend — trading with momentum. Short setups work best when price is below key averages.');
  }

  // EMA9 relationship
  if (Math.abs(currentPrice - ema9) / ema9 < 0.001) {
    messages.push('Price was sitting right on the 9-period EMA — often a decision point where price either reclaims or rejects.');
  }

  // Volume analysis
  if (highVolume && decision !== 'wait') {
    messages.push('Volume was elevated on this bar — high volume moves tend to have follow-through. Institutions were active.');
  } else if (lowVolume && decision !== 'wait') {
    messages.push('Volume was light on this bar. Low-volume moves often lack conviction and can reverse quickly.');
  }

  // Candlestick pattern analysis
  if (isDoji && decision !== 'wait') {
    messages.push('The doji candle (tiny body) signals indecision. Experienced traders often wait for the next candle to confirm direction after a doji.');
  } else if (upperWick > bodySize * 2 && decision === 'buy') {
    messages.push('The long upper wick shows sellers aggressively stepped in at higher prices — a bearish signal for buyers.');
  } else if (lowerWick > bodySize * 2 && decision === 'sell') {
    messages.push('The long lower wick shows buyers absorbed all the selling pressure — a bullish signal that makes shorts risky here.');
  } else if (isBullishCandle && bodySize > 0 && upperWick < bodySize * 0.3 && decision === 'buy') {
    messages.push('Strong bullish candle with little upper wick — buyers were in control with minimal resistance overhead.');
  }

  // Momentum patterns
  const prevCandles = candles.slice(Math.max(0, decisionIndex - 4), decisionIndex);
  const consecutiveBullish = prevCandles.every(c => c.close > c.open);
  const consecutiveBearish = prevCandles.every(c => c.close < c.open);

  if (consecutiveBullish && decision === 'sell') {
    messages.push('4+ consecutive bullish candles before your short — chasing momentum reversals is low-probability without a clear reversal signal.');
  } else if (consecutiveBearish && decision === 'buy') {
    messages.push('4+ consecutive bearish candles before your buy — catching falling knives requires strong support or reversal confirmation.');
  }

  return messages.slice(0, 4);
}
