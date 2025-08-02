import { useState } from 'react';
import { GameBoard } from './components/GameBoard';
import { useGame } from './hooks/useGame';
import { type Difficulty } from './types';

function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const {
    grid,
    gameStatus,
    flagCount,
    timer,
    minesLeft,
    revealCell,
    toggleFlag,
    resetGame,
  } = useGame(difficulty);

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <GameBoard
        grid={grid}
        gameStatus={gameStatus}
        minesLeft={minesLeft}
        timer={timer}
        difficulty={difficulty}
        onReveal={revealCell}
        onFlag={toggleFlag}
        onReset={resetGame}
        onDifficultyChange={handleDifficultyChange}
      />
    </div>
  );
}

export default App;
