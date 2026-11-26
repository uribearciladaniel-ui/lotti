import { useEffect, useState } from 'react'
import { api } from '../../api'
import { formatoFecha } from '../../formato'

const formVacio = {
  fecha: '',
  hora: '',
}

function Horarios() {
  const [horarios, setHorarios] = useState([])
  const [form, setForm] = useState(formVacio)
  const [editandoId, setEditandoId] = useState(null)
  const [mensaje, setMensaje] = useState('')

  async function cargar() {
    try {
      setHorarios(await api('/horarios'))
    } catch (error) {
      setMensaje(error.message)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function guardar(e) {
    e.preventDefault()
    try {
      if (editandoId) {
        await api(`/horarios/${editandoId}`, 'PUT', form)
        setMensaje('Horario actualizado')
      } else {
        await api('/horarios', 'POST', form)
        setMensaje('Horario creado')
      }
      cancelar()
      cargar()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  function editar(horario) {
    setForm({ fecha: horario.fecha, hora: horario.hora })
    setEditandoId(horario._id)
  }

  function cancelar() {
    setForm(formVacio)
    setEditandoId(null)
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este horario?')) return
    try {
      await api(`/horarios/${id}`, 'DELETE')
      setMensaje('Horario eliminado')
      cargar()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  return (
    <div>
      <form onSubmit={guardar}>
        <input name="fecha" type="date" value={form.fecha} onChange={cambiar} />
        <input name="hora" type="time" value={form.hora} onChange={cambiar} />
        <button type="submit">{editandoId ? 'Actualizar' : 'Crear'}</button>
        {editandoId && <button type="button" onClick={cancelar}>Cancelar</button>}
      </form>

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <table>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Hora</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {horarios.map((h) => (
            <tr key={h._id}>
              <td>{formatoFecha(h.fecha)}</td>
              <td>{h.hora}</td>
              <td>{h.disponible ? 'Libre' : 'Ocupado'}</td>
              <td>
                <button onClick={() => editar(h)}>Editar</button>
                <button className="eliminar" onClick={() => eliminar(h._id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Horarios
