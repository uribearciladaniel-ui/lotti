import { useState } from 'react'
import { formatDate, formatPrice, dateParts } from '../format'
import { Clock } from './Icons'

const emptyForm = {
  service_id: '',
  date: '',
  time: '',
}

function AppointmentForm({ services, slots, initial = emptyForm, submitLabel, onSave, onCancel }) {
  const [form, setForm] = useState(initial)

  const dates = [...new Set(slots.map((s) => s.date))].sort()
  const times = slots.filter((s) => s.date === form.date).map((s) => s.time).sort()
  const service = services.find((s) => s._id === form.service_id)
  const complete = form.service_id && form.date && form.time

  function handleSubmit(e) {
    e.preventDefault()
    if (complete) onSave(form)
  }

  return (
    <form className="appointment-form" onSubmit={handleSubmit}>
      <fieldset>
        <legend><span className="step">1</span> Service</legend>
        {services.length === 0 && <p className="empty">No services are available right now.</p>}
        <div className="service-options">
          {services.map((s) => (
            <button
              key={s._id}
              type="button"
              className={`service-option ${form.service_id === s._id ? 'chosen' : ''}`}
              onClick={() => setForm({ ...form, service_id: s._id })}
            >
              <strong>{s.name}</strong>
              <span><Clock /> {s.duration} min · {formatPrice(s.price)}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend><span className="step">2</span> Date</legend>
        {dates.length === 0 ? (
          <p className="empty">No dates are available right now.</p>
        ) : (
          <div className="date-options">
            {dates.map((d) => {
              const { day, month, weekday } = dateParts(d)
              return (
                <button
                  key={d}
                  type="button"
                  className={`date-option ${form.date === d ? 'chosen' : ''}`}
                  onClick={() => setForm({ ...form, date: d, time: '' })}
                >
                  <small>{weekday}</small>
                  <strong>{day}</strong>
                  <small>{month}</small>
                </button>
              )
            })}
          </div>
        )}
      </fieldset>

      <fieldset disabled={!form.date}>
        <legend><span className="step">3</span> Time</legend>
        {!form.date ? (
          <p className="empty">Choose a date first.</p>
        ) : (
          <div className="time-options">
            {times.map((t) => (
              <button
                key={t}
                type="button"
                className={`time-option ${form.time === t ? 'chosen' : ''}`}
                onClick={() => setForm({ ...form, time: t })}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </fieldset>

      <div className="summary">
        <div>
          <span className="eyebrow">Your appointment</span>
          <p>
            {service ? service.name : 'No service selected'}
            {form.date && ` · ${formatDate(form.date)}`}
            {form.time && ` · ${form.time}`}
          </p>
        </div>
        <div className="actions">
          {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
          <button type="submit" className="book" disabled={!complete}>{submitLabel}</button>
        </div>
      </div>
    </form>
  )
}

export default AppointmentForm
