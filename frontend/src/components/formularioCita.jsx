import { useState } from 'react'
import { formatoFecha, formatoPrecio, partesFecha } from '../formato'
import { Reloj } from './iconos'

const formVacio = {
  servicio_id: '',
  fecha: '',
  hora: '',
}

function FormularioCita({ servicios, horarios, inicial = formVacio, textoBoton, alGuardar, alCancelar }) {
  const [form, setForm] = useState(inicial)

  const fechas = [...new Set(horarios.map((h) => h.fecha))].sort()
  const horas = horarios.filter((h) => h.fecha === form.fecha).map((h) => h.hora).sort()
  const servicio = servicios.find((s) => s._id === form.servicio_id)
  const completo = form.servicio_id && form.fecha && form.hora

  function enviar(e) {
    e.preventDefault()
    if (completo) alGuardar(form)
  }

  return (
    <form className="formulario-cita" onSubmit={enviar}>
      <fieldset>
        <legend><span className="paso">1</span> Servicio</legend>
        {servicios.length === 0 && <p className="vacio">No hay servicios disponibles por ahora.</p>}
        <div className="opciones-servicio">
          {servicios.map((s) => (
            <button
              key={s._id}
              type="button"
              className={`opcion-servicio ${form.servicio_id === s._id ? 'elegido' : ''}`}
              onClick={() => setForm({ ...form, servicio_id: s._id })}
            >
              <strong>{s.nombre}</strong>
              <span><Reloj /> {s.duracion} min · {formatoPrecio(s.precio)}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend><span className="paso">2</span> Fecha</legend>
        {fechas.length === 0 ? (
          <p className="vacio">No hay fechas disponibles por ahora.</p>
        ) : (
          <div className="opciones-fecha">
            {fechas.map((f) => {
              const { dia, mes, semana } = partesFecha(f)
              return (
                <button
                  key={f}
                  type="button"
                  className={`opcion-fecha ${form.fecha === f ? 'elegido' : ''}`}
                  onClick={() => setForm({ ...form, fecha: f, hora: '' })}
                >
                  <small>{semana}</small>
                  <strong>{dia}</strong>
                  <small>{mes}</small>
                </button>
              )
            })}
          </div>
        )}
      </fieldset>

      <fieldset disabled={!form.fecha}>
        <legend><span className="paso">3</span> Hora</legend>
        {!form.fecha ? (
          <p className="vacio">Elige primero una fecha.</p>
        ) : (
          <div className="opciones-hora">
            {horas.map((h) => (
              <button
                key={h}
                type="button"
                className={`opcion-hora ${form.hora === h ? 'elegido' : ''}`}
                onClick={() => setForm({ ...form, hora: h })}
              >
                {h}
              </button>
            ))}
          </div>
        )}
      </fieldset>

      <div className="resumen">
        <div>
          <span className="etiqueta">Tu cita</span>
          <p>
            {servicio ? servicio.nombre : 'Sin servicio'}
            {form.fecha && ` · ${formatoFecha(form.fecha)}`}
            {form.hora && ` · ${form.hora}`}
          </p>
        </div>
        <div className="acciones">
          {alCancelar && <button type="button" className="secundario" onClick={alCancelar}>Cancelar</button>}
          <button type="submit" className="agendar" disabled={!completo}>{textoBoton}</button>
        </div>
      </div>
    </form>
  )
}

export default FormularioCita
