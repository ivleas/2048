import { WINNING_TILE } from './types'

import type { Board, Direction, GameStatus } from './types'

export function createEmptyBoard(): Board {
  return Array(4).fill(null).map(() => Array(4).fill(0))
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => [...row])
}

export function addRandomTile(board: Board): Board {
  const newBoard: Board = board.map((row) => [...row])
  const emptyCells: [number, number][] = []

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (newBoard[r][c] === 0) {
        emptyCells.push([r, c])
      }
    }
  }

  if (emptyCells.length > 0) {
    const [r, c] = emptyCells[Math.floor(Math.random() * emptyCells.length)]

    newBoard[r][c] = Math.random() < 0.9 ? 2 : 4
  }

  return newBoard
}

export function createInitialBoard(): Board {
  let board = createEmptyBoard()

  board = addRandomTile(board)
  board = addRandomTile(board)

  return board
}

export function rotateBoard(board: Board, times: number): Board {
  const size = board.length
  let result: Board = board.map((row) => [...row])

  for (let t = 0; t < times; t++) {
    const rotated: Board = Array(size).fill(null).map(() => Array(size).fill(0))

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        rotated[c][size - 1 - r] = result[r][c]
      }
    }
    result = rotated
  }

  return result
}

export function moveLeft(board: Board): {
  newBoard: Board
  moved: boolean
  scoreGained: number
  mergedPositions: Set<string>
} {
  const newBoard: Board = board.map((row) => [...row])
  let moved = false
  let scoreGained = 0
  const mergedPositions = new Set<string>()

  for (let r = 0; r < 4; r++) {
    const row: number[] = newBoard[r].filter((val) => val !== 0)
    const mergedInRow = new Set<number>()

    for (let i = 0; i < row.length - 1; i++) {
      if (row[i] === row[i + 1]) {
        row[i] *= 2
        scoreGained += row[i]
        row.splice(i + 1, 1)
        mergedInRow.add(i)
      }
    }

    while (row.length < 4) {
      row.push(0)
    }

    if (newBoard[r].join(',') !== row.join(',')) {
      moved = true
    }
    newBoard[r] = row

    for (const col of mergedInRow) {
      mergedPositions.add(`${r}-${col}`)
    }
  }

  return { newBoard, moved, scoreGained, mergedPositions }
}

export function move(
  board: Board,
  direction: Direction
): { newBoard: Board; moved: boolean; scoreGained: number; mergedPositions: Set<string> } {
  let rotated: Board = board
  let rotations = 0

  if (direction === 'up') {
    rotations = 3
  } else if (direction === 'right') {
    rotations = 2
  } else if (direction === 'down') {
    rotations = 1
  }

  if (rotations > 0) {
    rotated = rotateBoard(board, rotations)
  }

  const result = moveLeft(rotated)

  if (rotations > 0) {
    result.newBoard = rotateBoard(result.newBoard, 4 - rotations)

    const size = board.length
    const rotatedMerged = new Set<string>()

    for (const pos of result.mergedPositions) {
      const [r, c] = pos.split('-').map(Number)
      let nr = r
      let nc = c

      for (let t = 0; t < 4 - rotations; t++) {
        const temp = nr

        nr = nc
        nc = size - 1 - temp
      }
      rotatedMerged.add(`${nr}-${nc}`)
    }
    result.mergedPositions = rotatedMerged
  }

  return result
}

export function canMove(board: Board): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) {
        return true
      }

      if (c < 3 && board[r][c] === board[r][c + 1]) {
        return true
      }

      if (r < 3 && board[r][c] === board[r + 1][c]) {
        return true
      }
    }
  }

  return false
}

export function hasWinningTile(board: Board): boolean {
  return board.some((row) => row.includes(WINNING_TILE))
}

export function checkStatus(board: Board): GameStatus {
  if (hasWinningTile(board)) {
    return 'won'
  }

  if (canMove(board)) {
    return 'playing'
  }

  return 'lost'
}