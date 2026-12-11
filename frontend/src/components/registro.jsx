import { useState } from 'react'
import { api } from '../api'
import { error } from '../avisos'
import Aviso from './aviso'

const formVacio = {
  nombre: '',
  telefono: '',
  correo: '',
}

function Registro({ alRegistrar }) {
  const [form, setForm] = useState(formVacio)
  const [aviso, setAviso] = useState(null)

  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function registrar(e) {
    e.preventDefault()
    try {
      const { cliente, token } = await api('/clientes', 'POST', form)
      localStorage.setItem('tokenCliente', token)
      alRegistrar(cliente)
    } catch (err) {
      setAviso(error(err.message))
    }
  }

  return (
    <section className="tarjeta registro">
      <span className="etiqueta">Antes de continuar</span>
      <h2>Regístrate</h2>
      <p className="descripcion">Necesitamos tus datos de contacto para agendar tus citas y avisarte de cualquier cambio. Si ya te registraste antes, escribe el mismo correo y teléfono.</p>

      <form className="campos" onSubmit={registrar}>
        <label>
          Nombre
          <input name="nombre" placeholder="Tu nombre completo" value={form.nombre} onChange={cambiar} />
        </label>
        <label>
          Teléfono
          <input name="telefono" placeholder="300 123 4567" value={form.telefono} onChange={cambiar} />
        </label>
        <label>
          Correo
          <input name="correo" type="email" placeholder="tucorreo@ejemplo.com" value={form.correo} onChange={cambiar} />
        </label>
        <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />
        <button type="submit" className="ancho">Registrarme</button>
      </form>
    </section>
  )
}

export default Registro
