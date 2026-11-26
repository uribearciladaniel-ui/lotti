import { useState } from 'react'
import Servicios from './panel/servicios'
import Clientes from './panel/clientes'
import Horarios from './panel/horarios'
import Citas from './panel/citas'

const secciones = {
  citas: { titulo: 'Citas', componente: <Citas /> },
  servicios: { titulo: 'Servicios', componente: <Servicios /> },
  horarios: { titulo: 'Horarios', componente: <Horarios /> },
  clientes: { titulo: 'Clientes', componente: <Clientes /> },
}

function Panel() {
  const [actual, setActual] = useState('citas')

  return (
    <section className="tarjeta">
      <h2>Panel de administración</h2>
      <nav className="secciones">
        {Object.entries(secciones).map(([clave, seccion]) => (
          <button
            key={clave}
            className={actual === clave ? 'activo' : ''}
            onClick={() => setActual(clave)}
          >
            {seccion.titulo}
          </button>
        ))}
      </nav>
      {secciones[actual].componente}
    </section>
  )
}

export default Panel
