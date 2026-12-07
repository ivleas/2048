import React from 'react'

type ScorePanelProps = {
  score: number
  highScore: number
  onNewGame: () => void
  onUndo: () => void
  undoDisabled?: boolean
}

export const ScorePanel: React.FC<ScorePanelProps> = ({
  score,
  highScore,
  onNewGame,
  onUndo,
  undoDisabled = false
}) => {
  return (
    <div className="score-panel">
      <div className="score-panel__cards">
        <section className="score-card">
          <span className="score-card__label">ТЕКУЩИЙ СЧЁТ</span>
          <strong className="score-card__value">
            {score.toLocaleString('ru-RU')}
          </strong>
          <span className="score-card__icon">♡</span>
        </section>

        <section className="score-card score-card--record">
          <span className="score-card__label">ЛИЧНЫЙ РЕКОРД</span>
          <strong className="score-card__value">
            {highScore.toLocaleString('ru-RU')}
          </strong>
          <span className="score-card__icon">♛</span>
        </section>
      </div>

      <div className="score-panel__actions">
        <button
          type="button"
          onClick={onUndo}
          disabled={undoDisabled}
          className="game-action game-action--secondary"
        >
          <span>↶</span>
          Отменить ход
        </button>
        <button
          type="button"
          onClick={onNewGame}
          className="game-action game-action--primary"
        >
          <span>＋</span>
          Новая игра
        </button>
      </div>

      <p className="score-panel__hint">
        Маленький шаг — большое число ✿
      </p>
    </div>
  )
}
