import {
  loadGameState,
  loadHistory,
  loadBestScore,
  saveGameState,
  saveGameRecord,
  saveBestScore,
  clearGameState,
  clearHistory,
} from './StorageService'

import type { Board, GameRecord, GameState } from './types'

// --- мок localStorage ---
// перед каждым тестом сбрасываем localStorage, чтобы тесты не влияли друг на друга
beforeEach(() => {
  localStorage.clear()
  jest.restoreAllMocks()
})

// --- вспомогательные данные ---
const validBoard: Board = [
  [2, 4, 8, 16],
  [32, 64, 128, 256],
  [512, 1024, 2048, 0],
  [0, 0, 0, 0],
]

const validGameState: GameState = {
  board: validBoard,
  score: 1024,
  bestScore: 2048,
  status: 'playing',
}

const validGameRecord: GameRecord = {
  id: 'abc-123',
  score: 5000,
  date: '2026-12-16T10:00:00.000Z',
  won: true,
}

// ==========================================================
// loadGameState
// ==========================================================
describe('loadGameState', () => {
  it('возвращает корректное состояние из localStorage', () => {
    localStorage.setItem('2048-game-state', JSON.stringify(validGameState))
    const result = loadGameState()

    expect(result).toEqual(validGameState)
  })

  it('возвращает null, если ключа нет в хранилище', () => {
    expect(loadGameState()).toBeNull()
  })

  it('возвращает null при невалидном json', () => {
    localStorage.setItem('2048-game-state', '{broken json')
    expect(loadGameState()).toBeNull()
  })

  it('возвращает null, если board не является массивом 4x4', () => {
    const badState = { ...validGameState, board: [[2, 2], [0, 0]] }

    localStorage.setItem('2048-game-state', JSON.stringify(badState))
    expect(loadGameState()).toBeNull()
  })

  it('возвращает null, если score не число', () => {
    const badState = { ...validGameState, score: 'тысяча' }

    localStorage.setItem('2048-game-state', JSON.stringify(badState))
    expect(loadGameState()).toBeNull()
  })

  it('возвращает null, если status имеет неизвестное значение', () => {
    const badState = { ...validGameState, status: 'hacked' }

    localStorage.setItem('2048-game-state', JSON.stringify(badState))
    expect(loadGameState()).toBeNull()
  })

  it('возвращает null, если данные — строка вместо объекта', () => {
    localStorage.setItem('2048-game-state', '"просто строка"')
    expect(loadGameState()).toBeNull()
  })

  it('возвращает null при исключении из localStorage.getItem', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('доступ запрещён')
    })
    expect(loadGameState()).toBeNull()
  })
})

// ==========================================================
// loadHistory
// ==========================================================
describe('loadHistory', () => {
  it('возвращает массив записей из хранилища', () => {
    const history = [validGameRecord, { ...validGameRecord, id: 'xyz-456' }]

    localStorage.setItem('2048-history', JSON.stringify(history))
    expect(loadHistory()).toEqual(history)
  })

  it('возвращает пустой массив, если ключа нет', () => {
    expect(loadHistory()).toEqual([])
  })

  it('возвращает пустой массив при невалидном json', () => {
    localStorage.setItem('2048-history', 'not a json')
    expect(loadHistory()).toEqual([])
  })

  it('возвращает пустой массив, если элемент не проходит валидацию', () => {
    const badHistory = [validGameRecord, { id: 123, score: 'oops' }]

    localStorage.setItem('2048-history', JSON.stringify(badHistory))
    expect(loadHistory()).toEqual([])
  })

  it('возвращает пустой массив, если данные — не массив', () => {
    localStorage.setItem('2048-history', JSON.stringify({ id: '1', score: 100 }))
    expect(loadHistory()).toEqual([])
  })
  
  it('возвращает пустой массив, если элемент — примитив или null', () => {
    const badHistory = [42, 'oops', null, true]

    localStorage.setItem('2048-history', JSON.stringify(badHistory))
    expect(loadHistory()).toEqual([])
  })
})

// ==========================================================
// loadBestScore
// ==========================================================
describe('loadBestScore', () => {
  it('возвращает сохранённый рекорд', () => {
    localStorage.setItem('2048-best-score', '8192')
    expect(loadBestScore()).toBe(8192)
  })

  it('возвращает 0, если ключа нет', () => {
    expect(loadBestScore()).toBe(0)
  })

  it('возвращает 0, если значение не является числом', () => {
    localStorage.setItem('2048-best-score', 'abc')
    expect(loadBestScore()).toBe(0)
  })

  it('возвращает 0 при NaN в хранилище', () => {
    localStorage.setItem('2048-best-score', 'NaN')
    expect(loadBestScore()).toBe(0)
  })

  it('возвращает 0 при Infinity в хранилище', () => {
    localStorage.setItem('2048-best-score', 'Infinity')
    expect(loadBestScore()).toBe(0)
  })

  it('возвращает 0 при исключении чтения', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('read error')
    })
    expect(loadBestScore()).toBe(0)
  })
})

// ==========================================================
// saveGameState
// ==========================================================
describe('saveGameState', () => {
  it('сохраняет состояние и возвращает true', () => {
    const ok = saveGameState(validGameState)

    expect(ok).toBe(true)
    const raw = localStorage.getItem('2048-game-state')

    expect(JSON.parse(raw as string)).toEqual(validGameState)
  })

  it('возвращает false, если localStorage недоступен', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('квота превышена')
    })
    expect(saveGameState(validGameState)).toBe(false)
  })
})

// ==========================================================
// saveGameRecord
// ==========================================================
describe('saveGameRecord', () => {
  it('добавляет новую запись в начало истории', () => {
    saveGameRecord(validGameRecord)
    const history = loadHistory()

    expect(history).toHaveLength(1)
    expect(history[0]).toEqual(validGameRecord)
  })

  it('сохраняет несколько записей в правильном порядке', () => {
    const secondRecord = { ...validGameRecord, id: 'second', score: 1000 }

    saveGameRecord(validGameRecord)
    saveGameRecord(secondRecord)
    const history = loadHistory()

    expect(history).toHaveLength(2)
    expect(history[0].id).toBe('second') // новая запись в начале
    expect(history[1].id).toBe('abc-123')
  })

  it('не падает, если localStorage недоступен', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('no storage')
    })
    expect(() => saveGameRecord(validGameRecord)).not.toThrow()
  })
})

// ==========================================================
// saveBestScore
// ==========================================================
describe('saveBestScore', () => {
  it('сохраняет рекорд как строку', () => {
    saveBestScore(4096)
    expect(localStorage.getItem('2048-best-score')).toBe('4096')
  })

  it('не падает при недоступности хранилища', () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    expect(() => saveBestScore(9999)).not.toThrow()
  })
})

// ==========================================================
// clearGameState
// ==========================================================
describe('clearGameState', () => {
  it('удаляет состояние из хранилища', () => {
    localStorage.setItem('2048-game-state', JSON.stringify(validGameState))
    clearGameState()
    expect(localStorage.getItem('2048-game-state')).toBeNull()
  })

  it('не падает, если localStorage недоступен', () => {
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(() => clearGameState()).not.toThrow()
  })
})

// ==========================================================
// clearHistory
// ==========================================================
describe('clearHistory', () => {
  it('удаляет историю из хранилища', () => {
    localStorage.setItem('2048-history', JSON.stringify([validGameRecord]))
    clearHistory()
    expect(localStorage.getItem('2048-history')).toBeNull()
  })

  it('не падает при исключении', () => {
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(() => clearHistory()).not.toThrow()
  })
})