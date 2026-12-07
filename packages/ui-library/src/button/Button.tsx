import React from 'react'

type ButtonVariant = 'primary' | 'secondary'

type ButtonProps = {
  label: string
  onClick?: () => void
  disabled?: boolean
  variant?: ButtonVariant
  size?: 'small' | 'medium' | 'large'
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    background: 'linear-gradient(135deg, #e4779d 0%, #cc527f 100%)',
    color: '#fff',
    boxShadow: '0 5px 16px rgba(204, 82, 127, 0.25)'
  },
  secondary: {
    background: '#fbe2eb',
    color: '#8e4562',
    boxShadow: '0 4px 12px rgba(190, 105, 137, 0.10)'
  }
}

const sizeStyles: Record<string, React.CSSProperties> = {
  small: { padding: '8px 16px', fontSize: '14px' },
  medium: { padding: '12px 24px', fontSize: '16px' },
  large: { padding: '16px 32px', fontSize: '18px' }
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'medium'
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...variantStyles[variant],
        ...sizeStyles[size],
        border: 'none',
        borderRadius: '12px',
        fontWeight: 'bold',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.2s ease',
        fontFamily: 'inherit',
        opacity: disabled ? 0.5 : 1
      }}
    >
      {label}
    </button>
  )
}