import { useEffect, useState } from 'react'
import { api } from '../api'
import { formatoFecha, formatoPrecio } from '../formato'
import Registro from '../components/registro'
import FormularioCita from '../components/formularioCita'

function MisCitas({ cliente, alCambiarCliente }) {
  const [citas, setCitas] = useState([])
  const [servicios, setServicios] = useState([])
  const [horarios, setHorarios] = useState([])
  const [datos, setDatos] = useState(cliente)
  const [reprogramando, setReprogramando] = useState(null)
  const [mensaje, setMensaje] = useState('')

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
    } catch (error) {
      setMensaje(error.message)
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
      setMensaje('Datos actualizados')
    } catch (error) {
      setMensaje(error.message)
    }
  }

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
    <section>
      <div className="tarjeta">
        <h2>Mis datos</h2>
        <form onSubmit={guardarDatos}>
          <input name="nombre" placeholder="Nombre" value={datos.nombre} onChange={cambiar} />
          <input name="telefono" placeholder="Teléfono" value={datos.telefono} onChange={cambiar} />
          <input name="correo" type="email" placeholder="Correo" value={datos.correo} onChange={cambiar} />
          <button type="submit">Guardar</button>
          <button type="button" onClick={() => alCambiarCliente(null)}>Salir</button>
        </form>
      </div>

      {mensaje && <p className="mensaje">{mensaje}</p>}

      <div className="tarjeta">
        <h2>Mis citas</h2>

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

        {citas.length === 0 ? (
          <p className="descripcion">No tienes citas agendadas.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Servicio</th>
                <th>Precio</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {citas.map((c) => (
                <tr key={c._id}>
                  <td>{formatoFecha(c.fecha)}</td>
                  <td>{c.hora}</td>
                  <td>{c.servicio_id?.nombre ?? 'Sin servicio'}</td>
                  <td>{c.servicio_id ? formatoPrecio(c.servicio_id.precio) : ''}</td>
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
    </section>
  )
}

export default MisCitas
