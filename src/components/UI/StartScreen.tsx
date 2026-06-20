interface Props {
  onStart: () => void;
  highScore: number;
}

const FEATURES = [
  { icon: '📈', label: 'Real chart patterns', desc: 'SPY 5-minute intraday price action' },
  { icon: '⚡', label: 'Fast repetition', desc: 'Dozens of setups per session' },
  { icon: '🧠', label: 'AI coach', desc: 'Instant feedback after every trade' },
  { icon: '🎯', label: 'Build skill', desc: 'Pattern recognition through reps' },
];

export default function StartScreen({ onStart, highScore }: Props) {
  return (
    <div className="h-screen bg-tv-bg flex flex-col items-center justify-center px-6 overflow-hidden">
      {/* Logo */}
      <div className="text-center mb-10">
        <div className="flex items-center justify-center gap-3 mb-2">
          <span className="text-5xl sm:text-6xl font-bold text-tv-gold tracking-tight">CANDLE</span>
          <span className="text-5xl sm:text-6xl font-bold text-tv-text tracking-tight">STREET</span>
        </div>
        <p className="text-tv-muted text-sm sm:text-base max-w-md mx-auto leading-relaxed">
          Read real market charts. Make the call. Get better with every rep.
        </p>
        <p className="text-tv-muted/60 text-xs mt-1 italic">Duolingo for traders.</p>
      </div>

      {/* Feature pills */}
      <div className="grid grid-cols-2 gap-3 mb-10 w-full max-w-sm">
        {FEATURES.map(f => (
          <div key={f.label} className="bg-tv-panel border border-tv-border rounded-lg p-3 flex flex-col gap-1">
            <span className="text-xl">{f.icon}</span>
            <span className="text-tv-text text-xs font-semibold">{f.label}</span>
            <span className="text-tv-muted text-xs leading-snug">{f.desc}</span>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="flex items-center gap-6 text-center mb-10 text-xs text-tv-muted">
        <div className="flex flex-col items-center gap-1">
          <span className="text-tv-text text-lg font-bold font-mono">1</span>
          <span>See a chart</span>
        </div>
        <span className="text-tv-border">→</span>
        <div className="flex flex-col items-center gap-1">
          <span className="text-tv-text text-lg font-bold font-mono">2</span>
          <span>Buy / Wait / Sell</span>
        </div>
        <span className="text-tv-border">→</span>
        <div className="flex flex-col items-center gap-1">
          <span className="text-tv-text text-lg font-bold font-mono">3</span>
          <span>See what happens</span>
        </div>
        <span className="text-tv-border">→</span>
        <div className="flex flex-col items-center gap-1">
          <span className="text-tv-text text-lg font-bold font-mono">4</span>
          <span>Repeat 100×</span>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onStart}
        className="px-12 py-4 bg-tv-xp text-white font-bold text-lg rounded-xl
          hover:bg-blue-500 hover:scale-105 transition-all duration-150
          active:scale-95 shadow-2xl shadow-tv-xp/30 tracking-wide"
      >
        START TRADING
      </button>

      {highScore > 0 && (
        <p className="text-tv-muted text-xs mt-4">
          Personal best: <span className="text-tv-gold font-mono font-bold">+{highScore} pts</span>
        </p>
      )}

      <p className="text-tv-muted/40 text-xs mt-8 text-center">
        SPY · 5-Minute bars · $10,000 starting balance
      </p>
    </div>
  );
}
