export async function api(ruta, metodo = 'GET', body) {
  // Sesión de la administradora o, si no hay, la del cliente registrado
  const tokenAdmin = localStorage.getItem('token')
  const token = tokenAdmin || localStorage.getItem('tokenCliente')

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
    if (tokenAdmin) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
    } else {
      localStorage.removeItem('tokenCliente')
      localStorage.removeItem('cliente')
    }
    window.location.reload()
  }

  if (!json.success) {
    throw new Error(json.message)
  }

  return json.data
}
