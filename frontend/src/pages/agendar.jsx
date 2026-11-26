import { useEffect, useState } from 'react'
import { api } from '../api'
import Registro from '../components/registro'
import FormularioCita from '../components/formularioCita'

function Agendar({ cliente, alRegistrar, servicioInicial, alAgendar }) {
  const [servicios, setServicios] = useState([])
  const [horarios, setHorarios] = useState([])
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    Promise.all([api('/servicios'), api('/horarios?disponibles=true')])
      .then(([listaServicios, listaHorarios]) => {
        setServicios(listaServicios)
        setHorarios(listaHorarios)
      })
      .catch((error) => setMensaje(error.message))
  }, [])

  async function agendar(datos) {
    try {
      await api('/citas', 'POST', { ...datos, cliente_id: cliente._id })
      alAgendar()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  if (!cliente) {
    return <Registro alRegistrar={alRegistrar} />
  }

  return (
    <section className="tarjeta">
      <h2>Agendar cita</h2>
      <p className="descripcion">Hola {cliente.nombre}, elige el servicio, la fecha y la hora.</p>
      {horarios.length === 0 && !mensaje && <p className="mensaje">No hay horarios libres por ahora.</p>}
      <FormularioCita
        servicios={servicios}
        horarios={horarios}
        inicial={{ servicio_id: servicioInicial, fecha: '', hora: '' }}
        textoBoton="Agendar cita"
        alGuardar={agendar}
      />
      {mensaje && <p className="mensaje">{mensaje}</p>}
    </section>
  )
}

export default Agendar
