import type { RoundResult } from '../../types';

interface Props {
  result: RoundResult;
  onNext: () => void;
  totalScore: number;
  streak: number;
}

const DECISION_LABELS = { buy: 'BOUGHT', sell: 'SOLD', wait: 'WAITED' };

function getVerdict(result: RoundResult): { text: string; color: string; glow: string } {
  const { decision, correct, priceChangePct, score } = result;

  if (decision === 'wait' && correct) return { text: 'PATIENCE PAYS', color: 'text-arcade-wait', glow: 'glow-wait' };
  if (decision === 'wait') return { text: 'YOU MISSED ONE', color: 'text-arcade-muted', glow: '' };

  if (score >= 200) return { text: 'PERFECT!', color: 'text-arcade-gold', glow: 'glow-gold' };
  if (score >= 100) return { text: 'NICE CALL!', color: 'text-arcade-buy', glow: 'glow-buy' };
  if (score >= 50)  return { text: 'GOOD ENOUGH', color: 'text-arcade-buy', glow: 'glow-buy' };
  if (score <= -100) return { text: 'OUCH!', color: 'text-arcade-sell', glow: 'glow-sell' };
  return { text: 'WRONG WAY', color: 'text-arcade-sell', glow: 'glow-sell' };
}

export default function FeedbackPanel({ result, onNext, totalScore, streak }: Props) {
  const { decision, entryPrice, exitPrice, priceChangePct, score, xpGained, feedbackMessages } = result;
  const verdict = getVerdict(result);
  const priceUp = priceChangePct > 0;

  return (
    <div className="animate-slideUp w-full space-y-3">

      {/* Big verdict + score */}
      <div className="flex items-center justify-between">
        <div className="animate-scorePop">
          <div className={`font-display text-4xl sm:text-5xl tracking-widest ${verdict.color} ${verdict.glow}`}>
            {verdict.text}
          </div>
          <div className="text-arcade-muted text-xs font-mono mt-1">
            {DECISION_LABELS[decision]}
            {decision !== 'wait' && (
              <> @ ${entryPrice.toFixed(2)} → ${exitPrice.toFixed(2)} &nbsp;
                <span className={priceUp ? 'text-arcade-buy' : 'text-arcade-sell'}>
                  {priceUp ? '+' : ''}{priceChangePct.toFixed(3)}%
                </span>
              </>
            )}
          </div>
        </div>

        <div className="text-right animate-scorePop" style={{ animationDelay: '0.05s' }}>
          <div className={`font-display text-4xl tracking-widest ${score >= 0 ? 'text-arcade-buy glow-buy' : 'text-arcade-sell glow-sell'}`}>
            {score > 0 ? '+' : ''}{score}
          </div>
          <div className="text-xs text-arcade-muted font-mono">
            {xpGained > 0 && <span className="text-arcade-xp glow-xp">+{xpGained} XP &nbsp;</span>}
            {streak > 1 && <span className="text-arcade-gold glow-gold">{streak}× STREAK</span>}
          </div>
        </div>
      </div>

      {/* AI coach */}
      <div className="bg-arcade-card border border-arcade-border rounded-xl px-4 py-3 space-y-1.5 animate-fadeIn">
        <div className="text-[10px] text-arcade-muted uppercase tracking-widest font-semibold mb-2 flex items-center gap-1.5">
          <span>🧠</span> AI Coach
        </div>
        {feedbackMessages.map((msg, i) => (
          <div key={i} className="flex gap-2 text-sm text-arcade-text/90 leading-relaxed">
            <span className="text-arcade-xp shrink-0 mt-0.5 text-xs">→</span>
            <span>{msg}</span>
          </div>
        ))}
      </div>

      {/* Footer row */}
      <div className="flex items-center justify-between">
        <span className="text-arcade-muted text-xs font-mono">
          TOTAL &nbsp;<span className="text-arcade-text font-bold">{totalScore > 0 ? '+' : ''}{totalScore}</span>
        </span>
        <button
          onClick={onNext}
          className="px-8 py-2.5 font-display text-xl tracking-widest text-arcade-bg
            bg-arcade-xp rounded-lg hover:scale-105 hover:shadow-xp
            active:scale-95 transition-all duration-150 shadow-lg shadow-arcade-xp/20"
        >
          NEXT →
        </button>
      </div>
    </div>
  );
}
