import { render, screen, fireEvent } from '@testing-library/react'

import { Button } from './Button'

describe('Button', () => {
  it('renders label', () => {
    render(<Button label="click me" onClick={() => {}} />)
    expect(screen.getByRole('button', { name: 'click me' })).toBeInTheDocument()
  })

  it('calls onClick when clicked', () => {
    const handleClick = jest.fn()

    render(<Button label="click" onClick={handleClick} />)
    fireEvent.click(screen.getByRole('button', { name: 'click' }))
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('is disabled when disabled prop is true', () => {
    render(<Button label="disabled" onClick={() => {}} disabled={true} />)
    expect(screen.getByRole('button', { name: 'disabled' })).toBeDisabled()
  })

  it('renders secondary variant with small size', () => {
    render(<Button label="secondary" variant="secondary" size="small" />)
    expect(screen.getByRole('button', { name: 'secondary' })).toBeInTheDocument()
  })
})