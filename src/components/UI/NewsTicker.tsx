import { useState } from 'react';
import { buildTickerString } from '../../data/newsHeadlines';

export default function NewsTicker() {
  const [text] = useState(() => buildTickerString() + '   ·   ' + buildTickerString());

  return (
    <div className="shrink-0 bg-arcade-panel border-t border-arcade-border overflow-hidden h-6 flex items-center">
      <div className="text-[9px] text-arcade-muted font-mono px-2 shrink-0 border-r border-arcade-border mr-2 tracking-widest">
        FEED
      </div>
      <div className="overflow-hidden flex-1">
        <div className="whitespace-nowrap animate-ticker inline-block text-[10px] text-arcade-muted/70 font-mono">
          {text}
        </div>
      </div>
    </div>
  );
}
