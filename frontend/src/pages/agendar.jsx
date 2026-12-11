import { useEffect, useState } from 'react'
import { api } from '../api'
import { error } from '../avisos'
import Aviso from '../components/aviso'
import Registro from '../components/registro'
import FormularioCita from '../components/formularioCita'

function Agendar({ cliente, alRegistrar, servicioInicial, alAgendar }) {
  const [servicios, setServicios] = useState([])
  const [horarios, setHorarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    Promise.all([api('/servicios'), api('/horarios?disponibles=true')])
      .then(([listaServicios, listaHorarios]) => {
        setServicios(listaServicios)
        setHorarios(listaHorarios)
      })
      .catch((e) => setAviso(error(e.message)))
      .finally(() => setCargando(false))
  }, [])

  async function agendar(datos) {
    try {
      await api('/citas', 'POST', { ...datos, cliente_id: cliente._id })
      alAgendar()
    } catch (e) {
      setAviso(error(e.message))
    }
  }

  if (!cliente) {
    return <Registro alRegistrar={alRegistrar} />
  }

  return (
    <section>
      <div className="titulo-seccion">
        <span className="etiqueta">Hola, {cliente.nombre}</span>
        <h2>Agenda tu cita</h2>
        <p>Elige el servicio, la fecha y la hora que mejor te queden.</p>
      </div>

      <Aviso aviso={aviso} alCerrar={() => setAviso(null)} />

      <div className="tarjeta">
        {cargando ? (
          <p className="vacio">Cargando disponibilidad...</p>
        ) : (
          <FormularioCita
            servicios={servicios}
            horarios={horarios}
            inicial={{ servicio_id: servicioInicial, fecha: '', hora: '' }}
            textoBoton="Confirmar cita"
            alGuardar={agendar}
          />
        )}
      </div>
    </section>
  )
}

export default Agendar
