import { useEffect, useState } from 'react'
import { api } from '../../api'
import { fechaHoy, semanaDe, moverFecha, formatoFecha, partesFecha, formatoPrecio } from '../../formato'
import { exito, error } from '../../avisos'
import Aviso from '../../components/aviso'
import Modal from '../../components/modal'
import FormularioCita from '../../components/formularioCita'
import { Reloj } from '../../components/iconos'

function Citas() {
  const [citas, setCitas] = useState([])
  const [servicios, setServicios] = useState([])
  const [horarios, setHorarios] = useState([])
  const [fecha, setFecha] = useState(fechaHoy)
  const [rango, setRango] = useState('dia')
  const [reprogramando, setReprogramando] = useState(null)
  const [aviso, setAviso] = useState(null)

  const { desde, hasta } = rango === 'dia' ? { desde: fecha, hasta: fecha } : semanaDe(fecha)

  async function cargar() {
    try {
      const [listaCitas, listaServicios, listaHorarios] = await Promise.all([
        api(`/citas?desde=${desde}&hasta=${hasta}`),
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
    if (fecha) {
      cargar()
    }
  }, [fecha, rango])

  async function reprogramar(form) {
    try {
      await api(`/citas/${reprogramando._id}`, 'PUT', form)
      setReprogramando(null)
      setAviso(exito('Cita reprogramada'))
      cargar()
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  async function cancelar(id) {
    if (!confirm('¿Cancelar esta cita?')) return
    try {
      await api(`/citas/${id}`, 'DELETE')
      setAviso(exito('Cita cancelada, el horario quedó libre'))
      cargar()
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  const titulo = rango === 'dia'
    ? formatoFecha(desde)
    : `${formatoFecha(desde)} al ${formatoFecha(hasta)}`

  return (
    <>
      <div className="titulo-seccion">
        <h2>Citas</h2>
        <p className="capital">{titulo}</p>
      </div>

      <div className="barra-herramientas">
        <div className="segmentos">
          <button className={rango === 'dia' ? 'activo' : ''} onClick={() => setRango('dia')}>Día</button>
          <button className={rango === 'semana' ? 'activo' : ''} onClick={() => setRango('semana')}>Semana</button>
        </div>
        <div className="navegar-fecha">
          <button className="secundario" onClick={() => setFecha(moverFecha(fecha, rango === 'dia' ? -1 : -7))} aria-label="Anterior">‹</button>
          <input type="date" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} />
          <button className="secundario" onClick={() => setFecha(moverFecha(fecha, rango === 'dia' ? 1 : 7))} aria-label="Siguiente">›</button>
          <button className="secundario" onClick={() => setFecha(fechaHoy())}>Hoy</button>
        </div>
      </div>

      <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />

      {citas.length === 0 ? (
        <div className="tarjeta vacio">No hay citas en este periodo.</div>
      ) : (
        <div className="lista-citas">
          {citas.map((c) => {
            const { dia, mes, semana } = partesFecha(c.fecha)
            return (
              <article key={c._id} className="cita">
                <div className="hoja-calendario">
                  <small>{semana}</small>
                  <strong>{dia}</strong>
                  <small>{mes}</small>
                </div>
                <div className="cita-info">
                  <h3><Reloj /> {c.hora} · {c.servicio_id?.nombre ?? 'Servicio eliminado'}</h3>
                  <p>{c.cliente_id?.nombre ?? 'Cliente eliminado'} · {c.cliente_id?.telefono}</p>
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
      )}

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
    </>
  )
}

export default Citas
