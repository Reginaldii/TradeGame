import { useEffect, useRef, useCallback } from 'react';
import {
  createChart,
  ColorType,
  CrosshairMode,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type HistogramData,
  type UTCTimestamp,
} from 'lightweight-charts';
import type { Candle } from '../../types';

interface Props {
  candles: Candle[];
  decisionTime: number;
  phase: 'choosing' | 'revealing' | 'scoring';
}

const CHART_OPTS = {
  layout: {
    background: { type: ColorType.Solid, color: '#131722' },
    textColor: '#787b86',
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: 11,
  },
  grid: {
    vertLines: { color: '#1c2133' },
    horzLines: { color: '#1c2133' },
  },
  crosshair: { mode: CrosshairMode.Normal },
  rightPriceScale: {
    borderColor: '#2b3556',
    scaleMargins: { top: 0.08, bottom: 0.28 },
  },
  timeScale: {
    borderColor: '#2b3556',
    timeVisible: true,
    secondsVisible: false,
    fixLeftEdge: true,
    tickMarkFormatter: (time: UTCTimestamp) => {
      const d = new Date(time * 1000);
      const h = d.getUTCHours();
      const m = String(d.getUTCMinutes()).padStart(2, '0');
      return `${h}:${m}`;
    },
  },
  handleScroll: { mouseWheel: true, pressedMouseMove: true },
  handleScale: { mouseWheel: true, pinch: true },
};

const CANDLE_OPTS = {
  upColor: '#26a69a',
  downColor: '#ef5350',
  borderUpColor: '#26a69a',
  borderDownColor: '#ef5350',
  wickUpColor: '#26a69a',
  wickDownColor: '#ef5350',
};

const FUTURE_CANDLE_OPTS = {
  upColor: '#4dd0c4',
  downColor: '#f87171',
  borderUpColor: '#4dd0c4',
  borderDownColor: '#f87171',
  wickUpColor: '#4dd0c4',
  wickDownColor: '#f87171',
};

function toChartCandle(c: Candle): CandlestickData {
  return { time: c.time as UTCTimestamp, open: c.open, high: c.high, low: c.low, close: c.close };
}

function toVolumeBar(c: Candle, isFuture = false): HistogramData {
  const bullish = c.close >= c.open;
  const alpha = isFuture ? '60' : 'aa';
  return {
    time: c.time as UTCTimestamp,
    value: c.volume,
    color: bullish ? `#26a69a${alpha}` : `#ef5350${alpha}`,
  };
}

export default function CandleChart({ candles, decisionTime, phase }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const historySeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const futureSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const historyVolRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const futureVolRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  const historyCandles = candles.filter(c => c.time <= decisionTime);
  const futureCandles = candles.filter(c => c.time > decisionTime);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      ...CHART_OPTS,
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
    });
    chartRef.current = chart;

    // Volume series (behind candles, separate price scale)
    const histVol = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'vol',
    });
    chart.priceScale('vol').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
      borderVisible: false,
    });
    historyVolRef.current = histVol;

    const futVol = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'vol',
    });
    futureVolRef.current = futVol;

    // Candle series (on top)
    const historySeries = chart.addCandlestickSeries(CANDLE_OPTS);
    historySeriesRef.current = historySeries;

    const futureSeries = chart.addCandlestickSeries(FUTURE_CANDLE_OPTS);
    futureSeriesRef.current = futureSeries;

    const ro = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      historySeriesRef.current = null;
      futureSeriesRef.current = null;
      historyVolRef.current = null;
      futureVolRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!historySeriesRef.current || !futureSeriesRef.current || !chartRef.current) return;
    if (!historyVolRef.current || !futureVolRef.current) return;

    historySeriesRef.current.setData(historyCandles.map(toChartCandle));
    futureSeriesRef.current.setData(futureCandles.map(toChartCandle));
    historyVolRef.current.setData(historyCandles.map(c => toVolumeBar(c)));
    futureVolRef.current.setData(futureCandles.map(c => toVolumeBar(c, true)));

    if (historyCandles.length > 0) {
      historySeriesRef.current.setMarkers([{
        time: decisionTime as UTCTimestamp,
        position: 'aboveBar',
        color: '#f59e0b',
        shape: 'arrowDown',
        text: phase === 'choosing' ? 'DECIDE' : '',
      }]);
    }

    chartRef.current.timeScale().fitContent();
  }, [candles, decisionTime, phase]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />

      {/* Top-left badge */}
      <div className="absolute top-3 left-3 bg-tv-panel/80 backdrop-blur-sm border border-tv-border rounded px-2 py-1 flex items-center gap-2">
        <span className="text-tv-muted text-xs font-mono">SPY · 5M</span>
        {phase === 'choosing' && (
          <span className="text-tv-wait text-xs font-semibold animate-pulse">● LIVE</span>
        )}
        {phase !== 'choosing' && (
          <>
            <span className="text-tv-border">|</span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-tv-buy inline-block" />
              <span className="text-[10px] text-tv-muted">History</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4dd0c4] inline-block" />
              <span className="text-[10px] text-tv-muted">Revealed</span>
            </span>
          </>
        )}
      </div>

      {phase === 'revealing' && (
        <div className="absolute inset-0 pointer-events-none flex items-end justify-center pb-4">
          <div className="bg-tv-panel/90 backdrop-blur-sm border border-tv-border rounded-lg px-4 py-2 flex items-center gap-2">
            <div className="w-2 h-2 bg-[#4dd0c4] rounded-full animate-pulse" />
            <span className="text-[#4dd0c4] text-sm font-medium">Revealing next 10 candles...</span>
          </div>
        </div>
      )}
    </div>
  );
}
