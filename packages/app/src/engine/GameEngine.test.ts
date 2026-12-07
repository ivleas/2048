import {
  addRandomTile,
  canMove,
  checkStatus,
  cloneBoard,
  createEmptyBoard,
  createInitialBoard,
  move,
  moveLeft,
  rotateBoard
} from './GameEngine'

describe('GameEngine', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  describe('createEmptyBoard', () => {
    it('создаёт поле 4x4, заполненное нулями', () => {
      const board = createEmptyBoard()

      expect(board).toHaveLength(4)
      expect(board[0]).toHaveLength(4)
      expect(board.flat().every((cell) => cell === 0)).toBe(true)
    })
  })

  describe('cloneBoard', () => {
    it('создаёт независимую копию поля', () => {
      const original = createEmptyBoard()

      original[0][0] = 2

      const clone = cloneBoard(original)

      expect(clone[0][0]).toBe(2)

      clone[0][0] = 4
      expect(original[0][0]).toBe(2)
    })
  })

  describe('addRandomTile', () => {
    it('добавляет плитку 2 или 4 в пустую клетку', () => {
      const board = createEmptyBoard()
      const newBoard = addRandomTile(board)
      const emptyCount = newBoard.flat().filter((cell) => cell === 0).length

      expect(emptyCount).toBe(15)

      const addedValue = newBoard.flat().find((cell) => cell !== 0)

      expect([2, 4]).toContain(addedValue)
    })

    it('создаёт плитку 4, если случайное значение не меньше 0.9', () => {
      jest.spyOn(Math, 'random').mockReturnValue(0.95)

      const board = createEmptyBoard()
      const newBoard = addRandomTile(board)
      const addedValue = newBoard.flat().find((cell) => cell !== 0)

      expect(addedValue).toBe(4)
    })

    it('не изменяет поле, если нет пустых клеток', () => {
      const board: number[][] = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 4096],
        [8192, 16384, 32768, 65536]
      ]

      const newBoard = addRandomTile(board)

      expect(newBoard).toEqual(board)
    })
  })

  describe('createInitialBoard', () => {
    it('создаёт поле с двумя плитками', () => {
      const board = createInitialBoard()
      const nonZeroCount = board.flat().filter((cell) => cell !== 0).length

      expect(nonZeroCount).toBe(2)
    })
  })

  describe('rotateBoard', () => {
    it('поворачивает поле на 90 градусов по часовой стрелке', () => {
      const board: number[][] = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16]
      ]

      const rotated = rotateBoard(board, 1)

      expect(rotated[0][0]).toBe(13)
      expect(rotated[0][1]).toBe(9)
      expect(rotated[0][2]).toBe(5)
      expect(rotated[0][3]).toBe(1)
    })

    it('поворот на 180 градусов', () => {
      const board: number[][] = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16]
      ]

      const rotated = rotateBoard(board, 2)

      expect(rotated[0][0]).toBe(16)
      expect(rotated[3][3]).toBe(1)
    })

    it('поворот на 270 градусов', () => {
      const board: number[][] = [
        [1, 2, 3, 4],
        [5, 6, 7, 8],
        [9, 10, 11, 12],
        [13, 14, 15, 16]
      ]

      const rotated = rotateBoard(board, 3)

      expect(rotated[0][0]).toBe(4)
      expect(rotated[0][1]).toBe(8)
    })

    it('поворот на 360 градусов возвращает исходное поле', () => {
      const board = createInitialBoard()
      const rotated = rotateBoard(board, 4)

      expect(rotated).toEqual(board)
    })

    it('поворот на 0 градусов возвращает исходное поле', () => {
      const board = createInitialBoard()
      const rotated = rotateBoard(board, 0)

      expect(rotated).toEqual(board)
    })
  })

  describe('moveLeft', () => {
    it('сдвигает плитки влево и сливает одинаковые', () => {
      const board: number[][] = [
        [2, 2, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ]

      const result = moveLeft(board)

      expect(result.newBoard[0]).toEqual([4, 0, 0, 0])
      expect(result.moved).toBe(true)
      expect(result.scoreGained).toBe(4)
    })

    it('не двигает поле, если сдвиг невозможен', () => {
      const board: number[][] = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 4096],
        [8192, 16384, 32768, 65536]
      ]

      const result = moveLeft(board)

      expect(result.moved).toBe(false)
      expect(result.scoreGained).toBe(0)
    })

    it('сдвигает плитки влево без слияния', () => {
      const board: number[][] = [
        [0, 2, 0, 4],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ]

      const result = moveLeft(board)

      expect(result.newBoard[0]).toEqual([2, 4, 0, 0])
      expect(result.moved).toBe(true)
      expect(result.scoreGained).toBe(0)
    })

    it('сливает несколько пар в одной строке', () => {
      const board: number[][] = [
        [2, 2, 4, 4],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ]

      const result = moveLeft(board)

      expect(result.newBoard[0]).toEqual([4, 8, 0, 0])
      expect(result.scoreGained).toBe(12)
    })

    it('не сливает уже слитую плитку повторно', () => {
      const board: number[][] = [
        [2, 2, 2, 2],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ]

      const result = moveLeft(board)

      expect(result.newBoard[0]).toEqual([4, 4, 0, 0])
      expect(result.scoreGained).toBe(8)
    })
  })

  describe('move', () => {
    it('возвращает moved=false, если поле не изменилось', () => {
      const board: number[][] = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 4096],
        [8192, 16384, 32768, 65536]
      ]

      const result = move(board, 'left')

      expect(result.moved).toBe(false)
    })

    it('двигает плитки влево и сливает', () => {
      const board: number[][] = [
        [2, 2, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ]

      const result = move(board, 'left')

      expect(result.moved).toBe(true)
      expect(result.scoreGained).toBe(4)
      expect(result.newBoard[0][0]).toBe(4)
    })

    it('двигает плитки вверх и сливает', () => {
      const board: number[][] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [2, 0, 0, 0],
        [2, 0, 0, 0]
      ]

      const result = move(board, 'up')

      expect(result.moved).toBe(true)
      expect(result.newBoard[0][0]).toBe(4)
    })

    it('двигает плитки вправо и сливает', () => {
      const board: number[][] = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 2, 2]
      ]

      const result = move(board, 'right')

      expect(result.moved).toBe(true)
      expect(result.newBoard[3][3]).toBe(4)
    })

    it('двигает плитки вниз и сливает', () => {
      const board: number[][] = [
        [2, 0, 0, 0],
        [2, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ]

      const result = move(board, 'down')

      expect(result.moved).toBe(true)
      expect(result.newBoard[3][0]).toBe(4)
    })
  })

  describe('canMove', () => {
    it('возвращает true, если есть пустые клетки', () => {
      const board = createEmptyBoard()

      expect(canMove(board)).toBe(true)
    })

    it('возвращает true, если есть соседние одинаковые плитки по горизонтали', () => {
      const board: number[][] = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 4096],
        [8192, 16384, 32768, 32768]
      ]

      expect(canMove(board)).toBe(true)
    })

    it('возвращает true, если есть соседние одинаковые плитки по вертикали', () => {
      const board: number[][] = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 4096],
        [8192, 16384, 32768, 4096]
      ]

      expect(canMove(board)).toBe(true)
    })

    it('возвращает false, если ходов нет', () => {
      const board: number[][] = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 4096],
        [8192, 16384, 32768, 65536]
      ]

      expect(canMove(board)).toBe(false)
    })
  })

  describe('checkStatus', () => {
    it('возвращает won, если есть плитка 2048', () => {
      const board: number[][] = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2048, 4096],
        [8192, 16384, 32768, 65536]
      ]

      expect(checkStatus(board)).toBe('won')
    })

    it('возвращает lost, если ходов нет и нет 2048', () => {
      const board: number[][] = [
        [2, 4, 8, 16],
        [32, 64, 128, 256],
        [512, 1024, 2047, 4096],
        [8192, 16384, 32768, 65536]
      ]

      expect(checkStatus(board)).toBe('lost')
    })

    it('возвращает playing, если игра продолжается', () => {
      const board = createInitialBoard()

      expect(checkStatus(board)).toBe('playing')
    })
  })
})