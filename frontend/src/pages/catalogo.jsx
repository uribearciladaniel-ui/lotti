import { useEffect, useState } from 'react'
import { api } from '../api'
import { formatoPrecio } from '../formato'

function Catalogo({ alAgendar }) {
  const [servicios, setServicios] = useState([])
  const [detalle, setDetalle] = useState(null)
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    api('/servicios')
      .then(setServicios)
      .catch((error) => setMensaje(error.message))
  }, [])

  async function verDetalle(id) {
    try {
      setDetalle(await api(`/servicios/${id}`))
    } catch (error) {
      setMensaje(error.message)
    }
  }

  if (detalle) {
    return (
      <section className="tarjeta detalle">
        <h2>{detalle.nombre}</h2>
        <p className="descripcion">{detalle.descripcion}</p>
        <p className="datos">
          {detalle.duracion} minutos · {formatoPrecio(detalle.precio)}
        </p>
        <div className="acciones">
          <button className="agendar" onClick={() => alAgendar(detalle._id)}>Agendar cita</button>
          <button type="button" onClick={() => setDetalle(null)}>Volver al catálogo</button>
        </div>
      </section>
    )
  }

  return (
    <section>
      <h2>Catálogo de servicios</h2>
      {mensaje && <p className="mensaje">{mensaje}</p>}
      {servicios.length === 0 && !mensaje && <p className="mensaje">Aún no hay servicios disponibles.</p>}

      <div className="catalogo">
        {servicios.map((s) => (
          <article key={s._id} className="tarjeta">
            <h3>{s.nombre}</h3>
            <p className="datos">
              {s.duracion} minutos · {formatoPrecio(s.precio)}
            </p>
            <div className="acciones">
              <button onClick={() => verDetalle(s._id)}>Ver detalle</button>
              <button className="agendar" onClick={() => alAgendar(s._id)}>Agendar cita</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Catalogo
