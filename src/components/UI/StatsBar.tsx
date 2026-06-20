interface Props {
  totalRounds: number;
  correctDecisions: number;
  totalScore: number;
  streak: number;
  accountBalance: number;
}

export default function StatsBar({ totalRounds, correctDecisions, totalScore, streak, accountBalance }: Props) {
  const winRate = totalRounds > 0 ? Math.round((correctDecisions / totalRounds) * 100) : 0;
  const pnl = accountBalance - 10000;

  return (
    <div className="flex items-center gap-3 px-4 py-1 bg-arcade-bg border-b border-arcade-border text-[11px] font-mono shrink-0">
      <Stat label="ROUND" value={String(totalRounds)} />
      <Sep />
      <Stat label="WIN%" value={`${winRate}%`} highlight={winRate >= 50} />
      <Sep />
      <Stat label="SCORE" value={`${totalScore > 0 ? '+' : ''}${totalScore}`} highlight={totalScore > 0} danger={totalScore < 0} />
      <div className="flex-1" />
      {pnl !== 0 && (
        <Stat
          label="P&L"
          value={`${pnl >= 0 ? '+' : ''}$${Math.abs(pnl).toFixed(0)}`}
          highlight={pnl > 0}
          danger={pnl < 0}
        />
      )}
    </div>
  );
}

function Stat({ label, value, highlight, danger }: { label: string; value: string; highlight?: boolean; danger?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="text-arcade-muted tracking-widest">{label}</span>
      <span className={highlight ? 'text-arcade-buy glow-buy' : danger ? 'text-arcade-sell glow-sell' : 'text-arcade-text font-bold'}>
        {value}
      </span>
    </span>
  );
}

function Sep() {
  return <span className="text-arcade-border">·</span>;
}
