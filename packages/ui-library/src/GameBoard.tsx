import React, { useEffect, useState } from 'react'

import { getFontSize } from './fontSize'

type GameBoardProps = {
  grid: number[][]
  mergedPositions?: Set<string>
}

export const GameBoard: React.FC<GameBoardProps> = ({ grid, mergedPositions = new Set() }) => {
  const [newTiles, setNewTiles] = useState<Set<string>>(new Set())

  useEffect(() => {
    const newSet = new Set<string>()

    grid.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (cell !== 0) {
          newSet.add(`${r}-${c}`)
        }
      })
    })

    if (newSet.size > 0) {
      const frame = requestAnimationFrame(() => {
        setNewTiles(newSet)
      })

      const timer = setTimeout(() => {
        setNewTiles(new Set())
      }, 300)

      return () => {
        cancelAnimationFrame(frame)
        clearTimeout(timer)
      }
    }
  }, [grid])

  return (
    <div className="board board--moving">
      {grid.map((row, rowIndex) => (
        <div className="row" key={rowIndex}>
          {row.map((value, colIndex) => {
            const key = `${rowIndex}-${colIndex}`
            const isNew = newTiles.has(key)
            const isMerged = mergedPositions.has(key)

            const classes = [
              'tile',
              value === 0 ? 'tile--empty' : value > 2048 ? 'tile--big' : `tile--${value}`,
              isNew ? 'tile--new' : '',
              isMerged ? 'tile--merged' : ''
            ]
              .filter(Boolean)
              .join(' ')

            return (
              <div className={classes} key={key}>
                {value > 0 && (
                  <span style={{ fontSize: getFontSize(value) }}>
                    {value}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}