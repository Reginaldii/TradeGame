import { getXPProgress } from '../../types';

interface Props {
  level: number;
  xp: number;
  accountBalance: number;
  roundsPlayed: number;
  streak: number;
}

const LEVEL_TITLES: Record<number, string> = {
  1: 'NOVICE',
  2: 'READER',
  3: 'WATCHER',
  4: 'STUDENT',
  5: 'SKILLED',
  6: 'WIZARD',
  7: 'HUNTER',
  8: 'ORACLE',
  9: 'SLAYER',
  10: 'THE GOAT',
};

function formatBalance(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function Header({ level, xp, accountBalance, roundsPlayed, streak }: Props) {
  const { current, needed, pct } = getXPProgress(xp);
  const title = LEVEL_TITLES[Math.min(level, 10)] ?? 'LEGEND';
  const balanceUp = accountBalance >= 10000;

  return (
    <header className="flex items-center gap-3 px-4 py-2 bg-arcade-panel border-b border-arcade-border shrink-0">
      {/* Logo */}
      <div className="font-display text-xl tracking-widest shrink-0">
        <span className="text-arcade-gold glow-gold">C</span>
        <span className="text-arcade-text">ANDLE</span>
        <span className="text-arcade-muted mx-1">·</span>
        <span className="text-arcade-text">ST</span>
        <span className="text-arcade-gold glow-gold">R</span>
        <span className="text-arcade-text">EET</span>
      </div>

      <div className="h-4 w-px bg-arcade-border" />

      {/* Level */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="flex flex-col items-center leading-none">
          <span className="text-[9px] text-arcade-muted tracking-widest">{title}</span>
          <span className="text-arcade-xp font-display text-xl glow-xp">{level}</span>
        </div>
        {/* XP bar */}
        <div className="hidden sm:flex flex-col gap-1 w-20">
          <div className="h-1 bg-arcade-border rounded-full overflow-hidden">
            <div
              className="h-full bg-arcade-xp rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, boxShadow: '0 0 6px rgba(56,189,248,0.8)' }}
            />
          </div>
          <span className="text-[9px] text-arcade-muted font-mono">{current}/{needed} XP</span>
        </div>
      </div>

      <div className="flex-1" />

      {/* Streak */}
      {streak > 1 && (
        <div className="font-display text-xl text-arcade-gold glow-gold animate-glowPulse shrink-0">
          {streak}× 🔥
        </div>
      )}

      {/* Balance */}
      <div className="shrink-0 text-right">
        <div className="text-[9px] text-arcade-muted tracking-widest">BALANCE</div>
        <div className={`font-mono font-bold text-sm ${balanceUp ? 'text-arcade-buy glow-buy' : 'text-arcade-sell glow-sell'}`}>
          {formatBalance(accountBalance)}
        </div>
      </div>

      {/* Round */}
      <div className="hidden sm:block shrink-0 text-right">
        <div className="text-[9px] text-arcade-muted tracking-widest">ROUND</div>
        <div className="font-display text-xl text-arcade-text">{roundsPlayed + 1}</div>
      </div>
    </header>
  );
}
