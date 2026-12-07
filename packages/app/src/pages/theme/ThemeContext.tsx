import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react'

import {
  THEME_STORAGE_KEY,
  ThemeContext,
  type Theme
} from './theme-context'

function getInitialTheme(): Theme {
  try {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)

    if (savedTheme === 'dark') {
      return 'dark'
    }

    return 'light'
  } catch {
    return 'light'
  }
}

export const ThemeProvider: React.FC<React.PropsWithChildren> = ({
  children
}) => {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)

  const setTheme = useCallback((nextTheme: Theme): void => {
    setThemeState(nextTheme)

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    } catch {
      // Тема останется активной до перезагрузки страницы.
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
  }, [theme])

  const value = useMemo(
    () => ({ theme, setTheme }),
    [theme, setTheme]
  )

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}
