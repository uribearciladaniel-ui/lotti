import { useEffect, useState } from 'react'
import { api } from '../../api'
import { exito, error } from '../../avisos'
import Aviso from '../../components/aviso'
import Modal from '../../components/modal'

const formVacio = {
  nombre: '',
  telefono: '',
  correo: '',
}

function Clientes() {
  const [clientes, setClientes] = useState([])
  const [form, setForm] = useState(formVacio)
  const [editandoId, setEditandoId] = useState(null)
  const [aviso, setAviso] = useState(null)

  async function cargar() {
    try {
      setClientes(await api('/clientes'))
    } catch (e) {
      setAviso(error(e.message))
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
      setAviso(exito('Cliente actualizado'))
      cancelar()
      cargar()
    } catch (err) {
      setAviso(error(err.message))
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
      setAviso(exito('Cliente eliminado'))
      cargar()
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  return (
    <>
      <div className="titulo-seccion">
        <h2>Clientes</h2>
        <p>{clientes.length} {clientes.length === 1 ? 'cliente registrado' : 'clientes registrados'}.</p>
      </div>

      <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />

      <div className="tarjeta sin-relleno">
        {clientes.length === 0 ? (
          <p className="vacio">Aún no hay clientes registrados.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((c) => (
                <tr key={c._id}>
                  <td>
                    <span className="inicial">{c.nombre.charAt(0)}</span>
                    <strong>{c.nombre}</strong>
                  </td>
                  <td>{c.telefono}</td>
                  <td>{c.correo}</td>
                  <td className="acciones-fila">
                    <button className="secundario" onClick={() => editar(c)}>Editar</button>
                    <button className="peligro" onClick={() => eliminar(c._id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editandoId && (
        <Modal titulo="Editar cliente" alCerrar={cancelar}>
          <form className="campos" onSubmit={guardar}>
            <label>
              Nombre
              <input name="nombre" value={form.nombre} onChange={cambiar} />
            </label>
            <label>
              Teléfono
              <input name="telefono" value={form.telefono} onChange={cambiar} />
            </label>
            <label>
              Correo
              <input name="correo" type="email" value={form.correo} onChange={cambiar} />
            </label>
            <div className="acciones derecha">
              <button type="button" className="secundario" onClick={cancelar}>Cancelar</button>
              <button type="submit">Guardar cambios</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

export default Clientes
