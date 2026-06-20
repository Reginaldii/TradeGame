import { useState } from 'react';
import StartScreen from './components/UI/StartScreen';
import GamePage from './pages/GamePage';

export default function App() {
  const [started, setStarted] = useState(false);
  const [highScore, setHighScore] = useState(0);

  const handleStart = () => setStarted(true);

  if (!started) {
    return <StartScreen onStart={handleStart} highScore={highScore} />;
  }

  return <GamePage />;
}
