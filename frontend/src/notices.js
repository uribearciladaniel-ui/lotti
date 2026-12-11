export function success(text) {
  return { type: 'success', text }
}

export function error(text) {
  return { type: 'error', text }
}
