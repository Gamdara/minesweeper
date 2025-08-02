import { Cell } from './Cell';
import { type Cell as CellType, type GameStatus, type Difficulty } from '../types';

interface GameBoardProps {
  grid: CellType[][];
  gameStatus: GameStatus;
  minesLeft: number;
  timer: number;
  difficulty: Difficulty;
  onReveal: (row: number, col: number) => void;
  onFlag: (row: number, col: number) => void;
  onReset: () => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
}

export const GameBoard = ({
  grid,
  gameStatus,
  minesLeft,
  timer,
  difficulty,
  onReveal,
  onFlag,
  onReset,
  onDifficultyChange,
}: GameBoardProps) => {
  const getStatusEmoji = () => {
    switch (gameStatus) {
      case 'won': return '😎';
      case 'lost': return '😵';
      default: return '🙂';
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      className="flex flex-col items-center gap-4 p-4"
      onContextMenu={(e) => e.preventDefault()}
    >
      <h1 className="text-3xl font-bold text-gray-800">Minesweeper</h1>
      
      <div className="flex gap-4 items-center">
        <select
          value={difficulty}
          onChange={(e) => onDifficultyChange(e.target.value as Difficulty)}
          className="px-3 py-1 border border-gray-300 rounded"
        >
          <option value="easy">Easy (9x9)</option>
          <option value="medium">Medium (16x16)</option>
          <option value="hard">Hard (16x30)</option>
        </select>
      </div>

      <div className="flex items-center gap-6 bg-gray-100 p-4 rounded-lg">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Mines:</span>
          <span className="bg-red-600 text-white px-2 py-1 rounded font-mono">
            {minesLeft.toString().padStart(3, '0')}
          </span>
        </div>
        
        <button
          onClick={onReset}
          className="text-2xl hover:scale-110 transition-transform"
        >
          {getStatusEmoji()}
        </button>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Time:</span>
          <span className="bg-red-600 text-white px-2 py-1 rounded font-mono">
            {formatTime(timer)}
          </span>
        </div>
      </div>

      {gameStatus === 'won' && (
        <div className="text-green-600 font-bold text-lg">
          🎉 Congratulations! You won! 🎉
        </div>
      )}
      
      {gameStatus === 'lost' && (
        <div className="text-red-600 font-bold text-lg">
          💥 Game Over! Try again! 💥
        </div>
      )}

      <div 
        className="grid gap-1 bg-gray-500 p-2 rounded"
        style={{
          gridTemplateColumns: `repeat(${grid[0]?.length || 0}, minmax(0, 1fr))`,
        }}
      >
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <Cell
              key={`${rowIndex}-${colIndex}`}
              cell={cell}
              onReveal={onReveal}
              onFlag={onFlag}
              gameStatus={gameStatus}
            />
          ))
        )}
      </div>
      
      <div className="text-sm text-gray-600 text-center max-w-md">
        <p>Left click to reveal • Right click to flag</p>
        <p>Find all mines without clicking on them!</p>
      </div>
    </div>
  );
};