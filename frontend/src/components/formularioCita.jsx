import { useState } from 'react'
import { formatoFecha, formatoPrecio } from '../formato'

const formVacio = {
  servicio_id: '',
  fecha: '',
  hora: '',
}

function FormularioCita({ servicios, horarios, inicial = formVacio, textoBoton, alGuardar, alCancelar }) {
  const [form, setForm] = useState(inicial)

  const fechas = [...new Set(horarios.map((h) => h.fecha))].sort()
  const horas = horarios.filter((h) => h.fecha === form.fecha).map((h) => h.hora).sort()

  function cambiar(e) {
    const { name, value } = e.target
    setForm(name === 'fecha' ? { ...form, fecha: value, hora: '' } : { ...form, [name]: value })
  }

  function enviar(e) {
    e.preventDefault()
    alGuardar(form)
  }

  return (
    <form onSubmit={enviar}>
      <select name="servicio_id" value={form.servicio_id} onChange={cambiar}>
        <option value="">-- Servicio --</option>
        {servicios.map((s) => (
          <option key={s._id} value={s._id}>
            {s.nombre} ({s.duracion} min, {formatoPrecio(s.precio)})
          </option>
        ))}
      </select>

      <select name="fecha" value={form.fecha} onChange={cambiar}>
        <option value="">-- Fecha --</option>
        {fechas.map((f) => (
          <option key={f} value={f}>{formatoFecha(f)}</option>
        ))}
      </select>

      <select name="hora" value={form.hora} onChange={cambiar} disabled={!form.fecha}>
        <option value="">-- Hora --</option>
        {horas.map((h) => (
          <option key={h} value={h}>{h}</option>
        ))}
      </select>

      <button type="submit" className="agendar">{textoBoton}</button>
      {alCancelar && <button type="button" onClick={alCancelar}>Cancelar</button>}
    </form>
  )
}

export default FormularioCita
