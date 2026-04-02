import { useState } from 'react';
import { QuizLobby } from './components/QuizLobby';
import { QuizGame } from './components/QuizGame';
import { QuizResults } from './components/QuizResults';
import { quizService } from './services/quizService';

type GameState = 'lobby' | 'playing' | 'results';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('lobby');

  const handleStartGame = (playerName: string, mode: 'solo' | 'team' | 'tournament') => {
    quizService.createSession(playerName, mode);
    quizService.startGame();
    setGameState('playing');
  };

  const handleGameComplete = () => {
    setGameState('results');
  };

  const handlePlayAgain = () => {
    setGameState('lobby');
  };

  return (
    <div className="size-full">
      {gameState === 'lobby' && <QuizLobby onStart={handleStartGame} />}
      {gameState === 'playing' && <QuizGame onComplete={handleGameComplete} />}
      {gameState === 'results' && <QuizResults onPlayAgain={handlePlayAgain} />}
    </div>
  );
}