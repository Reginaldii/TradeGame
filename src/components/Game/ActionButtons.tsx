import type { PlayerDecision } from '../../types';

interface Props {
  onDecision: (d: PlayerDecision) => void;
  disabled?: boolean;
}

export default function ActionButtons({ onDecision, disabled }: Props) {
  return (
    <div className="flex gap-3 w-full max-w-xl mx-auto">
      <button
        onClick={() => onDecision('buy')}
        disabled={disabled}
        className="btn-buy flex-1 py-5 rounded-xl font-display text-2xl tracking-widest
          disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:transform-none
          disabled:hover:shadow-none"
      >
        <div className="text-3xl mb-0.5">📈</div>
        BUY
      </button>

      <button
        onClick={() => onDecision('wait')}
        disabled={disabled}
        className="btn-wait flex-1 py-5 rounded-xl font-display text-2xl tracking-widest
          disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:transform-none
          disabled:hover:shadow-none"
      >
        <div className="text-3xl mb-0.5">⏸</div>
        WAIT
      </button>

      <button
        onClick={() => onDecision('sell')}
        disabled={disabled}
        className="btn-sell flex-1 py-5 rounded-xl font-display text-2xl tracking-widest
          disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:transform-none
          disabled:hover:shadow-none"
      >
        <div className="text-3xl mb-0.5">📉</div>
        SELL
      </button>
    </div>
  );
}
