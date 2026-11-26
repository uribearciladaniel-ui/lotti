import { useEffect, useState } from 'react'
import { api } from '../../api'

const formVacio = {
  nombre: '',
  telefono: '',
  correo: '',
}

function Clientes() {
  const [clientes, setClientes] = useState([])
  const [form, setForm] = useState(formVacio)
  const [editandoId, setEditandoId] = useState(null)
  const [mensaje, setMensaje] = useState('')

  async function cargar() {
    try {
      setClientes(await api('/clientes'))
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
      await api(`/clientes/${editandoId}`, 'PUT', form)
      setMensaje('Cliente actualizado')
      cancelar()
      cargar()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  function editar(cliente) {
    setForm({
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      correo: cliente.correo,
    })
    setEditandoId(cliente._id)
  }

  function cancelar() {
    setForm(formVacio)
    setEditandoId(null)
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este cliente?')) return
    try {
      await api(`/clientes/${id}`, 'DELETE')
      setMensaje('Cliente eliminado')
      cargar()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  return (
    <div>
      {editandoId && (
        <form onSubmit={guardar}>
          <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} />
          <input name="telefono" placeholder="Teléfono" value={form.telefono} onChange={cambiar} />
          <input name="correo" type="email" placeholder="Correo" value={form.correo} onChange={cambiar} />
          <button type="submit">Actualizar</button>
          <button type="button" onClick={cancelar}>Cancelar</button>
        </form>
      )}

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Teléfono</th>
            <th>Correo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((c) => (
            <tr key={c._id}>
              <td>{c.nombre}</td>
              <td>{c.telefono}</td>
              <td>{c.correo}</td>
              <td>
                <button onClick={() => editar(c)}>Editar</button>
                <button className="eliminar" onClick={() => eliminar(c._id)}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Clientes
