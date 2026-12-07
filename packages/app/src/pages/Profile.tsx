import type { FC } from 'react'

import { useNavigate } from 'react-router-dom'

import { loadBestScore, loadHistory } from '../engine'

export const Profile: FC = () => {
  const navigate = useNavigate()

  const highScore = loadBestScore()
  const records = loadHistory()

  const totalGames = records.length
  const totalScore = records.reduce((sum, record) => sum + record.score, 0)
  const averageScore =
    totalGames > 0 ? Math.round(totalScore / totalGames) : 0

  const wins = records.filter((record) => record.won).length
  const losses = totalGames - wins

  const firstGameDate =
    totalGames > 0
      ? new Date(records[records.length - 1].date).toLocaleDateString('ru-RU')
      : '—'

  const statistics = [
    {
      icon: '🏆',
      title: 'Лучший счёт',
      value: highScore.toLocaleString('ru-RU'),
      description: 'Твой личный рекорд',
      accent: 'purple'
    },
    {
      icon: '🎮',
      title: 'Всего игр',
      value: totalGames.toString(),
      description: 'Сохранённых партий',
      accent: 'blue'
    },
    {
      icon: '📊',
      title: 'Средний счёт',
      value: averageScore.toLocaleString('ru-RU'),
      description: 'За одну партию',
      accent: 'green'
    },
    {
      icon: '✨',
      title: 'Победы',
      value: wins.toString(),
      description: 'Достигнутые победы',
      accent: 'pink'
    },
    {
      icon: '🎯',
      title: 'Поражения',
      value: losses.toString(),
      description: 'Завершённые партии',
      accent: 'orange'
    },
    {
      icon: '📅',
      title: 'Первая игра',
      value: firstGameDate,
      description: 'Начало твоей истории',
      accent: 'purple'
    }
  ]

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="pastel-title">Профиль</h1>
        <p className="subtitle">Твоя статистика и рекорды</p>
      </header>

      <section className="profile-section">
        <div className="profile-section__heading">
          <div>
            <h2>Твои достижения</h2>
            <p>Следи за своими результатами</p>
          </div>

          <span className="profile-section__icon" aria-hidden="true">
            ✨
          </span>
        </div>

        <div className="profile-stats">
          {statistics.map((statistic) => (
            <article
              key={statistic.title}
              className={`profile-stat profile-stat--${statistic.accent}`}
            >
              <div className="profile-stat__top">
                <span className="profile-stat__icon" aria-hidden="true">
                  {statistic.icon}
                </span>

                <h3>{statistic.title}</h3>
              </div>

              <strong className="profile-stat__value">
                {statistic.value}
              </strong>

              <span className="profile-stat__description">
                {statistic.description}
              </span>
            </article>
          ))}
        </div>
      </section>

      {totalGames === 0 && (
        <section className="profile-empty">
          <span aria-hidden="true">🌱</span>
          <p>
            Твоя игровая история только начинается. Сыграй первую партию,
            чтобы здесь появилась статистика!
          </p>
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