export function getFontSize(value: number): string {
  const digits = String(value).length

  if (digits <= 2) {
    return 'clamp(20px, 5vw, 32px)'
  }

  if (digits === 3) {
    return 'clamp(17px, 4vw, 26px)'
  }

  if (digits === 4) {
    return 'clamp(14px, 3.5vw, 21px)'
  }

  if (digits === 5) {
    return 'clamp(12px, 3vw, 17px)'
  }

  if (digits === 6) {
    return 'clamp(10px, 2.5vw, 14px)'
  }

  return 'clamp(9px, 2vw, 12px)'
}