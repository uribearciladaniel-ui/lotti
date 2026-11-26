import { useEffect, useState } from 'react'
import { api } from '../../api'
import { formatoPrecio } from '../../formato'

const formVacio = {
  nombre: '',
  descripcion: '',
  duracion: '',
  precio: '',
}

function Servicios() {
  const [servicios, setServicios] = useState([])
  const [form, setForm] = useState(formVacio)
  const [editandoId, setEditandoId] = useState(null)
  const [mensaje, setMensaje] = useState('')

  async function cargar() {
    try {
      setServicios(await api('/servicios'))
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
        await api(`/servicios/${editandoId}`, 'PUT', form)
        setMensaje('Servicio actualizado')
      } else {
        await api('/servicios', 'POST', form)
        setMensaje('Servicio creado')
      }
      cancelar()
      cargar()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  function editar(servicio) {
    setForm({
      nombre: servicio.nombre,
      descripcion: servicio.descripcion,
      duracion: servicio.duracion,
      precio: servicio.precio,
    })
    setEditandoId(servicio._id)
  }

  function cancelar() {
    setForm(formVacio)
    setEditandoId(null)
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este servicio?')) return
    try {
      await api(`/servicios/${id}`, 'DELETE')
      setMensaje('Servicio eliminado')
      cargar()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  return (
    <div>
      <form onSubmit={guardar}>
        <input name="nombre" placeholder="Nombre del masaje" value={form.nombre} onChange={cambiar} />
        <input name="duracion" type="number" min="1" placeholder="Duración (min)" value={form.duracion} onChange={cambiar} />
        <input name="precio" type="number" min="0" placeholder="Precio" value={form.precio} onChange={cambiar} />
        <textarea name="descripcion" placeholder="Descripción" value={form.descripcion} onChange={cambiar} />
        <button type="submit">{editandoId ? 'Actualizar' : 'Crear'}</button>
        {editandoId && <button type="button" onClick={cancelar}>Cancelar</button>}
      </form>

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Duración</th>
            <th>Precio</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {servicios.map((s) => (
            <tr key={s._id}>
              <td>{s.nombre}</td>
              <td>{s.descripcion}</td>
              <td>{s.duracion} min</td>
              <td>{formatoPrecio(s.precio)}</td>
              <td>
                <button onClick={() => editar(s)}>Editar</button>
                <button className="eliminar" onClick={() => eliminar(s._id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Servicios
