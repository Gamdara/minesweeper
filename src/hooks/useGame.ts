import { useState, useCallback, useEffect, useRef } from 'react';
import { type Cell, type GameStatus, type Difficulty, DIFFICULTY_CONFIG } from '../types';

export const useGame = (difficulty: Difficulty = 'easy') => {
  const config = DIFFICULTY_CONFIG[difficulty];
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>('playing');
  const [flagCount, setFlagCount] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isFirstClick, setIsFirstClick] = useState(true);
  const flaggingRef = useRef(false);

  const initializeGrid = useCallback(() => {
    const newGrid: Cell[][] = [];
    for (let row = 0; row < config.rows; row++) {
      const gridRow: Cell[] = [];
      for (let col = 0; col < config.cols; col++) {
        gridRow.push({
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0,
          row,
          col,
        });
      }
      newGrid.push(gridRow);
    }
    return newGrid;
  }, [config.rows, config.cols]);

  const placeMines = useCallback((grid: Cell[][], excludeRow: number, excludeCol: number) => {
    const newGrid = grid.map(row => row.map(cell => ({ ...cell, isMine: false })));
    let minesPlaced = 0;
    
    while (minesPlaced < config.mines) {
      const row = Math.floor(Math.random() * config.rows);
      const col = Math.floor(Math.random() * config.cols);
      
      if (!newGrid[row][col].isMine && !(row === excludeRow && col === excludeCol)) {
        newGrid[row][col].isMine = true;
        minesPlaced++;
      }
    }
    
    return newGrid;
  }, [config.mines, config.rows, config.cols]);

  const calculateNeighborMines = useCallback((grid: Cell[][]) => {
    const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
    
    for (let row = 0; row < config.rows; row++) {
      for (let col = 0; col < config.cols; col++) {
        if (!newGrid[row][col].isMine) {
          let count = 0;
          for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
              const newRow = row + i;
              const newCol = col + j;
              if (
                newRow >= 0 && newRow < config.rows &&
                newCol >= 0 && newCol < config.cols &&
                newGrid[newRow][newCol].isMine
              ) {
                count++;
              }
            }
          }
          newGrid[row][col].neighborMines = count;
        }
      }
    }
    
    return newGrid;
  }, [config.rows, config.cols]);

  const revealCell = useCallback((row: number, col: number) => {
    if (gameStatus !== 'playing') return;
    
    setGrid(currentGrid => {
      let newGrid = [...currentGrid];
      
      if (isFirstClick) {
        newGrid = placeMines(newGrid, row, col);
        newGrid = calculateNeighborMines(newGrid);
        setIsFirstClick(false);
      }
      
      const cell = newGrid[row][col];
      if (cell.isRevealed || cell.isFlagged) return currentGrid;
      
      newGrid[row][col] = { ...cell, isRevealed: true };
      
      if (cell.isMine) {
        setGameStatus('lost');
        return newGrid.map(gridRow =>
          gridRow.map(gridCell => ({ ...gridCell, isRevealed: true }))
        );
      }
      
      if (cell.neighborMines === 0) {
        const queue: [number, number][] = [[row, col]];
        const visited = new Set<string>();
        
        while (queue.length > 0) {
          const [currentRow, currentCol] = queue.shift()!;
          const key = `${currentRow}-${currentCol}`;
          
          if (visited.has(key)) continue;
          visited.add(key);
          
          for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
              const newRow = currentRow + i;
              const newCol = currentCol + j;
              
              if (
                newRow >= 0 && newRow < config.rows &&
                newCol >= 0 && newCol < config.cols &&
                !newGrid[newRow][newCol].isRevealed &&
                !newGrid[newRow][newCol].isFlagged &&
                !newGrid[newRow][newCol].isMine
              ) {
                newGrid[newRow][newCol] = { ...newGrid[newRow][newCol], isRevealed: true };
                if (newGrid[newRow][newCol].neighborMines === 0) {
                  queue.push([newRow, newCol]);
                }
              }
            }
          }
        }
      }
      
      return newGrid;
    });
  }, [gameStatus, isFirstClick, placeMines, calculateNeighborMines, config.rows, config.cols]);

  const toggleFlag = useCallback((row: number, col: number) => {
    if (gameStatus !== 'playing') return;
    
    // Prevent concurrent flag operations
    if (flaggingRef.current) return;
    flaggingRef.current = true;
    
    // Get current cell state first
    const currentCell = grid[row]?.[col];
    if (!currentCell || currentCell.isRevealed) {
      flaggingRef.current = false;
      return;
    }
    
    // Update flag count based on current state
    const wasFlagged = currentCell.isFlagged;
    setFlagCount(count => wasFlagged ? count - 1 : count + 1);
    
    // Update grid
    setGrid(currentGrid => {
      const newGrid = currentGrid.map(gridRow => 
        gridRow.map(cell => {
          if (cell.row === row && cell.col === col) {
            return { ...cell, isFlagged: !wasFlagged };
          }
          return cell;
        })
      );
      return newGrid;
    });
    
    // Reset the flag after state update
    setTimeout(() => {
      flaggingRef.current = false;
    }, 0);
  }, [gameStatus, grid]);

  const resetGame = useCallback(() => {
    setGrid(initializeGrid());
    setGameStatus('playing');
    setFlagCount(0);
    setTimer(0);
    setIsFirstClick(true);
    flaggingRef.current = false;
  }, [initializeGrid]);

  useEffect(() => {
    resetGame();
  }, [resetGame, difficulty]);

  useEffect(() => {
    if (gameStatus === 'playing' && !isFirstClick) {
      const interval = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [gameStatus, isFirstClick]);

  useEffect(() => {
    if (gameStatus === 'playing' && grid.length > 0 && !isFirstClick) {
      const revealedCells = grid.flat().filter(cell => cell.isRevealed && !cell.isMine).length;
      const totalSafeCells = config.rows * config.cols - config.mines;
      
      console.log(`Revealed: ${revealedCells}, Total safe: ${totalSafeCells}`);
      
      if (revealedCells === totalSafeCells) {
        console.log('WIN CONDITION MET!');
        setGameStatus('won');
      }
    }
  }, [grid, gameStatus, config.rows, config.cols, config.mines, isFirstClick]);

  return {
    grid,
    gameStatus,
    flagCount,
    timer,
    minesLeft: config.mines - flagCount,
    revealCell,
    toggleFlag,
    resetGame,
  };
};