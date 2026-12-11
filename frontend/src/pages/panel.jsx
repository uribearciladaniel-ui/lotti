import { useState } from 'react'
import Servicios from './panel/servicios'
import Clientes from './panel/clientes'
import Horarios from './panel/horarios'
import Citas from './panel/citas'
import Login from './login'
import { Calendario, Hoja, Reloj, Persona } from '../components/iconos'

const secciones = {
  citas: { titulo: 'Citas', icono: <Calendario />, componente: <Citas /> },
  servicios: { titulo: 'Servicios', icono: <Hoja />, componente: <Servicios /> },
  horarios: { titulo: 'Horarios', icono: <Reloj />, componente: <Horarios /> },
  clientes: { titulo: 'Clientes', icono: <Persona />, componente: <Clientes /> },
}

function usuarioGuardado() {
  const usuario = localStorage.getItem('usuario')
  return localStorage.getItem('token') && usuario ? JSON.parse(usuario) : null
}

function Panel() {
  const [actual, setActual] = useState('citas')
  const [usuario, setUsuario] = useState(usuarioGuardado)

  function cerrarSesion() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
    setActual('citas')
  }

  if (!usuario) {
    return <Login alIniciarSesion={setUsuario} />
  }

  return (
    <div className="panel">
      <aside className="panel-menu">
        <span className="etiqueta">Administración</span>
        {Object.entries(secciones).map(([clave, seccion]) => (
          <button
            key={clave}
            className={actual === clave ? 'activo' : ''}
            onClick={() => setActual(clave)}
          >
            {seccion.icono}
            {seccion.titulo}
          </button>
        ))}
        <div className="sesion">
          <span>{usuario.nombre}</span>
          <button type="button" className="enlace" onClick={cerrarSesion}>Cerrar sesión</button>
        </div>
      </aside>
      <section className="panel-contenido">{secciones[actual].componente}</section>
    </div>
  )
}

export default Panel
