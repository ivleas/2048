import React from 'react'

import { ThemeProvider } from './pages/theme/ThemeContext'
import { AppRouter } from './router'

const App: React.FC = () => (
  <ThemeProvider>
    <AppRouter />
  </ThemeProvider>
)

export default App
