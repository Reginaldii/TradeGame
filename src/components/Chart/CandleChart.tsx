import { useEffect, useRef, useCallback } from 'react';
import {
  createChart,
  ColorType,
  CrosshairMode,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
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
    scaleMargins: { top: 0.1, bottom: 0.25 },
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
  return {
    time: c.time as UTCTimestamp,
    open: c.open,
    high: c.high,
    low: c.low,
    close: c.close,
  };
}

export default function CandleChart({ candles, decisionTime, phase }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const historySeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const futureSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  // Split candles into history and future at decision point
  const historyCandles = candles.filter(c => c.time <= decisionTime);
  const futureCandles = candles.filter(c => c.time > decisionTime);

  const initChart = useCallback(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      ...CHART_OPTS,
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
    });
    chartRef.current = chart;

    const historySeries = chart.addCandlestickSeries(CANDLE_OPTS);
    historySeriesRef.current = historySeries;

    const futureSeries = chart.addCandlestickSeries(FUTURE_CANDLE_OPTS);
    futureSeriesRef.current = futureSeries;

    return chart;
  }, []);

  // Initialize chart once
  useEffect(() => {
    const chart = initChart();
    if (!chart) return;

    resizeObserverRef.current = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    });
    resizeObserverRef.current.observe(containerRef.current!);

    return () => {
      resizeObserverRef.current?.disconnect();
      chart.remove();
      chartRef.current = null;
      historySeriesRef.current = null;
      futureSeriesRef.current = null;
    };
  }, []);

  // Update data when candles change
  useEffect(() => {
    if (!historySeriesRef.current || !futureSeriesRef.current || !chartRef.current) return;

    historySeriesRef.current.setData(historyCandles.map(toChartCandle));
    futureSeriesRef.current.setData(futureCandles.map(toChartCandle));

    // Add decision point marker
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
      {phase === 'choosing' && (
        <div className="absolute top-3 left-3 bg-tv-panel/80 backdrop-blur-sm border border-tv-border rounded px-2 py-1">
          <span className="text-tv-muted text-xs font-mono">SPY · 5M · CHART HIDDEN</span>
        </div>
      )}
      {phase !== 'choosing' && (
        <div className="absolute top-3 left-3 flex items-center gap-3 bg-tv-panel/80 backdrop-blur-sm border border-tv-border rounded px-3 py-1.5">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-tv-buy inline-block" />
            <span className="text-xs text-tv-muted">History</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#4dd0c4] inline-block" />
            <span className="text-xs text-tv-muted">Revealed</span>
          </span>
        </div>
      )}
    </div>
  );
}
