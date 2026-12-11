import { useEffect, useState } from 'react'
import { api } from '../../api'
import { formatoPrecio } from '../../formato'
import { exito, error } from '../../avisos'
import Aviso from '../../components/aviso'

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
  const [aviso, setAviso] = useState(null)

  async function cargar() {
    try {
      setServicios(await api('/servicios'))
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
      if (editandoId) {
        await api(`/servicios/${editandoId}`, 'PUT', form)
        setAviso(exito('Servicio actualizado'))
      } else {
        await api('/servicios', 'POST', form)
        setAviso(exito('Servicio creado'))
      }
      cancelar()
      cargar()
    } catch (err) {
      setAviso(error(err.message))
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
      setAviso(exito('Servicio eliminado'))
      cargar()
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  return (
    <>
      <div className="titulo-seccion">
        <h2>Servicios</h2>
        <p>Los masajes que aparecen en el catálogo.</p>
      </div>

      <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />

      <form className="tarjeta campos rejilla" onSubmit={guardar}>
        <h3 className="completo">{editandoId ? 'Editar servicio' : 'Nuevo servicio'}</h3>
        <label className="completo">
          Nombre
          <input name="nombre" placeholder="Masaje relajante" value={form.nombre} onChange={cambiar} />
        </label>
        <label>
          Duración (minutos)
          <input name="duracion" type="number" min="1" placeholder="60" value={form.duracion} onChange={cambiar} />
        </label>
        <label>
          Precio
          <input name="precio" type="number" min="0" placeholder="80000" value={form.precio} onChange={cambiar} />
        </label>
        <label className="completo">
          Descripción
          <textarea name="descripcion" placeholder="Qué incluye y para quién es" value={form.descripcion} onChange={cambiar} />
        </label>
        <div className="acciones completo derecha">
          {editandoId && <button type="button" className="secundario" onClick={cancelar}>Cancelar</button>}
          <button type="submit">{editandoId ? 'Guardar cambios' : 'Crear servicio'}</button>
        </div>
      </form>

      <div className="tarjeta sin-relleno">
        {servicios.length === 0 ? (
          <p className="vacio">Todavía no hay servicios.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Servicio</th>
                <th>Duración</th>
                <th>Precio</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {servicios.map((s) => (
                <tr key={s._id} className={editandoId === s._id ? 'seleccionada' : ''}>
                  <td>
                    <strong>{s.nombre}</strong>
                    <span className="secundario-texto recorte">{s.descripcion}</span>
                  </td>
                  <td>{s.duracion} min</td>
                  <td>{formatoPrecio(s.precio)}</td>
                  <td className="acciones-fila">
                    <button className="secundario" onClick={() => editar(s)}>Editar</button>
                    <button className="peligro" onClick={() => eliminar(s._id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

export default Servicios
