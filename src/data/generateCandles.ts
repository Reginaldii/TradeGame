import type { Candle, TradingDay, DayType } from '../types';

class RNG {
  private s: number;

  constructor(seed: number) {
    this.s = (seed ^ 0xdeadbeef) >>> 0;
    for (let i = 0; i < 20; i++) this.next();
  }

  next(): number {
    let x = this.s;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.s = x >>> 0;
    return this.s / 4294967296;
  }

  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }

  randn(): number {
    const u1 = Math.max(1e-10, this.next());
    const u2 = this.next();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }
}

// 9:30 AM EST on 2020-01-06 in UTC seconds
const MARKET_OPEN_BASE = 1578317400;
const BARS_PER_DAY = 78; // 9:30 AM to 4:00 PM in 5-min bars
const BAR_SECONDS = 300;
const DAY_SECONDS = 86400;

function generateTradingDay(seed: number, basePrice: number, dayOffset: number): TradingDay {
  const rng = new RNG(seed);

  // Day-level characteristics
  const trendStrength = rng.randn() * 0.0006;
  const dayVol = 0.0007 + rng.next() * 0.0015;

  // Intraday regime: first half trend, second half may reverse
  const regimeShift = rng.next() > 0.6;
  const regimeDirection = rng.next() > 0.5 ? 1 : -1;

  // Opening gap
  const gapPct = rng.randn() * 0.004;
  let price = basePrice * (1 + gapPct);

  const candles: Candle[] = [];
  const dayBaseTime = MARKET_OPEN_BASE + dayOffset * DAY_SECONDS;

  for (let i = 0; i < BARS_PER_DAY; i++) {
    const t = i / BARS_PER_DAY;

    // Volatility: high at open and close, low midday
    const volMult =
      t < 0.1 ? 2.8 :
      t < 0.2 ? 1.9 :
      t > 0.88 ? 1.6 : 1.0;

    // Regime shift midday (trending to reversal or chop)
    const regimeFactor = regimeShift && t > 0.5 ? regimeDirection * 0.0003 : 0;

    const vol = dayVol * volMult;
    const ret = trendStrength + regimeFactor + rng.randn() * vol;

    const open = price;
    const close = Math.max(1, price * (1 + ret));
    const bodySize = Math.abs(close - open);

    // Realistic wicks: 20-150% of body size
    const wickScale = 0.2 + rng.next() * 1.3;
    const high = Math.max(open, close) + bodySize * wickScale * rng.next();
    const low = Math.min(open, close) - bodySize * wickScale * rng.next();

    // Volume: U-shaped
    const volBase = 6_000_000 + rng.range(-2_000_000, 2_000_000);
    const volFactor = t < 0.1 ? 3.5 : t > 0.88 ? 2.2 : 1.0;
    const volume = Math.round(volBase * volFactor * (0.6 + rng.next() * 0.8));

    candles.push({
      time: dayBaseTime + i * BAR_SECONDS,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume,
    });

    price = close;
  }

  const firstPrice = candles[0].open;
  const lastPrice = candles[BARS_PER_DAY - 1].close;
  const totalMove = (lastPrice - firstPrice) / firstPrice;
  const midHighest = Math.max(...candles.slice(0, 39).map(c => c.high));
  const midLowest = Math.min(...candles.slice(39).map(c => c.low));

  let dayType: DayType;
  if (totalMove > 0.008) dayType = 'trending_up';
  else if (totalMove < -0.008) dayType = 'trending_down';
  else if (regimeShift && regimeDirection > 0 && lastPrice > midLowest * 1.005) dayType = 'reversal_up';
  else if (regimeShift && regimeDirection < 0 && lastPrice < midHighest * 0.995) dayType = 'reversal_down';
  else if (dayVol > 0.0018) dayType = 'volatile';
  else dayType = 'choppy';

  return { candles, dayType, seed };
}

let _cachedDays: TradingDay[] | null = null;

export function getAllTradingDays(): TradingDay[] {
  if (_cachedDays) return _cachedDays;

  const NUM_DAYS = 60;
  const days: TradingDay[] = [];
  let price = 450;

  for (let d = 0; d < NUM_DAYS; d++) {
    const day = generateTradingDay(d * 137 + 42, price, d);
    days.push(day);
    price = day.candles[day.candles.length - 1].close;
  }

  _cachedDays = days;
  return days;
}

export const HISTORY_BARS = 60;
export const FUTURE_BARS = 10;

export function pickScenario(days: TradingDay[], round: number): {
  day: TradingDay;
  startIndex: number;
  decisionIndex: number;
} {
  const rng = new RNG(round * 999 + 7);
  const dayIndex = Math.floor(rng.next() * days.length);
  const day = days[dayIndex];

  const minDecision = HISTORY_BARS;
  const maxDecision = BARS_PER_DAY - FUTURE_BARS - 1;
  const decisionIndex = minDecision + Math.floor(rng.next() * (maxDecision - minDecision));
  const startIndex = decisionIndex - HISTORY_BARS + 1;

  return { day, startIndex, decisionIndex };
}
