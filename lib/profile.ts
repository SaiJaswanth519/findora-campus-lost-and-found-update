const PHONE_PATTERN = /^\+?[0-9 ()-]+$/
const MIN_PHONE_DIGITS = 7
const MAX_PHONE_DIGITS = 15

export function isValidPhone(value: string): boolean {
  if (!PHONE_PATTERN.test(value)) return false
  const digitCount = value.replace(/\D/g, '').length
  return digitCount >= MIN_PHONE_DIGITS && digitCount <= MAX_PHONE_DIGITS
}
