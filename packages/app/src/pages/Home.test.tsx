import React from 'react'

import { render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'

import { Home } from './Home'

describe('Home', () => {
  it('renders title', () => {
    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('2048')
  })

  it('renders start game button', () => {
    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    )
    expect(screen.getByRole('button', { name: /начать игру/i })).toBeInTheDocument()
  })

  it('renders history button', () => {
    render(
      <BrowserRouter>
        <Home />
      </BrowserRouter>
    )
    expect(screen.getByRole('button', { name: /история партий/i })).toBeInTheDocument()
  })
})