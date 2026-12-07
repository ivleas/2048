import React from 'react'

import { render, screen } from '@testing-library/react'

import { getFontSize } from './fontSize'
import { GameBoard } from './GameBoard'

describe('GameBoard', () => {
  it('рендерит поле 4x4', () => {
    const grid: number[][] = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ]

    const { container } = render(<GameBoard grid={grid} />)
    const tiles = container.querySelectorAll('.tile')

    expect(tiles).toHaveLength(16)
  })

  it('отображает числа на плитках', () => {
    const grid: number[][] = [
      [2, 4, 8, 16],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ]

    render(<GameBoard grid={grid} />)

    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('16')).toBeInTheDocument()
  })

  it('применяет правильные классы для плиток', () => {
    const grid: number[][] = [
      [2, 0, 2048, 4096],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ]

    const { container } = render(<GameBoard grid={grid} />)

    const tile2 = container.querySelector('.tile--2')
    const tileEmpty = container.querySelector('.tile--empty')
    const tile2048 = container.querySelector('.tile--2048')
    const tileBig = container.querySelector('.tile--big')

    expect(tile2).toBeInTheDocument()
    expect(tileEmpty).toBeInTheDocument()
    expect(tile2048).toBeInTheDocument()
    expect(tileBig).toBeInTheDocument()
  })

  it('подбирает размер шрифта для чисел разной длины', () => {
    expect(getFontSize(2)).toBe('clamp(20px, 5vw, 32px)')
    expect(getFontSize(100)).toBe('clamp(17px, 4vw, 26px)')
    expect(getFontSize(1000)).toBe('clamp(14px, 3.5vw, 21px)')
    expect(getFontSize(10000)).toBe('clamp(12px, 3vw, 17px)')
    expect(getFontSize(100000)).toBe('clamp(10px, 2.5vw, 14px)')
    expect(getFontSize(1000000)).toBe('clamp(9px, 2vw, 12px)')
    expect(getFontSize(10000000)).toBe('clamp(9px, 2vw, 12px)')
  })
})