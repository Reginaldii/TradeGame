interface Props {
  totalRounds: number;
  correctDecisions: number;
  totalScore: number;
  streak: number;
  accountBalance: number;
}

function formatBalance(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function StatsBar({ totalRounds, correctDecisions, totalScore, streak, accountBalance }: Props) {
  const winRate = totalRounds > 0 ? Math.round((correctDecisions / totalRounds) * 100) : 0;
  const balanceDelta = accountBalance - 10000;
  const balanceColor = balanceDelta >= 0 ? 'text-tv-buy' : 'text-tv-sell';

  return (
    <div className="flex items-center gap-4 px-4 py-1.5 bg-tv-panel/40 border-b border-tv-border text-xs">
      <span className="text-tv-muted">
        Round <span className="text-tv-text font-mono">{totalRounds}</span>
      </span>
      <span className="text-tv-border">·</span>
      <span className="text-tv-muted">
        Win Rate <span className="text-tv-text font-mono">{winRate}%</span>
      </span>
      <span className="text-tv-border">·</span>
      <span className="text-tv-muted">
        Score <span className="text-tv-text font-mono">{totalScore > 0 ? '+' : ''}{totalScore}</span>
      </span>
      {streak > 1 && (
        <>
          <span className="text-tv-border">·</span>
          <span className="text-tv-gold font-bold">{streak}x STREAK</span>
        </>
      )}
      <div className="flex-1" />
      <span className="text-tv-muted hidden sm:block">
        Account{' '}
        <span className={`font-mono font-bold ${balanceColor}`}>
          {formatBalance(accountBalance)}
        </span>
        {balanceDelta !== 0 && (
          <span className={`font-mono ml-1 ${balanceColor}`}>
            ({balanceDelta >= 0 ? '+' : ''}{((balanceDelta / 10000) * 100).toFixed(1)}%)
          </span>
        )}
      </span>
    </div>
  );
}
