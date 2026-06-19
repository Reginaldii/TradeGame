import type { RoundResult } from '../../types';

interface Props {
  result: RoundResult;
  onNext: () => void;
  totalScore: number;
  streak: number;
}

const DECISION_LABELS = { buy: 'BOUGHT', sell: 'SOLD SHORT', wait: 'WAITED' };
const DECISION_COLORS = { buy: 'text-tv-buy', sell: 'text-tv-sell', wait: 'text-tv-wait' };

export default function FeedbackPanel({ result, onNext, totalScore, streak }: Props) {
  const { decision, entryPrice, exitPrice, priceChangePct, score, xpGained, correct, feedbackMessages } = result;

  const isProfit = decision === 'wait' ? correct : (decision === 'buy' ? priceChangePct > 0 : priceChangePct < 0);
  const scoreColor = score > 0 ? 'text-tv-buy' : score < 0 ? 'text-tv-sell' : 'text-tv-wait';
  const priceChangeColor = priceChangePct > 0 ? 'text-tv-buy' : 'text-tv-sell';

  return (
    <div className="animate-slideUp w-full space-y-3">
      {/* Result summary row */}
      <div className="flex items-center justify-between bg-tv-panel border border-tv-border rounded-lg px-4 py-3">
        <div className="flex items-center gap-4">
          <span className={`font-bold text-sm ${DECISION_COLORS[decision]}`}>
            {DECISION_LABELS[decision]}
          </span>
          {decision !== 'wait' && (
            <>
              <span className="text-tv-muted text-sm font-mono">
                @ ${entryPrice.toFixed(2)} → ${exitPrice.toFixed(2)}
              </span>
              <span className={`font-mono font-bold text-sm ${priceChangeColor}`}>
                {priceChangePct > 0 ? '+' : ''}{priceChangePct.toFixed(3)}%
              </span>
            </>
          )}
          {decision === 'wait' && (
            <span className="text-tv-muted text-sm font-mono">
              Move: {priceChangePct > 0 ? '+' : ''}{priceChangePct.toFixed(3)}%
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          {streak > 1 && (
            <span className="text-tv-gold text-sm font-bold">
              {streak}x STREAK
            </span>
          )}
          <span className={`font-bold text-lg font-mono ${scoreColor}`}>
            {score > 0 ? '+' : ''}{score} pts
          </span>
          {xpGained > 0 && (
            <span className="text-tv-xp text-sm font-bold">+{xpGained} XP</span>
          )}
        </div>
      </div>

      {/* AI Coach feedback */}
      <div className="bg-tv-panel/60 border border-tv-border rounded-lg px-4 py-3 space-y-2">
        <div className="text-xs text-tv-muted uppercase tracking-wider font-semibold mb-2">
          AI Coach
        </div>
        {feedbackMessages.map((msg, i) => (
          <div key={i} className="flex gap-2 text-sm text-tv-text leading-relaxed">
            <span className="text-tv-muted shrink-0 mt-0.5">→</span>
            <span>{msg}</span>
          </div>
        ))}
      </div>

      {/* Next round button */}
      <div className="flex items-center justify-between">
        <span className="text-tv-muted text-sm">
          Total: <span className="text-tv-text font-mono font-semibold">{totalScore > 0 ? '+' : ''}{totalScore} pts</span>
        </span>
        <button
          onClick={onNext}
          className="px-8 py-3 bg-tv-xp text-white font-bold rounded-lg
            hover:bg-blue-500 hover:scale-105 transition-all duration-150
            active:scale-95 shadow-lg shadow-tv-xp/20"
        >
          Next Round →
        </button>
      </div>
    </div>
  );
}
