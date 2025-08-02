import { type Cell as CellType } from '../types';

interface CellProps {
  cell: CellType;
  onReveal: (row: number, col: number) => void;
  onFlag: (row: number, col: number) => void;
  gameStatus: 'playing' | 'won' | 'lost';
}

export const Cell = ({ cell, onReveal, onFlag, gameStatus }: CellProps) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (gameStatus !== 'playing' || cell.isFlagged) return;
    onReveal(cell.row, cell.col);
  };

  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (gameStatus !== 'playing' || cell.isRevealed) return;
    onFlag(cell.row, cell.col);
  };

  const getCellContent = () => {
    if (cell.isFlagged) return '🚩';
    if (!cell.isRevealed) return '';
    if (cell.isMine) return '💣';
    if (cell.neighborMines > 0) return cell.neighborMines.toString();
    return '';
  };

  const getCellClasses = () => {
    const baseClasses = 'w-8 h-8 border border-gray-400 flex items-center justify-center text-sm font-bold cursor-pointer select-none transition-colors';
    
    if (cell.isRevealed) {
      if (cell.isMine) {
        return `${baseClasses} bg-red-500 text-white`;
      }
      return `${baseClasses} bg-gray-200 text-gray-800`;
    }
    
    if (cell.isFlagged) {
      return `${baseClasses} bg-yellow-200 hover:bg-yellow-300`;
    }
    
    return `${baseClasses} bg-gray-300 hover:bg-gray-400`;
  };

  const getNumberColor = () => {
    if (!cell.isRevealed || cell.isMine || cell.neighborMines === 0) return '';
    
    const colors = [
      '', // 0
      'text-blue-600', // 1
      'text-green-600', // 2
      'text-red-600', // 3
      'text-purple-600', // 4
      'text-yellow-600', // 5
      'text-pink-600', // 6
      'text-black', // 7
      'text-gray-600', // 8
    ];
    
    return colors[cell.neighborMines] || 'text-black';
  };

  return (
    <button
      className={`${getCellClasses()} ${getNumberColor()}`}
      onClick={handleClick}
      onContextMenu={handleRightClick}
      disabled={gameStatus !== 'playing'}
    >
      {getCellContent()}
    </button>
  );
};