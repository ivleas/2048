export type CellValue = number

export type Board = CellValue[][]

export type Direction = 'up' | 'down' | 'left' | 'right'

export type GameStatus = 'playing' | 'won' | 'lost'

export interface GameState {
  board: Board
  score: number
  bestScore: number
  status: GameStatus
}

export interface GameRecord {
  id: string
  score: number
  date: string
  won: boolean
}

export interface HistorySnapshot {
  board: Board
  score: number
}