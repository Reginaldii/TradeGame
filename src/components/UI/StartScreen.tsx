interface Props {
  onStart: () => void;
  highScore: number;
}

export default function StartScreen({ onStart, highScore }: Props) {
  return (
    <div className="h-screen bg-arcade-bg flex flex-col items-center justify-center px-6 overflow-hidden relative">

      {/* Ambient glow blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-arcade-buy/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-arcade-sell/5 blur-3xl pointer-events-none" />

      {/* Logo */}
      <div className="text-center mb-2 animate-popIn">
        <div className="font-display text-7xl sm:text-8xl tracking-widest leading-none">
          <span className="text-arcade-gold glow-gold">CANDLE</span>
          <span className="text-arcade-text ml-3">STREET</span>
        </div>
        <p className="text-arcade-muted text-sm sm:text-base mt-3 tracking-wide">
          Can you read the chart?
        </p>
      </div>

      {/* Mini chart decoration */}
      <div className="flex items-end gap-1 my-8 animate-float">
        {[18, 28, 22, 35, 26, 42, 31, 38, 24, 44, 36, 50, 39, 55].map((h, i) => {
          const up = i % 3 !== 1;
          return (
            <div key={i} className="flex flex-col items-center gap-0.5 opacity-70">
              <div className="w-px rounded-full" style={{ height: 4, backgroundColor: up ? '#00ff88' : '#ff3355' }} />
              <div className="w-2.5 rounded-sm" style={{ height: h * 0.5, backgroundColor: up ? '#00ff88' : '#ff3355', opacity: 0.9 }} />
              <div className="w-px rounded-full" style={{ height: 3, backgroundColor: up ? '#00ff88' : '#ff3355' }} />
            </div>
          );
        })}
      </div>

      {/* Hook line */}
      <div className="text-center mb-8 animate-fadeIn" style={{ animationDelay: '0.15s' }}>
        <p className="text-arcade-text font-bold text-lg sm:text-xl">
          Buy · Wait · Sell · Repeat
        </p>
        <p className="text-arcade-muted text-sm mt-1">
          60 seconds a round · Real market patterns · Build instincts fast
        </p>
      </div>

      {/* Three pillars */}
      <div className="flex gap-4 mb-10 text-center text-xs animate-fadeIn" style={{ animationDelay: '0.2s' }}>
        <div className="flex flex-col items-center gap-1">
          <span className="text-2xl">📈</span>
          <span className="text-arcade-buy font-semibold">Real charts</span>
          <span className="text-arcade-muted">SPY 5-min</span>
        </div>
        <div className="w-px bg-arcade-border" />
        <div className="flex flex-col items-center gap-1">
          <span className="text-2xl">🧠</span>
          <span className="text-arcade-xp font-semibold">AI coach</span>
          <span className="text-arcade-muted">After every trade</span>
        </div>
        <div className="w-px bg-arcade-border" />
        <div className="flex flex-col items-center gap-1">
          <span className="text-2xl">⚡</span>
          <span className="text-arcade-wait font-semibold">Fast reps</span>
          <span className="text-arcade-muted">100× per session</span>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onStart}
        className="animate-popIn px-14 py-4 font-display text-3xl tracking-widest text-arcade-bg
          bg-arcade-buy rounded-xl transition-all duration-150
          hover:scale-105 hover:shadow-buy active:scale-95
          shadow-lg shadow-arcade-buy/30"
        style={{ animationDelay: '0.25s' }}
      >
        PLAY
      </button>

      {highScore > 0 && (
        <p className="text-arcade-muted text-xs mt-4 font-mono">
          BEST &nbsp;<span className="text-arcade-gold glow-gold font-bold">+{highScore} pts</span>
        </p>
      )}

      <p className="absolute bottom-4 text-arcade-muted/30 text-[10px] tracking-widest uppercase">
        $10,000 starting balance · No real money involved
      </p>
    </div>
  );
}
