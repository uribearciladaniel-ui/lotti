import { useEffect, useState } from 'react'
import { api } from '../../api'
import { fechaHoy, semanaDe, formatoFecha } from '../../formato'
import FormularioCita from '../../components/formularioCita'

function Citas() {
  const [citas, setCitas] = useState([])
  const [servicios, setServicios] = useState([])
  const [horarios, setHorarios] = useState([])
  const [fecha, setFecha] = useState(fechaHoy)
  const [rango, setRango] = useState('dia')
  const [reprogramando, setReprogramando] = useState(null)
  const [mensaje, setMensaje] = useState('')

  async function cargar() {
    const { desde, hasta } = rango === 'dia' ? { desde: fecha, hasta: fecha } : semanaDe(fecha)
    try {
      const [listaCitas, listaServicios, listaHorarios] = await Promise.all([
        api(`/citas?desde=${desde}&hasta=${hasta}`),
        api('/servicios'),
        api('/horarios?disponibles=true'),
      ])
      setCitas(listaCitas)
      setServicios(listaServicios)
      setHorarios(listaHorarios)
    } catch (error) {
      setMensaje(error.message)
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
      setMensaje('Cita reprogramada')
      cargar()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  async function cancelar(id) {
    if (!confirm('¿Cancelar esta cita?')) return
    try {
      await api(`/citas/${id}`, 'DELETE')
      setMensaje('Cita cancelada')
      cargar()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  return (
    <div>
      <form onSubmit={(e) => e.preventDefault()}>
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
        <select value={rango} onChange={(e) => setRango(e.target.value)}>
          <option value="dia">Del día</option>
          <option value="semana">De la semana</option>
        </select>
      </form>

      {reprogramando && (
        <FormularioCita
          key={reprogramando._id}
          servicios={servicios}
          horarios={[...horarios, { fecha: reprogramando.fecha, hora: reprogramando.hora }]}
          inicial={{
            servicio_id: reprogramando.servicio_id?._id ?? '',
            fecha: reprogramando.fecha,
            hora: reprogramando.hora,
          }}
          textoBoton="Reprogramar"
          alGuardar={reprogramar}
          alCancelar={() => setReprogramando(null)}
        />
      )}

      {mensaje && <p className="mensaje">{mensaje}</p>}

      {citas.length === 0 ? (
        <p className="descripcion">No hay citas en este periodo.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Cliente</th>
              <th>Teléfono</th>
              <th>Servicio</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {citas.map((c) => (
              <tr key={c._id}>
                <td>{formatoFecha(c.fecha)}</td>
                <td>{c.hora}</td>
                <td>{c.cliente_id?.nombre ?? 'Sin cliente'}</td>
                <td>{c.cliente_id?.telefono ?? ''}</td>
                <td>{c.servicio_id?.nombre ?? 'Sin servicio'}</td>
                <td>
                  <button onClick={() => setReprogramando(c)}>Reprogramar</button>
                  <button className="eliminar" onClick={() => cancelar(c._id)}>Cancelar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default Citas
