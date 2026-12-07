import { HistoryStack } from './HistoryStack'

import type { Board } from './types'

describe('HistoryStack', () => {
  const sourceBoard: Board = [
    [2, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ]

  it('сохраняет независимую копию поля и счёт', () => {
    const stack = new HistoryStack()
    const board: Board = sourceBoard.map((row) => [...row])

    stack.push({ board, score: 8 })
    board[0][0] = 4

    expect(stack.pop()).toEqual({
      board: [
        [2, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ],
      score: 8
    })
  })

  it('возвращает undefined, если стек пуст', () => {
    const stack = new HistoryStack()

    expect(stack.pop()).toBeUndefined()
  })

  it('сообщает о возможности отмены и очищается', () => {
    const stack = new HistoryStack()

    expect(stack.canUndo()).toBe(false)
    stack.push({ board: sourceBoard, score: 0 })
    expect(stack.canUndo()).toBe(true)
    stack.clear()
    expect(stack.canUndo()).toBe(false)
  })
})