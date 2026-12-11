const LOCALE = 'en-US'

function toText(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function toDate(text) {
  const [year, month, day] = text.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function today() {
  return toText(new Date())
}

export function shiftDate(text, days) {
  const date = toDate(text)
  date.setDate(date.getDate() + days)
  return toText(date)
}

export function weekOf(text) {
  const monday = toDate(text)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return { from: toText(monday), to: toText(sunday) }
}

export function formatDate(text) {
  return toDate(text).toLocaleDateString(LOCALE, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

export function dateParts(text) {
  const date = toDate(text)
  return {
    day: date.getDate(),
    month: date.toLocaleDateString(LOCALE, { month: 'short' }),
    weekday: date.toLocaleDateString(LOCALE, { weekday: 'short' }),
  }
}

export function formatPrice(value) {
  return `$${Number(value).toLocaleString(LOCALE)}`
}
