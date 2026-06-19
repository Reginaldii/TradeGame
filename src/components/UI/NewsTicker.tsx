import { useEffect, useRef, useState } from 'react';
import { buildTickerString } from '../../data/newsHeadlines';

export default function NewsTicker() {
  const [tickerText] = useState(() => buildTickerString() + '   ·   ' + buildTickerString());
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div className="shrink-0 bg-tv-panel border-t border-tv-border overflow-hidden h-7 flex items-center">
      <div className="text-[10px] text-tv-muted font-mono px-2 shrink-0 border-r border-tv-border mr-2">
        MARKET
      </div>
      <div className="overflow-hidden flex-1 relative">
        <div
          ref={ref}
          className="whitespace-nowrap animate-ticker inline-block text-[11px] text-tv-muted font-mono"
          style={{ animationDuration: '60s' }}
        >
          {tickerText}
        </div>
      </div>
    </div>
  );
}
