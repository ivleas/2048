import React from 'react'

import { getFontSize } from './fontSize'

type GameBoardProps = {
  grid: number[][]
}

const KNOWN_VALUES = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048]

export const GameBoard: React.FC<GameBoardProps> = ({ grid }) => {
  return (
    <div className="board">
      {grid.map((row, rowIndex) => (
        <div key={rowIndex} className="row">
          {row.map((cell, colIndex) => {
            const tileClass =
              cell === 0
                ? 'tile tile--empty'
                : KNOWN_VALUES.includes(cell)
                  ? `tile tile--${cell}`
                  : 'tile tile--big'

            return (
              <div
                key={colIndex}
                className={tileClass}
                style={{ fontSize: getFontSize(cell) }}
              >
                {cell > 0 ? cell : ''}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
