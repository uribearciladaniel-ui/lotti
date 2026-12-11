export function exito(texto) {
  return { tipo: 'exito', texto }
}

export function error(texto) {
  return { tipo: 'error', texto }
}
