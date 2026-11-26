export async function api(ruta, metodo = 'GET', body) {
  const opciones = {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
  }

  if (body) {
    opciones.body = JSON.stringify(body)
  }

  const res = await fetch(ruta, opciones)
  const json = await res.json()

  if (!json.success) {
    throw new Error(json.message)
  }

  return json.data
}
