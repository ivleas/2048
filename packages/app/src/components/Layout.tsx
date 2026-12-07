import React from 'react'

import { Link, Outlet, useLocation } from 'react-router-dom'

type NavItem = {
  path: string
  label: string
  emoji: string
}

const navItems: NavItem[] = [
  { path: '/', label: 'Главная', emoji: '⌂' },
  { path: '/game', label: 'Игра', emoji: '▦' },
  { path: '/history', label: 'История', emoji: '◷' },
  { path: '/settings', label: 'Настройки', emoji: '⚙' },
  { path: '/profile', label: 'Профиль', emoji: '♡' }
]

export const Layout: React.FC = () => {
  const location = useLocation()

  return (
    <div className="site-shell">
      <div className="site-container">
        <nav className="main-nav" aria-label="Основная навигация">
          <Link to="/" className="nav-brand" aria-label="На главную">
            <span className="nav-brand__mark">2048</span>
            <span className="nav-brand__caption">PUZZLE CLUB</span>
          </Link>

          <div className="main-nav__links">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`nav-link ${isActive ? 'nav-link--active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="nav-link__emoji">{item.emoji}</span>
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>

          <div className="nav-status">
            <span className="nav-status__dot" />
            ГОТОВЫ ИГРАТЬ?
          </div>
        </nav>

        <main className="site-content">
          <Outlet />
        </main>

        <footer className="site-footer">
          <span>2048</span>
          <span>СОБИРАЙ. ОБЪЕДИНЯЙ. ПОБЕЖДАЙ.</span>
        </footer>
      </div>
    </div>
  )
}