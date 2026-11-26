import { useState } from 'react'
import Catalogo from './pages/catalogo'
import Agendar from './pages/agendar'
import MisCitas from './pages/misCitas'
import Panel from './pages/panel'

const paginas = {
  catalogo: 'Catálogo',
  agendar: 'Agendar cita',
  misCitas: 'Mis citas',
  panel: 'Panel',
}

function clienteGuardado() {
  const cliente = localStorage.getItem('cliente')
  return cliente ? JSON.parse(cliente) : null
}

function App() {
  const [actual, setActual] = useState('catalogo')
  const [cliente, setCliente] = useState(clienteGuardado)
  const [servicioElegido, setServicioElegido] = useState('')

  function guardarCliente(datos) {
    if (datos) {
      localStorage.setItem('cliente', JSON.stringify(datos))
    } else {
      localStorage.removeItem('cliente')
    }
    setCliente(datos)
  }

  function agendarServicio(id) {
    setServicioElegido(id)
    setActual('agendar')
  }

  return (
    <>
      <header>
        <div className="contenedor barra">
          <h1>Lotti</h1>
          <nav>
            {Object.entries(paginas).map(([clave, titulo]) => (
              <button
                key={clave}
                className={actual === clave ? 'activo' : ''}
                onClick={() => setActual(clave)}
              >
                {titulo}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="contenedor">
        {actual === 'catalogo' && <Catalogo alAgendar={agendarServicio} />}
        {actual === 'agendar' && (
          <Agendar
            cliente={cliente}
            alRegistrar={guardarCliente}
            servicioInicial={servicioElegido}
            alAgendar={() => setActual('misCitas')}
          />
        )}
        {actual === 'misCitas' && <MisCitas cliente={cliente} alCambiarCliente={guardarCliente} />}
        {actual === 'panel' && <Panel />}
      </main>
    </>
  )
}

export default App
