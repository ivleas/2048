import React, { useCallback, useEffect, useRef, useState } from 'react'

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

  const [storageWarning, setStorageWarning] = useState<boolean>(() => {
    try {
      localStorage.setItem('__ls_test__', '1')
      localStorage.removeItem('__ls_test__')

      return false
    } catch {
      return true
    }
  })

  const [history] = useState<HistoryStack>(() => new HistoryStack())

  const recordSavedRef = useRef<boolean>(false)

  const handleNewGame = useCallback((): void => {
    history.clear()
    setGrid(createInitialBoard())
    setScore(0)
    setGameOver(false)
    setHasWon(false)
    setShowWin(false)
    setStorageWarning(false)
    recordSavedRef.current = false
    clearGameState()
  }, [history])

  const handleContinue = useCallback((): void => {
    setShowWin(false)
    recordSavedRef.current = false
  }, [])

  const handleUndo = useCallback((): void => {
    if (gameOver || showWin) {
      return
    }
    const snapshot = history.pop()

    if (snapshot === undefined) {
      return
    }

    setGrid(snapshot.board)
    setScore(snapshot.score)
    setShowWin(false)
    setHasWon(hasWinningTile(snapshot.board))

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
      if (gameOver || showWin) {
        return
      }

      const result = move(grid, direction)

      if (!result.moved) {
        return
      }

      history.push({ board: grid, score })

      const gridWithNewTile = addRandomTile(result.newBoard)
      const newScore = score + result.scoreGained
      const newHighScore = Math.max(highScore, newScore)
      const wonNow = !hasWon && checkStatus(gridWithNewTile) === 'won'
      const lostNow = !canMove(gridWithNewTile)
      const status: GameStatus = wonNow ? 'won' : lostNow ? 'lost' : 'playing'

      setGrid(gridWithNewTile)
      setScore(newScore)
      setHighScore(newHighScore)

      if (newScore > highScore) {
        saveBestScore(newHighScore)
      }

      if (wonNow && !recordSavedRef.current) {
        setHasWon(true)
        setShowWin(true)
        saveGameRecord({
          id: Date.now().toString(),
          score: newScore,
          date: new Date().toISOString(),
          won: true
        })
        recordSavedRef.current = true
      }

      if (lostNow && !wonNow && !recordSavedRef.current) {
        setGameOver(true)
        saveGameRecord({
          id: Date.now().toString(),
          score: newScore,
          date: new Date().toISOString(),
          won: false
        })
        recordSavedRef.current = true
      }

      const saved = saveGameState({
        board: gridWithNewTile,
        score: newScore,
        bestScore: newHighScore,
        status
      })

      setStorageWarning(!saved)
    },
    [grid, score, highScore, gameOver, hasWon, showWin, history]
  )

  const handleBack = useCallback((): void => {
    navigate('/')
  }, [navigate])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
      }

      if (e.key === 'ArrowLeft') {
        handleMove('left')
      } else if (e.key === 'ArrowRight') {
        handleMove('right')
      } else if (e.key === 'ArrowUp') {
        handleMove('up')
      } else if (e.key === 'ArrowDown') {
        handleMove('down')
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleMove])

  const hasMoves = canMove(grid)

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="pastel-title">Игра</h1>
        <p className="subtitle">Собирай плитки и двигайся к 2048</p>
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
          <GameBoard grid={grid} />

          {gameOver && (
            <div className="game-over-overlay">
              <div className="game-over-message">
                <h2>Вы проиграли! 😿</h2>
                <p>Счёт: {score}</p>
                <button
                  onClick={handleNewGame}
                  style={{
                    padding: '12px 24px',
                    border: 'none',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-strong))',
                    color: '#fff',
                    fontSize: '16px',
                    fontWeight: 800,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-body)',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(204, 82, 127, 0.3)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  Новая игра
                </button>
              </div>
            </div>
          )}

          {showWin && !gameOver && (
            <div className="game-over-overlay">
              <div className="game-over-message">
                <h2>Вы победили! 🎉</h2>
                <p>Счёт: {score}</p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  {hasMoves && (
                    <button
                      onClick={handleContinue}
                      style={{
                        padding: '12px 24px',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                        background: 'var(--accent-soft)',
                        color: 'var(--text-primary)',
                        fontSize: '16px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        fontFamily: 'var(--font-body)',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)'
                      }}
                    >
                      Продолжить
                    </button>
                  )}
                  <button
                    onClick={handleNewGame}
                    style={{
                      padding: '12px 24px',
                      border: 'none',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, var(--accent), var(--accent-strong))',
                      color: '#fff',
                      fontSize: '16px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontFamily: 'var(--font-body)',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)'
                      e.currentTarget.style.boxShadow = '0 6px 20px rgba(204, 82, 127, 0.3)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  >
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
        <p className="game-layout__no-moves">
          Нет доступных ходов!
        </p>
      )}

      <button
        onClick={handleBack}
        className="btn btn--secondary btn--medium game-layout__back"
      >
        На главную
      </button>
    </div>
  )
}