import { useState } from 'react'
import { api } from '../api'

const formVacio = {
  nombre: '',
  telefono: '',
  correo: '',
}

function Registro({ alRegistrar }) {
  const [form, setForm] = useState(formVacio)
  const [mensaje, setMensaje] = useState('')

  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function registrar(e) {
    e.preventDefault()
    try {
      alRegistrar(await api('/clientes', 'POST', form))
    } catch (error) {
      setMensaje(error.message)
    }
  }

  return (
    <section className="tarjeta angosta">
      <h2>Regístrate</h2>
      <p className="descripcion">Para agendar y ver tus citas necesitamos tus datos de contacto.</p>
      <form className="vertical" onSubmit={registrar}>
        <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} />
        <input name="telefono" placeholder="Teléfono" value={form.telefono} onChange={cambiar} />
        <input name="correo" type="email" placeholder="Correo" value={form.correo} onChange={cambiar} />
        <button type="submit">Registrarme</button>
      </form>
      {mensaje && <p className="mensaje">{mensaje}</p>}
    </section>
  )
}

export default Registro
