import { getXPProgress } from '../../types';

interface Props {
  level: number;
  xp: number;
  accountBalance: number;
  roundsPlayed: number;
  streak: number;
}

const LEVEL_TITLES: Record<number, string> = {
  1: 'Novice Trader',
  2: 'Chart Reader',
  3: 'Tape Reader',
  4: 'Market Student',
  5: 'Skilled Trader',
  6: 'Market Wizard',
  7: 'Gamma Hunter',
  8: 'The Oracle',
  9: 'Market Slayer',
  10: 'The GOAT',
};

function formatBalance(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function Header({ level, xp, accountBalance, roundsPlayed, streak }: Props) {
  const { current, needed, pct } = getXPProgress(xp);
  const title = LEVEL_TITLES[Math.min(level, 10)] ?? 'Legend';

  return (
    <header className="flex items-center gap-4 px-4 py-2 bg-tv-panel border-b border-tv-border shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-tv-gold font-bold text-lg tracking-tight">CANDLE</span>
        <span className="text-tv-text font-bold text-lg tracking-tight">STREET</span>
      </div>

      <div className="h-5 w-px bg-tv-border" />

      {/* Level & XP */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs text-tv-muted">Lv</span>
        <span className="text-tv-xp font-bold font-mono text-sm">{level}</span>
        <div className="hidden sm:flex flex-col gap-0.5 min-w-[100px]">
          <div className="text-[10px] text-tv-muted leading-none">{title}</div>
          <div className="h-1.5 bg-tv-border rounded-full overflow-hidden w-24">
            <div
              className="h-full bg-tv-xp rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="text-[10px] text-tv-muted leading-none">{current}/{needed} XP</div>
        </div>
      </div>

      <div className="h-5 w-px bg-tv-border hidden sm:block" />

      {/* Account Balance */}
      <div className="flex items-center gap-1.5 shrink-0">
        <span className="text-tv-muted text-xs hidden sm:block">Balance</span>
        <span className={`font-mono font-bold text-sm ${accountBalance >= 10000 ? 'text-tv-buy' : 'text-tv-sell'}`}>
          {formatBalance(accountBalance)}
        </span>
      </div>

      <div className="flex-1" />

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs shrink-0">
        {streak > 1 && (
          <span className="text-tv-gold font-bold">
            {streak}x STREAK
          </span>
        )}
        <span className="text-tv-muted hidden sm:block">
          Round <span className="text-tv-text font-mono">{roundsPlayed + 1}</span>
        </span>
      </div>
    </header>
  );
}
