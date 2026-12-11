import { useState } from 'react'
import { api } from '../api'
import { error } from '../avisos'
import Aviso from '../components/aviso'

const formVacio = {
  email: '',
  password: '',
}

function Login({ alIniciarSesion }) {
  const [form, setForm] = useState(formVacio)
  const [aviso, setAviso] = useState(null)

  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function enviar(e) {
    e.preventDefault()
    try {
      const data = await api('/auth/login', 'POST', form)
      localStorage.setItem('token', data.token)
      localStorage.setItem('usuario', JSON.stringify(data.usuario))
      alIniciarSesion(data.usuario)
    } catch (err) {
      setAviso(error(err.message))
    }
  }

  return (
    <section className="tarjeta registro">
      <span className="etiqueta">Panel de administración</span>
      <h2>Iniciar sesión</h2>
      <p className="descripcion">Esta sección es solo para la administradora del negocio.</p>

      <form className="campos" onSubmit={enviar}>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={cambiar} autoComplete="username" />
        </label>
        <label>
          Contraseña
          <input name="password" type="password" value={form.password} onChange={cambiar} autoComplete="current-password" />
        </label>
        <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />
        <button type="submit" className="ancho">Entrar</button>
      </form>
    </section>
  )
}

export default Login
