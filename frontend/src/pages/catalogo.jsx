import { useEffect, useState } from 'react'
import { api } from '../api'
import { formatoPrecio } from '../formato'
import { error } from '../avisos'
import Aviso from '../components/aviso'
import Modal from '../components/modal'
import { Reloj } from '../components/iconos'

function Catalogo({ alAgendar }) {
  const [servicios, setServicios] = useState([])
  const [detalle, setDetalle] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    api('/servicios')
      .then(setServicios)
      .catch((e) => setAviso(error(e.message)))
      .finally(() => setCargando(false))
  }, [])

  async function verDetalle(id) {
    try {
      setDetalle(await api(`/servicios/${id}`))
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  return (
    <>
      <section className="portada">
        <div>
          <span className="etiqueta">Masajes a tu medida</span>
          <h1>Un momento para ti</h1>
          <p>Elige el masaje que necesitas, reserva el día y la hora que prefieras y nosotros nos encargamos del resto.</p>
          <button className="agendar grande" onClick={() => alAgendar()}>Agendar cita</button>
        </div>
      </section>

      <section>
        <div className="titulo-seccion">
          <h2>Nuestros servicios</h2>
          <p>Conoce cada masaje, su duración y su precio.</p>
        </div>

        <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />

        {!cargando && servicios.length === 0 && !aviso && (
          <div className="vacio tarjeta">Aún no hay servicios publicados.</div>
        )}

        <div className="catalogo">
          {servicios.map((s) => (
            <article key={s._id} className="servicio">
              <div className="servicio-cuerpo">
                <h3>{s.nombre}</h3>
                <p className="resumen-texto">{s.descripcion}</p>
              </div>
              <div className="servicio-pie">
                <div className="servicio-datos">
                  <span className="chip"><Reloj /> {s.duracion} min</span>
                  <span className="precio">{formatoPrecio(s.precio)}</span>
                </div>
                <div className="acciones">
                  <button className="secundario" onClick={() => verDetalle(s._id)}>Ver detalle</button>
                  <button className="agendar" onClick={() => alAgendar(s._id)}>Agendar cita</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {detalle && (
        <Modal titulo={detalle.nombre} alCerrar={() => setDetalle(null)}>
          <p className="descripcion">{detalle.descripcion}</p>
          <div className="servicio-datos">
            <span className="chip"><Reloj /> {detalle.duracion} minutos</span>
            <span className="precio">{formatoPrecio(detalle.precio)}</span>
          </div>
          <div className="acciones derecha">
            <button className="secundario" onClick={() => setDetalle(null)}>Volver</button>
            <button className="agendar" onClick={() => alAgendar(detalle._id)}>Agendar cita</button>
          </div>
        </Modal>
      )}
    </>
  )
}

export default Catalogo
