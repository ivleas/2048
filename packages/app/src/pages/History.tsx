import type { FC } from 'react'

import { useNavigate } from 'react-router-dom'

import { loadHistory } from '../engine'

export const History: FC = () => {
  const navigate = useNavigate()
  const allRecords = loadHistory()
  const records = allRecords.slice(0, 10)

  const formatDate = (isoString: string): string => {
    const date = new Date(isoString)

    if (Number.isNaN(date.getTime())) {
      return 'Дата неизвестна'
    }

    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="pastel-title">История</h1>
        <p className="subtitle">Твои маленькие и большие победы</p>
      </header>

      {records.length === 0 ? (
        <section className="history-empty">
          <div className="history-empty__icon" aria-hidden="true">
            🎮
          </div>

          <h2 className="history-empty__title">
            Здесь пока пусто
          </h2>

          <p className="history-empty__description">
            Сыграй первую партию, и здесь появится история твоих результатов.
          </p>

          <button
            type="button"
            onClick={() => navigate('/game')}
            className="btn btn--primary btn--medium"
          >
            Начать игру
          </button>
        </section>
      ) : (
        <section className="history-list" aria-label="Последние партии">
          <div className="history-list__heading">
            <span>Последние {records.length} из {allRecords.length}</span>
          </div>

          <div className="history-list__items">
            {records.map((record) => (
              <article
                key={record.id}
                className={`history-record ${
                  record.won
                    ? 'history-record--win'
                    : 'history-record--loss'
                }`}
              >
                <div className="history-record__main">
                  <div className="history-record__icon" aria-hidden="true">
                    {record.won ? '🏆' : '🎮'}
                  </div>

                  <div className="history-record__info">
                    <h3 className="history-record__title">
                      {record.won ? 'Победа' : 'Поражение'}
                    </h3>

                    <time
                      className="history-record__date"
                      dateTime={record.date}
                    >
                      {formatDate(record.date)}
                    </time>
                  </div>
                </div>

                <div className="history-record__score">
                  <span>Счёт</span>
                  <strong>{record.score.toLocaleString('ru-RU')}</strong>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => navigate('/')}
        className="btn btn--secondary btn--medium page__back"
      >
        ← На главную
      </button>
    </div>
  )
}