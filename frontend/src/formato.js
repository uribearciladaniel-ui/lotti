function aTexto(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

function aFecha(texto) {
  const [anio, mes, dia] = texto.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

export function fechaHoy() {
  return aTexto(new Date())
}

export function moverFecha(texto, dias) {
  const fecha = aFecha(texto)
  fecha.setDate(fecha.getDate() + dias)
  return aTexto(fecha)
}

export function semanaDe(texto) {
  const lunes = aFecha(texto)
  lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7))
  const domingo = new Date(lunes)
  domingo.setDate(lunes.getDate() + 6)
  return { desde: aTexto(lunes), hasta: aTexto(domingo) }
}

export function formatoFecha(texto) {
  return aFecha(texto).toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function partesFecha(texto) {
  const fecha = aFecha(texto)
  return {
    dia: fecha.getDate(),
    mes: fecha.toLocaleDateString('es-CO', { month: 'short' }).replace('.', ''),
    semana: fecha.toLocaleDateString('es-CO', { weekday: 'short' }).replace('.', ''),
  }
}

export function formatoPrecio(valor) {
  return `$${Number(valor).toLocaleString('es-CO')}`
}
