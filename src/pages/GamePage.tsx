import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import CandleChart from '../components/Chart/CandleChart';
import ActionButtons from '../components/Game/ActionButtons';
import FeedbackPanel from '../components/Game/FeedbackPanel';
import Header from '../components/UI/Header';
import NewsTicker from '../components/UI/NewsTicker';

const REVEAL_INTERVAL_MS = 200;

export default function GamePage() {
  const {
    phase,
    currentDay,
    decisionIndex,
    roundResult,
    xp,
    level,
    accountBalance,
    roundsPlayed,
    currentStreak,
    totalScore,
    initGame,
    makeDecision,
    revealCandle,
    finishReveal,
    nextRound,
    getVisibleCandles,
  } = useGameStore();

  const revealTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    initGame();
  }, []);

  // Auto-reveal future candles one at a time
  useEffect(() => {
    if (phase !== 'revealing') {
      if (revealTimerRef.current) {
        clearInterval(revealTimerRef.current);
        revealTimerRef.current = null;
      }
      return;
    }

    revealTimerRef.current = setInterval(() => {
      const { revealedCount } = useGameStore.getState();
      if (revealedCount >= 9) {
        clearInterval(revealTimerRef.current!);
        revealTimerRef.current = null;
        finishReveal();
      } else {
        revealCandle();
      }
    }, REVEAL_INTERVAL_MS);

    return () => {
      if (revealTimerRef.current) clearInterval(revealTimerRef.current);
    };
  }, [phase]);

  const visibleCandles = getVisibleCandles();
  const decisionTime = currentDay?.candles[decisionIndex]?.time ?? 0;

  if (!currentDay) {
    return (
      <div className="h-screen bg-tv-bg flex items-center justify-center">
        <span className="text-tv-muted animate-pulse">Loading charts...</span>
      </div>
    );
  }

  return (
    <div className="h-screen bg-tv-bg flex flex-col overflow-hidden select-none">
      <Header
        level={level}
        xp={xp}
        accountBalance={accountBalance}
        roundsPlayed={roundsPlayed}
        streak={currentStreak}
      />

      {/* Chart area */}
      <div className="flex-1 min-h-0 relative">
        <CandleChart
          candles={visibleCandles}
          decisionTime={decisionTime}
          phase={phase}
        />

        {/* Revealing overlay */}
        {phase === 'revealing' && (
          <div className="absolute inset-0 pointer-events-none flex items-end justify-center pb-8">
            <div className="bg-tv-panel/90 backdrop-blur-sm border border-tv-border rounded-lg px-4 py-2 flex items-center gap-2">
              <div className="w-2 h-2 bg-[#4dd0c4] rounded-full animate-pulse" />
              <span className="text-[#4dd0c4] text-sm font-medium">Revealing next 10 candles...</span>
            </div>
          </div>
        )}
      </div>

      {/* Action area */}
      <div className="shrink-0 border-t border-tv-border bg-tv-bg px-4 py-3 space-y-3">
        {phase === 'choosing' && (
          <div className="animate-fadeIn space-y-2">
            <p className="text-center text-tv-muted text-xs uppercase tracking-widest">
              What happens in the next 10 candles?
            </p>
            <ActionButtons onDecision={makeDecision} />
          </div>
        )}

        {phase === 'revealing' && (
          <div className="animate-fadeIn">
            <ActionButtons onDecision={() => {}} disabled />
          </div>
        )}

        {phase === 'scoring' && roundResult && (
          <FeedbackPanel
            result={roundResult}
            onNext={nextRound}
            totalScore={totalScore}
            streak={currentStreak}
          />
        )}
      </div>

      <NewsTicker />
    </div>
  );
}
