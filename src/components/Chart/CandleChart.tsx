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
    background: { type: ColorType.Solid, color: '#09090f' },
    textColor: '#4b5563',
    fontFamily: 'JetBrains Mono, monospace',
    fontSize: 10,
  },
  grid: {
    vertLines: { color: '#0f0f1a' },
    horzLines: { color: '#0f0f1a' },
  },
  crosshair: { mode: CrosshairMode.Normal },
  rightPriceScale: {
    borderColor: '#1e1e3a',
    scaleMargins: { top: 0.08, bottom: 0.28 },
  },
  timeScale: {
    borderColor: '#1e1e3a',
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
  upColor: '#00ff88',
  downColor: '#ff3355',
  borderUpColor: '#00ff88',
  borderDownColor: '#ff3355',
  wickUpColor: '#00cc6a',
  wickDownColor: '#cc2944',
};

const FUTURE_CANDLE_OPTS = {
  upColor: '#00ffaa',
  downColor: '#ff6688',
  borderUpColor: '#00ffaa',
  borderDownColor: '#ff6688',
  wickUpColor: '#00ffaa',
  wickDownColor: '#ff6688',
};

function toChartCandle(c: Candle): CandlestickData {
  return { time: c.time as UTCTimestamp, open: c.open, high: c.high, low: c.low, close: c.close };
}

function toVolumeBar(c: Candle, isFuture = false): HistogramData {
  const bullish = c.close >= c.open;
  const alpha = isFuture ? '44' : '66';
  return {
    time: c.time as UTCTimestamp,
    value: c.volume,
    color: bullish ? `#00ff88${alpha}` : `#ff3355${alpha}`,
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
      <div className="absolute top-3 left-3 bg-arcade-panel/80 backdrop-blur-sm border border-arcade-border rounded px-2 py-1 flex items-center gap-2">
        <span className="text-arcade-muted text-[10px] font-mono tracking-widest">SPY · 5M</span>
        {phase === 'choosing' && (
          <span className="text-arcade-buy text-[10px] font-bold animate-glowPulse glow-buy">● LIVE</span>
        )}
        {phase !== 'choosing' && (
          <>
            <span className="text-arcade-border">|</span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-arcade-buy inline-block" />
              <span className="text-[9px] text-arcade-muted">HISTORY</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00ffaa] inline-block" />
              <span className="text-[9px] text-arcade-muted">REVEALED</span>
            </span>
          </>
        )}
      </div>

      {phase === 'revealing' && (
        <div className="absolute inset-0 pointer-events-none flex items-end justify-center pb-4">
          <div className="bg-arcade-panel/90 backdrop-blur-sm border border-arcade-border rounded-lg px-4 py-2 flex items-center gap-2">
            <div className="w-2 h-2 bg-arcade-xp rounded-full animate-pulse" style={{ boxShadow: '0 0 8px rgba(56,189,248,0.8)' }} />
            <span className="text-arcade-xp text-sm font-mono tracking-wider">REVEALING...</span>
          </div>
        </div>
      )}
    </div>
  );
}
