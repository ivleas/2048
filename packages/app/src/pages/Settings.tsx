import React, {
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react'

import { useNavigate } from 'react-router-dom'

import {
  clearGameState,
  clearHistory,
  saveBestScore
} from '../engine'
import { useTheme } from './theme/useTheme'

import type { Theme } from './theme/theme-context'

type ConfirmAction = 'best' | 'history' | 'game' | 'all' | null

type DataAction = {
  id: Exclude<ConfirmAction, null>
  title: string
  description: string
  button: string
  confirmText: string
}

const actions: DataAction[] = [
  {
    id: 'best',
    title: 'Сбросить рекорд',
    description: 'Обнулить лучший результат. История партий останется.',
    button: 'Сбросить',
    confirmText: 'Сбросить'
  },
  {
    id: 'history',
    title: 'Очистить историю',
    description: 'Удалить сохранённые результаты завершённых партий.',
    button: 'Очистить',
    confirmText: 'Удалить'
  },
  {
    id: 'game',
    title: 'Удалить текущую игру',
    description: 'Удалить сохранённое игровое поле и текущий счёт.',
    button: 'Удалить',
    confirmText: 'Удалить'
  },
  {
    id: 'all',
    title: 'Сбросить все данные',
    description: 'Удалить рекорд, историю партий и сохранённую игру. Это действие нельзя отменить.',
    button: 'Сбросить всё',
    confirmText: 'Сбросить всё'
  }
]

const actionMessages: Record<Exclude<ConfirmAction, null>, string> = {
  best: 'Рекорд успешно сброшен',
  history: 'История партий очищена',
  game: 'Сохранённая игра удалена',
  all: 'Все игровые данные сброшены'
}

export const Settings: React.FC = () => {
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()

  const [showConfirm, setShowConfirm] = useState<ConfirmAction>(null)
  const [themeMessage, setThemeMessage] = useState<string | null>(null)
  const [actionMessage, setActionMessage] = useState<string | null>(null)

  const themeTimer = useRef<number | null>(null)
  const actionTimer = useRef<number | null>(null)

  const showThemeMessage = useCallback((text: string): void => {
    if (themeTimer.current !== null) {
      window.clearTimeout(themeTimer.current)
    }

    setThemeMessage(text)

    themeTimer.current = window.setTimeout(() => {
      setThemeMessage(null)
      themeTimer.current = null
    }, 2600)
  }, [])

  const showActionMessage = useCallback((text: string): void => {
    if (actionTimer.current !== null) {
      window.clearTimeout(actionTimer.current)
    }

    setActionMessage(text)

    actionTimer.current = window.setTimeout(() => {
      setActionMessage(null)
      actionTimer.current = null
    }, 2600)
  }, [])

  useEffect(() => {
    return () => {
      if (themeTimer.current !== null) {
        window.clearTimeout(themeTimer.current)
      }

      if (actionTimer.current !== null) {
        window.clearTimeout(actionTimer.current)
      }
    }
  }, [])

  const runAction = useCallback(
    (action: Exclude<ConfirmAction, null>): void => {
      if (action === 'best' || action === 'all') {
        saveBestScore(0)
      }

      if (action === 'history' || action === 'all') {
        clearHistory()
      }

      if (action === 'game' || action === 'all') {
        clearGameState()
      }

      setShowConfirm(null)

      showActionMessage(actionMessages[action])
    },
    [showActionMessage]
  )

  const handleThemeChange = (nextTheme: Theme): void => {
    if (theme === nextTheme) {
      return
    }

    setTheme(nextTheme)

    showThemeMessage(
      nextTheme === 'dark'
        ? 'Включена тёмная тема'
        : 'Включена светлая тема'
    )
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1 className="pastel-title">Настройки</h1>
        <p className="subtitle">Настрой игру так, как удобно тебе</p>
      </header>

      <div className="settings-content">
        <section className="settings-section" aria-labelledby="appearance-title">
          <div className="settings-section__heading">
            <span className="settings-section__icon" aria-hidden="true">
              ✦
            </span>

            <div>
              <h2 id="appearance-title">Внешний вид</h2>
              <p>Выбери оформление игрового пространства</p>
            </div>
          </div>

          <div
            className="theme-options"
            role="group"
            aria-label="Тема оформления"
          >
            <button
              type="button"
              className={`theme-option ${
                theme === 'light' ? 'is-selected' : ''
              }`}
              aria-pressed={theme === 'light'}
              onClick={() => handleThemeChange('light')}
            >
              <span
                className="theme-preview theme-preview--light"
                aria-hidden="true"
              >
                <span />
                <span />
                <span />
                <span />
              </span>

              <span className="theme-option__label">
                <strong>Светлая</strong>
                <small>Лёгкая и воздушная</small>
              </span>

              <span
                className="theme-option__radio"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              className={`theme-option ${
                theme === 'dark' ? 'is-selected' : ''
              }`}
              aria-pressed={theme === 'dark'}
              onClick={() => handleThemeChange('dark')}
            >
              <span
                className="theme-preview theme-preview--dark"
                aria-hidden="true"
              >
                <span />
                <span />
                <span />
                <span />
              </span>

              <span className="theme-option__label">
                <strong>Тёмная</strong>
                <small>Комфортная для вечера</small>
              </span>

              <span
                className="theme-option__radio"
                aria-hidden="true"
              />
            </button>
          </div>

          {themeMessage && (
            <div className="settings-toast" role="status">
              {themeMessage}
            </div>
          )}
        </section>

        <section
          className="settings-section settings-section--danger"
          aria-labelledby="data-title"
        >
          <div className="settings-section__heading">
            <span
              className="settings-section__icon settings-section__icon--danger"
              aria-hidden="true"
            >
              ⚠
            </span>

            <div>
              <h2 id="data-title">Управление данными</h2>
              <p>Управляй сохранёнными результатами</p>
            </div>
          </div>

          <div className="settings-actions">
            {actions.map((action) => (
              <div
                className={`settings-action ${
                  action.id === 'all' ? 'settings-action--critical' : ''
                }`}
                key={action.id}
              >
                <div className="settings-action__copy">
                  <strong>{action.title}</strong>
                  <p>{action.description}</p>

                  {showConfirm === action.id && (
                    <div className="settings-confirm" role="alert">
                      <span>
                        Подтверди действие. Удалённые данные нельзя будет восстановить.
                      </span>

                      <div className="settings-confirm__buttons">
                        <button
                          type="button"
                          className="btn btn--danger btn--small"
                          onClick={() => runAction(action.id)}
                        >
                          {action.confirmText}
                        </button>

                        <button
                          type="button"
                          className="btn btn--ghost btn--small"
                          onClick={() => setShowConfirm(null)}
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {showConfirm !== action.id && (
                  <button
                    type="button"
                    className={`btn ${
                      action.id === 'all' ? 'btn--danger' : 'btn--outline'
                    } btn--small`}
                    onClick={() => setShowConfirm(action.id)}
                  >
                    {action.button}
                  </button>
                )}
              </div>
            ))}
          </div>

          {actionMessage && (
            <div className="settings-toast" role="status">
              {actionMessage}
            </div>
          )}
        </section>

        <div className="settings-footer">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="btn btn--primary btn--medium"
          >
            Вернуться на главную
          </button>
        </div>
      </div>
    </div>
  )
}