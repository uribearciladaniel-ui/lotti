export async function api(path, method = 'GET', body) {
  // The admin session if there is one, otherwise the registered client's session
  const adminToken = localStorage.getItem('token')
  const token = adminToken || localStorage.getItem('clientToken')

  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  }

  if (token) {
    options.headers.Authorization = `Bearer ${token}`
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  const res = await fetch(path, options)
  const json = await res.json()

  if (res.status === 401 && token) {
    if (adminToken) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    } else {
      localStorage.removeItem('clientToken')
      localStorage.removeItem('client')
    }
    window.location.reload()
  }

  if (!json.success) {
    throw new Error(json.message)
  }

  return json.data
}
