import { useEffect, useState } from 'react'
import { api } from '../../api'
import { today, weekOf, shiftDate, formatDate, dateParts, formatPrice } from '../../format'
import { success, error } from '../../notices'
import Notice from '../../components/Notice'
import Modal from '../../components/Modal'
import AppointmentForm from '../../components/AppointmentForm'
import { Clock } from '../../components/Icons'

function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [services, setServices] = useState([])
  const [slots, setSlots] = useState([])
  const [date, setDate] = useState(today)
  const [range, setRange] = useState('day')
  const [rescheduling, setRescheduling] = useState(null)
  const [notice, setNotice] = useState(null)

  const { from, to } = range === 'day' ? { from: date, to: date } : weekOf(date)

  async function load() {
    try {
      const [appointmentList, serviceList, slotList] = await Promise.all([
        api(`/appointments?from=${from}&to=${to}`),
        api('/services'),
        api('/slots?available=true'),
      ])
      setAppointments(appointmentList)
      setServices(serviceList)
      setSlots(slotList)
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  useEffect(() => {
    if (date) {
      load()
    }
  }, [date, range])

  async function reschedule(form) {
    try {
      await api(`/appointments/${rescheduling._id}`, 'PUT', form)
      setRescheduling(null)
      setNotice(success('Appointment rescheduled'))
      load()
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  async function cancel(id) {
    if (!confirm('Cancel this appointment?')) return
    try {
      await api(`/appointments/${id}`, 'DELETE')
      setNotice(success('Appointment cancelled. The time slot is free again'))
      load()
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  const title = range === 'day'
    ? formatDate(from)
    : `${formatDate(from)} to ${formatDate(to)}`

  return (
    <>
      <div className="section-title">
        <h2>Appointments</h2>
        <p className="capitalize">{title}</p>
      </div>

      <div className="toolbar">
        <div className="segments">
          <button className={range === 'day' ? 'active' : ''} onClick={() => setRange('day')}>Day</button>
          <button className={range === 'week' ? 'active' : ''} onClick={() => setRange('week')}>Week</button>
        </div>
        <div className="date-nav">
          <button className="secondary" onClick={() => setDate(shiftDate(date, range === 'day' ? -1 : -7))} aria-label="Previous">‹</button>
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
          <button className="secondary" onClick={() => setDate(shiftDate(date, range === 'day' ? 1 : 7))} aria-label="Next">›</button>
          <button className="secondary" onClick={() => setDate(today())}>Today</button>
        </div>
      </div>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      {appointments.length === 0 ? (
        <div className="card empty">There are no appointments in this period.</div>
      ) : (
        <div className="appointment-list">
          {appointments.map((a) => {
            const { day, month, weekday } = dateParts(a.date)
            return (
              <article key={a._id} className="appointment">
                <div className="calendar-page">
                  <small>{weekday}</small>
                  <strong>{day}</strong>
                  <small>{month}</small>
                </div>
                <div className="appointment-info">
                  <h3><Clock /> {a.time} · {a.service_id?.name ?? 'Deleted service'}</h3>
                  <p>{a.client_id?.name ?? 'Deleted client'} · {a.client_id?.phone}</p>
                  {a.service_id && (
                    <p className="muted">
                      {a.service_id.duration} min · {formatPrice(a.service_id.price)}
                    </p>
                  )}
                </div>
                <div className="actions">
                  <button className="secondary" onClick={() => setRescheduling(a)}>Reschedule</button>
                  <button className="danger" onClick={() => cancel(a._id)}>Cancel</button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {rescheduling && (
        <Modal title="Reschedule appointment" onClose={() => setRescheduling(null)}>
          <AppointmentForm
            services={services}
            slots={[...slots, { date: rescheduling.date, time: rescheduling.time }]}
            initial={{
              service_id: rescheduling.service_id?._id ?? '',
              date: rescheduling.date,
              time: rescheduling.time,
            }}
            submitLabel="Save changes"
            onSave={reschedule}
            onCancel={() => setRescheduling(null)}
          />
        </Modal>
      )}
    </>
  )
}

export default Appointments
