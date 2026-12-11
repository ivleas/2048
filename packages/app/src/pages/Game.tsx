import React, { useCallback, useEffect, useState } from 'react'

import { GameBoard, ScorePanel } from '@my-app/ui-library'
import { useNavigate } from 'react-router-dom'

import {
  addRandomTile,
  canMove,
  checkStatus,
  clearGameState,
  createInitialBoard,
  HistoryStack,
  loadBestScore,
  loadGameState,
  move,
  saveBestScore,
  saveGameRecord,
  saveGameState,
  type Board,
  type Direction,
  type GameState,
  type GameStatus
} from '../engine'

const WINNING_TILE = 2048

function hasWinningTile(board: Board): boolean {
  return board.some((row) => row.includes(WINNING_TILE))
}

export const Game: React.FC = () => {
  const navigate = useNavigate()

  const [savedState] = useState<GameState | null>(loadGameState)
  const savedWon = savedState !== null && hasWinningTile(savedState.board)

  const [grid, setGrid] = useState<Board>(() => savedState?.board ?? createInitialBoard())
  const [score, setScore] = useState<number>(() => savedState?.score ?? 0)
  const [highScore, setHighScore] = useState<number>(() => loadBestScore())
  const [gameOver, setGameOver] = useState<boolean>(
    () => savedState !== null && !savedWon && !canMove(savedState.board)
  )
  const [hasWon, setHasWon] = useState<boolean>(savedWon)
  const [showWin, setShowWin] = useState<boolean>(false)
  const [mergedPositions, setMergedPositions] = useState<Set<string>>(new Set())
  const [history] = useState<HistoryStack>(() => new HistoryStack())

  const [storageWarning, setStorageWarning] = useState<boolean>(() => {
    try {
      localStorage.setItem('__ls_test__', '1')
      localStorage.removeItem('__ls_test__')

      return false
    } catch {
      return true
    }
  })

  /**
   * записывает результат партии в историю сразу.
   * вызывается при победе (достижении 2048) или поражении (отсутствии ходов).
   * если игрок продолжает игру после победы и потом проигрывает,
   * в историю добавляется вторая запись с финальным счётом.
   */
  const saveRecord = useCallback((finalScore: number, won: boolean): void => {
    saveGameRecord({
      id: Date.now().toString(),
      score: finalScore,
      date: new Date().toISOString(),
      won
    })
  }, [])

  const handleNewGame = useCallback((): void => {
    history.clear()
    setGrid(createInitialBoard())
    setScore(0)
    setGameOver(false)
    setHasWon(false)
    setShowWin(false)
    setStorageWarning(false)
    setMergedPositions(new Set())
    clearGameState()
  }, [history])

  const handleContinue = useCallback((): void => {
    setShowWin(false)
  }, [])

  const handleUndo = useCallback((): void => {
    if (gameOver || showWin) return
    const snapshot = history.pop()

    if (snapshot === undefined) return

    setGrid(snapshot.board)
    setScore(snapshot.score)
    setShowWin(false)
    setHasWon(hasWinningTile(snapshot.board))
    setMergedPositions(new Set())

    const saved = saveGameState({
      board: snapshot.board,
      score: snapshot.score,
      bestScore: highScore,
      status: 'playing'
    })

    setStorageWarning(!saved)
  }, [history, gameOver, highScore, showWin])

  const handleMove = useCallback(
    (direction: Direction): void => {
      if (gameOver || showWin) return

      const result = move(grid, direction)

      if (!result.moved) return

      history.push({ board: grid, score })

      const gridWithNewTile = addRandomTile(result.newBoard)
      const newScore = score + result.scoreGained
      const newHighScore = Math.max(highScore, newScore)
      const status: GameStatus = checkStatus(gridWithNewTile)
      const wonNow = status === 'won'
      const lostNow = status === 'lost'

      setGrid(gridWithNewTile)
      setScore(newScore)
      setHighScore(newHighScore)

      // анимация слияния
      if (result.mergedPositions.size > 0) {
        setMergedPositions(result.mergedPositions)
        setTimeout(() => setMergedPositions(new Set()), 200)
      }

      if (newScore > highScore) {
        saveBestScore(newHighScore)
      }

      // при первой победе сразу записываем результат в историю
      if (wonNow && !hasWon) {
        setHasWon(true)
        setShowWin(true)
        saveRecord(newScore, true)
      } else if (lostNow) {
        // при поражении (включая продолжение после победы) записываем поражение
        setGameOver(true)
        saveRecord(newScore, false)
      }

      const saved = saveGameState({
        board: gridWithNewTile,
        score: newScore,
        bestScore: newHighScore,
        status
      })

      setStorageWarning(!saved)
    },
    [grid, score, highScore, gameOver, hasWon, showWin, history, saveRecord]
  )

  const handleBack = useCallback((): void => {
    navigate('/')
  }, [navigate])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
      }
      if (e.key === 'ArrowLeft') handleMove('left')
      else if (e.key === 'ArrowRight') handleMove('right')
      else if (e.key === 'ArrowUp') handleMove('up')
      else if (e.key === 'ArrowDown') handleMove('down')
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleMove])

  const hasMoves = canMove(grid)

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="pastel-title">Игра</h1>
        <p className="subtitle">Собирай плитки и двигайся к {WINNING_TILE}</p>
      </header>

      <div className="game-layout">
        <div className="game-layout__panel">
          <ScorePanel
            score={score}
            highScore={highScore}
            onNewGame={handleNewGame}
            onUndo={handleUndo}
            undoDisabled={gameOver || showWin}
          />
        </div>

        <div className="game-layout__area">
          <GameBoard grid={grid} mergedPositions={mergedPositions} />

          {gameOver && (
            <div className="overlay">
              <div className="overlay__message">
                <h2>Вы проиграли! 😿</h2>
                <p>Счёт: {score}</p>
                <button className="overlay-btn overlay-btn--primary" onClick={handleNewGame}>
                  Новая игра
                </button>
              </div>
            </div>
          )}

          {showWin && !gameOver && (
            <div className="overlay">
              <div className="overlay__message">
                <h2>Вы победили! 🎉</h2>
                <p>Счёт: {score}</p>
                <div className="overlay__actions">
                  {hasMoves && (
                    <button className="overlay-btn overlay-btn--secondary" onClick={handleContinue}>
                      Продолжить
                    </button>
                  )}
                  <button className="overlay-btn overlay-btn--primary" onClick={handleNewGame}>
                    Новая игра
                  </button>
                </div>
              </div>
            </div>
          )}

          {storageWarning && (
            <div className="game-layout__storage-warning">
              ⚠️ Прогресс не сохраняется (LocalStorage недоступен)
            </div>
          )}
        </div>
      </div>

      {!hasMoves && !gameOver && !showWin && (
        <p className="game-layout__no-moves">Нет доступных ходов!</p>
      )}

      <button onClick={handleBack} className="btn btn--secondary btn--medium game-layout__back">
        На главную
      </button>
    </div>
  )
}