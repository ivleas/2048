import type { Board, GameRecord, GameState } from './types'

const GAME_STATE_KEY = '2048-game-state'
const HISTORY_KEY = '2048-history'
const BEST_SCORE_KEY = '2048-best-score'

/* ========================================
   Type Guards (проверка формы данных)
   ======================================== */

function isBoard(value: unknown): value is Board {
  return (
    Array.isArray(value) &&
    value.length === 4 &&
    value.every(
      (row) =>
        Array.isArray(row) &&
        row.length === 4 &&
        row.every((cell) => typeof cell === 'number')
    )
  )
}

function isGameState(value: unknown): value is GameState {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const state = value as Record<string, unknown>

  return (
    isBoard(state.board) &&
    typeof state.score === 'number' &&
    typeof state.bestScore === 'number' &&
    (state.status === 'playing' ||
      state.status === 'won' ||
      state.status === 'lost')
  )
}

function isGameRecord(value: unknown): value is GameRecord {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const record = value as Record<string, unknown>

  return (
    typeof record.id === 'string' &&
    typeof record.score === 'number' &&
    typeof record.date === 'string' &&
    typeof record.won === 'boolean'
  )
}

function isGameRecordArray(value: unknown): value is GameRecord[] {
  return Array.isArray(value) && value.every(isGameRecord)
}

/* ========================================
   Загрузка данных
   ======================================== */

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(GAME_STATE_KEY)

    if (raw === null) {
      return null
    }

    const parsed: unknown = JSON.parse(raw)

    return isGameState(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function loadHistory(): GameRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)

    if (raw === null) {
      return []
    }

    const parsed: unknown = JSON.parse(raw)

    return isGameRecordArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function loadBestScore(): number {
  try {
    const raw = localStorage.getItem(BEST_SCORE_KEY)

    if (raw === null) {
      return 0
    }

    const score = Number(raw)

    return Number.isFinite(score) ? score : 0
  } catch {
    return 0
  }
}

/* ========================================
   Сохранение данных
   ======================================== */

export function saveGameState(state: GameState): boolean {
  try {
    localStorage.setItem(GAME_STATE_KEY, JSON.stringify(state))

    return true
  } catch {
    return false
  }
}

export function saveGameRecord(record: GameRecord): void {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    const history: GameRecord[] = raw ? JSON.parse(raw) : []

    history.unshift(record)

    localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  } catch {
    // LocalStorage недоступен
  }
}

export function saveBestScore(score: number): void {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(score))
  } catch {
    // LocalStorage недоступен
  }
}

/* ========================================
   Очистка данных
   ======================================== */

export function clearGameState(): void {
  try {
    localStorage.removeItem(GAME_STATE_KEY)
  } catch {
    // LocalStorage недоступен
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY)
  } catch {
    // LocalStorage недоступен
  }
}