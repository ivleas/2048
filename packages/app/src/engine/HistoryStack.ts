import type { HistorySnapshot } from './types'

export class HistoryStack {
  private stack: HistorySnapshot[] = []

  push(snapshot: HistorySnapshot): void {
    this.stack.push({
      board: snapshot.board.map((row) => [...row]),
      score: snapshot.score
    })
  }

  pop(): HistorySnapshot | undefined {
    return this.stack.pop()
  }

  clear(): void {
    this.stack = []
  }

  canUndo(): boolean {
    return this.stack.length > 0
  }
}