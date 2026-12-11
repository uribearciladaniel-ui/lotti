export async function api(ruta, metodo = 'GET', body) {
  const token = localStorage.getItem('token')

  const opciones = {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
  }

  if (token) {
    opciones.headers.Authorization = `Bearer ${token}`
  }

  if (body) {
    opciones.body = JSON.stringify(body)
  }

  const res = await fetch(ruta, opciones)
  const json = await res.json()

  if (res.status === 401 && token) {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    window.location.reload()
  }

  if (!json.success) {
    throw new Error(json.message)
  }

  return json.data
}
