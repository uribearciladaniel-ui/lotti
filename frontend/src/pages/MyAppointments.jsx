import { useEffect, useState } from 'react'
import { api } from '../api'
import { formatDate, formatPrice, dateParts, today } from '../format'
import { success, error } from '../notices'
import Notice from '../components/Notice'
import Modal from '../components/Modal'
import Signup from '../components/Signup'
import AppointmentForm from '../components/AppointmentForm'
import { Clock, Person } from '../components/Icons'

function MyAppointments({ client, onClientChange }) {
  const [appointments, setAppointments] = useState([])
  const [services, setServices] = useState([])
  const [slots, setSlots] = useState([])
  const [details, setDetails] = useState(client)
  const [rescheduling, setRescheduling] = useState(null)
  const [notice, setNotice] = useState(null)

  async function load() {
    try {
      const [appointmentList, serviceList, slotList] = await Promise.all([
        api(`/appointments?client_id=${client._id}`),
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
    if (client) {
      load()
    }
  }, [client])

  if (!client) {
    return <Signup onSignup={(newClient) => { onClientChange(newClient); setDetails(newClient) }} />
  }

  function handleChange(e) {
    setDetails({ ...details, [e.target.name]: e.target.value })
  }

  async function saveDetails(e) {
    e.preventDefault()
    try {
      const updated = await api(`/clients/${client._id}`, 'PUT', {
        name: details.name,
        phone: details.phone,
        email: details.email,
      })
      onClientChange(updated)
      setNotice(success('Your details were updated'))
    } catch (err) {
      setNotice(error(err.message))
    }
  }

  async function reschedule(form) {
    try {
      await api(`/appointments/${rescheduling._id}`, 'PUT', form)
      setRescheduling(null)
      setNotice(success('Your appointment was rescheduled'))
      load()
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  async function cancel(id) {
    if (!confirm('Are you sure you want to cancel this appointment?')) return
    try {
      await api(`/appointments/${id}`, 'DELETE')
      setNotice(success('Your appointment was cancelled'))
      load()
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  const todayDate = today()

  return (
    <section>
      <div className="section-title">
        <span className="eyebrow">Hi, {client.name}</span>
        <h2>My appointments</h2>
      </div>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div className="two-columns">
        <div className="appointment-list">
          {appointments.length === 0 && <div className="card empty">You don't have any appointments yet.</div>}

          {appointments.map((a) => {
            const { day, month, weekday } = dateParts(a.date)
            const past = a.date < todayDate
            return (
              <article key={a._id} className={`appointment ${past ? 'past' : ''}`}>
                <div className="calendar-page">
                  <small>{weekday}</small>
                  <strong>{day}</strong>
                  <small>{month}</small>
                </div>
                <div className="appointment-info">
                  <h3>{a.service_id?.name ?? 'Deleted service'}</h3>
                  <p>
                    <Clock /> {a.time} · {formatDate(a.date)}
                  </p>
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

        <aside className="card">
          <h3 className="with-icon"><Person /> My details</h3>
          <form className="fields" onSubmit={saveDetails}>
            <label>
              Name
              <input name="name" value={details.name} onChange={handleChange} />
            </label>
            <label>
              Phone
              <input name="phone" value={details.phone} onChange={handleChange} />
            </label>
            <label>
              Email
              <input name="email" type="email" value={details.email} onChange={handleChange} />
            </label>
            <button type="submit" className="full-width">Save changes</button>
            <button type="button" className="link" onClick={() => onClientChange(null)}>I'm not {client.name}</button>
          </form>
        </aside>
      </div>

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
    </section>
  )
}

export default MyAppointments
