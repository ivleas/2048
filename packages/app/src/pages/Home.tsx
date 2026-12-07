import React from 'react'

import { Button } from '@my-app/ui-library'
import { useNavigate } from 'react-router-dom'

import { loadBestScore, loadHistory } from '../engine'

export const Home: React.FC = () => {
  const navigate = useNavigate()
  const highScore = loadBestScore()
  const totalGames = loadHistory().length

  return (
    <div className="home-page">
      <header className="home-hero">
        <div className="home-hero__eyebrow">
          <span className="home-hero__eyebrow-line" />
          YOUR LITTLE PUZZLE WORLD
        </div>

        <div className="home-hero__title-wrap">
          <h1 className="pastel-title">2048<span>.</span></h1>
          <span className="home-hero__flower">✿</span>
        </div>

        <p className="subtitle">
          Маленькие числа. Большие победы.
          <br />
          Добро пожаловать в твою игру!
        </p>

        <div className="home-hero__decoration" aria-hidden="true">
          <span>✳</span>
          <span>♡</span>
          <span>✧</span>
        </div>
      </header>

      <main className="home-content">
        <section className="home-start-card">
          <div className="home-start-card__content">
            <span className="home-start-card__eyebrow">READY WHEN YOU ARE</span>
            <h2>Пора собрать<br />2048!</h2>
            <p>
              Объединяй одинаковые числа, продумывай каждый ход
              и доберись до заветной плитки.
            </p>

            <div className="home-start-card__actions">
              <Button
                label="Начать игру  →"
                onClick={() => navigate('/game')}
                variant="primary"
                size="large"
              />
              <Button
                label="История партий"
                onClick={() => navigate('/history')}
                variant="secondary"
                size="large"
              />
            </div>
          </div>

          <div className="home-start-card__art" aria-hidden="true">
            <div className="preview-tile preview-tile--two">2</div>
            <div className="preview-tile preview-tile--four">4</div>
            <div className="preview-tile preview-tile--eight">8</div>
            <div className="preview-tile preview-tile--sixteen">16</div>
            <div className="preview-tile preview-tile--thirtytwo">32</div>
            <span className="home-start-card__sparkle">✳</span>
          </div>
        </section>

        <section className="home-stats" aria-label="Игровая статистика">
          <article className="home-stat-card">
            <div className="home-stat-card__top">
              <span className="home-stat-card__icon">♛</span>
              <span className="home-stat-card__label">ЛИЧНЫЙ РЕКОРД</span>
            </div>
            <strong className="home-stat-card__value">
              {highScore.toLocaleString('ru-RU')}
            </strong>
            <span className="home-stat-card__note">Твой лучший результат</span>
          </article>

          <article className="home-stat-card home-stat-card--accent">
            <div className="home-stat-card__top">
              <span className="home-stat-card__icon">▦</span>
              <span className="home-stat-card__label">ВСЕГО ПАРТИЙ</span>
            </div>
            <strong className="home-stat-card__value">
              {totalGames}
            </strong>
            <span className="home-stat-card__note">Каждая игра — новый шанс</span>
          </article>
        </section>

        <section className="home-how">
          <div className="home-how__heading">
            <span className="home-how__eyebrow">THE RULES</span>
            <h2>Как играть?</h2>
          </div>

          <div className="home-how__steps">
            <article className="home-step">
              <span className="home-step__number">01</span>
              <div>
                <h3>Двигай плитки</h3>
                <p>Используй стрелки на клавиатуре, чтобы перемещать числа.</p>
              </div>
            </article>

            <article className="home-step">
              <span className="home-step__number">02</span>
              <div>
                <h3>Объединяй числа</h3>
                <p>Одинаковые плитки сливаются в одну с большим значением.</p>
              </div>
            </article>

            <article className="home-step">
              <span className="home-step__number">03</span>
              <div>
                <h3>Собери 2048</h3>
                <p>Продумывай ходы и постарайся получить заветную плитку!</p>
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>
  )
}