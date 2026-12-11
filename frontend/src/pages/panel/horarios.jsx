import { useEffect, useState } from 'react'
import { api } from '../../api'
import { formatoFecha, partesFecha } from '../../formato'
import { exito, error } from '../../avisos'
import Aviso from '../../components/aviso'

const formVacio = {
  fecha: '',
  hora: '',
}

function Horarios() {
  const [horarios, setHorarios] = useState([])
  const [form, setForm] = useState(formVacio)
  const [editandoId, setEditandoId] = useState(null)
  const [aviso, setAviso] = useState(null)

  async function cargar() {
    try {
      setHorarios(await api('/horarios'))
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
        await api(`/horarios/${editandoId}`, 'PUT', form)
        setAviso(exito('Horario actualizado'))
      } else {
        await api('/horarios', 'POST', form)
        setAviso(exito('Horario creado'))
      }
      cancelar()
      cargar()
    } catch (err) {
      setAviso(error(err.message))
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
      setAviso(exito('Horario eliminado'))
      cargar()
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  const dias = Object.entries(
    horarios.reduce((grupos, h) => {
      ;(grupos[h.fecha] ??= []).push(h)
      return grupos
    }, {}),
  )

  return (
    <>
      <div className="titulo-seccion">
        <h2>Horarios</h2>
        <p>Los días y horas en que atiendes. Los clientes solo ven los que están libres.</p>
      </div>

      <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />

      <form className="tarjeta campos en-linea" onSubmit={guardar}>
        <label>
          Fecha
          <input name="fecha" type="date" value={form.fecha} onChange={cambiar} />
        </label>
        <label>
          Hora
          <input name="hora" type="time" value={form.hora} onChange={cambiar} />
        </label>
        <div className="acciones">
          {editandoId && <button type="button" className="secundario" onClick={cancelar}>Cancelar</button>}
          <button type="submit">{editandoId ? 'Guardar cambios' : 'Agregar horario'}</button>
        </div>
      </form>

      {dias.length === 0 && <div className="tarjeta vacio">Todavía no has definido horarios.</div>}

      <div className="dias">
        {dias.map(([fecha, lista]) => {
          const { dia, mes } = partesFecha(fecha)
          return (
            <div key={fecha} className="tarjeta dia">
              <div className="dia-encabezado">
                <span className="hoja-calendario pequena">
                  <strong>{dia}</strong>
                  <small>{mes}</small>
                </span>
                <h3>{formatoFecha(fecha)}</h3>
              </div>
              <div className="franjas">
                {lista.map((h) => (
                  <div key={h._id} className={`franja ${h.disponible ? 'libre' : 'ocupada'} ${editandoId === h._id ? 'seleccionada' : ''}`}>
                    <strong>{h.hora}</strong>
                    <span className="estado">{h.disponible ? 'Libre' : 'Ocupado'}</span>
                    <div className="franja-acciones">
                      <button className="mini" onClick={() => editar(h)}>Editar</button>
                      <button className="mini peligro" onClick={() => eliminar(h._id)}>Quitar</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

export default Horarios
