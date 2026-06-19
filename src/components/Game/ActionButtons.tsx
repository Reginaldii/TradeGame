import type { PlayerDecision } from '../../types';

interface Props {
  onDecision: (d: PlayerDecision) => void;
  disabled?: boolean;
}

export default function ActionButtons({ onDecision, disabled }: Props) {
  return (
    <div className="flex gap-3 w-full max-w-lg mx-auto">
      <button
        onClick={() => onDecision('buy')}
        disabled={disabled}
        className="flex-1 py-4 rounded-lg font-bold text-lg tracking-wide transition-all duration-150
          bg-tv-buy/20 border-2 border-tv-buy text-tv-buy
          hover:bg-tv-buy hover:text-white hover:scale-105 hover:shadow-lg hover:shadow-tv-buy/20
          active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100
          disabled:hover:bg-tv-buy/20 disabled:hover:text-tv-buy"
      >
        BUY
        <div className="text-xs font-normal opacity-70 mt-0.5">Price goes up</div>
      </button>

      <button
        onClick={() => onDecision('wait')}
        disabled={disabled}
        className="flex-1 py-4 rounded-lg font-bold text-lg tracking-wide transition-all duration-150
          bg-tv-wait/20 border-2 border-tv-wait text-tv-wait
          hover:bg-tv-wait hover:text-white hover:scale-105 hover:shadow-lg hover:shadow-tv-wait/20
          active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100
          disabled:hover:bg-tv-wait/20 disabled:hover:text-tv-wait"
      >
        WAIT
        <div className="text-xs font-normal opacity-70 mt-0.5">No clear edge</div>
      </button>

      <button
        onClick={() => onDecision('sell')}
        disabled={disabled}
        className="flex-1 py-4 rounded-lg font-bold text-lg tracking-wide transition-all duration-150
          bg-tv-sell/20 border-2 border-tv-sell text-tv-sell
          hover:bg-tv-sell hover:text-white hover:scale-105 hover:shadow-lg hover:shadow-tv-sell/20
          active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100
          disabled:hover:bg-tv-sell/20 disabled:hover:text-tv-sell"
      >
        SELL
        <div className="text-xs font-normal opacity-70 mt-0.5">Price goes down</div>
      </button>
    </div>
  );
}
