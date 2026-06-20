import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import CandleChart from '../components/Chart/CandleChart';
import ActionButtons from '../components/Game/ActionButtons';
import FeedbackPanel from '../components/Game/FeedbackPanel';
import Header from '../components/UI/Header';
import StatsBar from '../components/UI/StatsBar';
import NewsTicker from '../components/UI/NewsTicker';

const REVEAL_INTERVAL_MS = 180;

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
  const correctDecisions = useGameStore(s => s.correctDecisions);

  const revealTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    initGame();
  }, []);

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
        <span className="text-tv-muted animate-pulse text-sm">Loading charts...</span>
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

      <StatsBar
        totalRounds={roundsPlayed}
        correctDecisions={correctDecisions}
        totalScore={totalScore}
        streak={currentStreak}
        accountBalance={accountBalance}
      />

      {/* Chart — takes all remaining space above the action panel */}
      <div className="flex-1 min-h-0 relative">
        <CandleChart
          candles={visibleCandles}
          decisionTime={decisionTime}
          phase={phase}
        />
      </div>

      {/* Action panel — fixed height, scrollable on tiny screens */}
      <div className="shrink-0 border-t border-tv-border bg-tv-bg px-3 sm:px-4 py-3 space-y-2 overflow-y-auto max-h-[45vh]">
        {phase === 'choosing' && (
          <div className="animate-fadeIn space-y-2">
            <p className="text-center text-arcade-muted text-[10px] uppercase tracking-widest font-mono">
              next 10 candles — what happens?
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
