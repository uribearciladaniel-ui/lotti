import { useEffect, useState } from 'react'
import { api } from '../api'
import { formatoFecha, formatoPrecio, partesFecha, fechaHoy } from '../formato'
import { exito, error } from '../avisos'
import Aviso from '../components/aviso'
import Modal from '../components/modal'
import Registro from '../components/registro'
import FormularioCita from '../components/formularioCita'
import { Reloj, Persona } from '../components/iconos'

function MisCitas({ cliente, alCambiarCliente }) {
  const [citas, setCitas] = useState([])
  const [servicios, setServicios] = useState([])
  const [horarios, setHorarios] = useState([])
  const [datos, setDatos] = useState(cliente)
  const [reprogramando, setReprogramando] = useState(null)
  const [aviso, setAviso] = useState(null)

  async function cargar() {
    try {
      const [listaCitas, listaServicios, listaHorarios] = await Promise.all([
        api(`/citas?cliente_id=${cliente._id}`),
        api('/servicios'),
        api('/horarios?disponibles=true'),
      ])
      setCitas(listaCitas)
      setServicios(listaServicios)
      setHorarios(listaHorarios)
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  useEffect(() => {
    if (cliente) {
      cargar()
    }
  }, [cliente])

  if (!cliente) {
    return <Registro alRegistrar={(nuevo) => { alCambiarCliente(nuevo); setDatos(nuevo) }} />
  }

  function cambiar(e) {
    setDatos({ ...datos, [e.target.name]: e.target.value })
  }

  async function guardarDatos(e) {
    e.preventDefault()
    try {
      const actualizado = await api(`/clientes/${cliente._id}`, 'PUT', {
        nombre: datos.nombre,
        telefono: datos.telefono,
        correo: datos.correo,
      })
      alCambiarCliente(actualizado)
      setAviso(exito('Tus datos se actualizaron'))
    } catch (err) {
      setAviso(error(err.message))
    }
  }

  async function reprogramar(form) {
    try {
      await api(`/citas/${reprogramando._id}`, 'PUT', form)
      setReprogramando(null)
      setAviso(exito('Tu cita fue reprogramada'))
      cargar()
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  async function cancelar(id) {
    if (!confirm('¿Seguro que quieres cancelar esta cita?')) return
    try {
      await api(`/citas/${id}`, 'DELETE')
      setAviso(exito('Tu cita fue cancelada'))
      cargar()
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  const hoy = fechaHoy()

  return (
    <section>
      <div className="titulo-seccion">
        <span className="etiqueta">Hola, {cliente.nombre}</span>
        <h2>Mis citas</h2>
      </div>

      <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />

      <div className="dos-columnas">
        <div className="lista-citas">
          {citas.length === 0 && <div className="tarjeta vacio">No tienes citas agendadas.</div>}

          {citas.map((c) => {
            const { dia, mes, semana } = partesFecha(c.fecha)
            const pasada = c.fecha < hoy
            return (
              <article key={c._id} className={`cita ${pasada ? 'pasada' : ''}`}>
                <div className="hoja-calendario">
                  <small>{semana}</small>
                  <strong>{dia}</strong>
                  <small>{mes}</small>
                </div>
                <div className="cita-info">
                  <h3>{c.servicio_id?.nombre ?? 'Servicio eliminado'}</h3>
                  <p>
                    <Reloj /> {c.hora} · {formatoFecha(c.fecha)}
                  </p>
                  {c.servicio_id && (
                    <p className="secundario-texto">
                      {c.servicio_id.duracion} min · {formatoPrecio(c.servicio_id.precio)}
                    </p>
                  )}
                </div>
                <div className="acciones">
                  <button className="secundario" onClick={() => setReprogramando(c)}>Reprogramar</button>
                  <button className="peligro" onClick={() => cancelar(c._id)}>Cancelar</button>
                </div>
              </article>
            )
          })}
        </div>

        <aside className="tarjeta">
          <h3 className="con-icono"><Persona /> Mis datos</h3>
          <form className="campos" onSubmit={guardarDatos}>
            <label>
              Nombre
              <input name="nombre" value={datos.nombre} onChange={cambiar} />
            </label>
            <label>
              Teléfono
              <input name="telefono" value={datos.telefono} onChange={cambiar} />
            </label>
            <label>
              Correo
              <input name="correo" type="email" value={datos.correo} onChange={cambiar} />
            </label>
            <button type="submit" className="ancho">Guardar cambios</button>
            <button type="button" className="enlace" onClick={() => alCambiarCliente(null)}>No soy {cliente.nombre}</button>
          </form>
        </aside>
      </div>

      {reprogramando && (
        <Modal titulo="Reprogramar cita" alCerrar={() => setReprogramando(null)}>
          <FormularioCita
            servicios={servicios}
            horarios={[...horarios, { fecha: reprogramando.fecha, hora: reprogramando.hora }]}
            inicial={{
              servicio_id: reprogramando.servicio_id?._id ?? '',
              fecha: reprogramando.fecha,
              hora: reprogramando.hora,
            }}
            textoBoton="Guardar cambios"
            alGuardar={reprogramar}
            alCancelar={() => setReprogramando(null)}
          />
        </Modal>
      )}
    </section>
  )
}

export default MisCitas
