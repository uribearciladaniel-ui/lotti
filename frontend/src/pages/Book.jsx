import { useEffect, useState } from 'react'
import { api } from '../api'
import { error } from '../notices'
import Notice from '../components/Notice'
import Signup from '../components/Signup'
import AppointmentForm from '../components/AppointmentForm'

function Book({ client, onSignup, initialService, onBooked }) {
  const [services, setServices] = useState([])
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    Promise.all([api('/services'), api('/slots?available=true')])
      .then(([serviceList, slotList]) => {
        setServices(serviceList)
        setSlots(slotList)
      })
      .catch((e) => setNotice(error(e.message)))
      .finally(() => setLoading(false))
  }, [])

  async function book(data) {
    try {
      await api('/appointments', 'POST', { ...data, client_id: client._id })
      onBooked()
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  if (!client) {
    return <Signup onSignup={onSignup} />
  }

  return (
    <section>
      <div className="section-title">
        <span className="eyebrow">Hi, {client.name}</span>
        <h2>Book your appointment</h2>
        <p>Choose the service, date, and time that work best for you.</p>
      </div>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div className="card">
        {loading ? (
          <p className="empty">Loading availability...</p>
        ) : (
          <AppointmentForm
            services={services}
            slots={slots}
            initial={{ service_id: initialService, date: '', time: '' }}
            submitLabel="Confirm appointment"
            onSave={book}
          />
        )}
      </div>
    </section>
  )
}

export default Book
