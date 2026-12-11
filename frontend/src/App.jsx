import { useState } from 'react'
import Catalogo from './pages/catalogo'
import Agendar from './pages/agendar'
import MisCitas from './pages/misCitas'
import Panel from './pages/panel'
import { Hoja } from './components/iconos'

const paginas = {
  catalogo: 'Catálogo',
  misCitas: 'Mis citas',
  panel: 'Panel',
}

function clienteGuardado() {
  const cliente = localStorage.getItem('cliente')
  return cliente && localStorage.getItem('tokenCliente') ? JSON.parse(cliente) : null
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
      localStorage.removeItem('tokenCliente')
    }
    setCliente(datos)
  }

  function agendarServicio(id = '') {
    setServicioElegido(id)
    setActual('agendar')
  }

  return (
    <>
      <header className="encabezado">
        <div className="contenedor barra">
          <button className="marca" onClick={() => setActual('catalogo')}>
            <Hoja />
            Lotti
          </button>
          <nav className="menu">
            {Object.entries(paginas).map(([clave, titulo]) => (
              <button
                key={clave}
                className={actual === clave ? 'activo' : ''}
                onClick={() => setActual(clave)}
              >
                {titulo}
              </button>
            ))}
            <button className="agendar" onClick={() => agendarServicio()}>Agendar cita</button>
          </nav>
        </div>
      </header>

      <main className="contenedor contenido">
        {actual === 'catalogo' && <Catalogo alAgendar={agendarServicio} />}
        {actual === 'agendar' && (
          <Agendar
            key={servicioElegido}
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
