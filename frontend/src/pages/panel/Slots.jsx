import { useEffect, useState } from 'react'
import { api } from '../../api'
import { formatDate, dateParts } from '../../format'
import { success, error } from '../../notices'
import Notice from '../../components/Notice'

const emptyForm = {
  date: '',
  time: '',
}

function Slots() {
  const [slots, setSlots] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState(null)

  async function load() {
    try {
      setSlots(await api('/slots'))
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  useEffect(() => {
    load()
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function save(e) {
    e.preventDefault()
    try {
      if (editingId) {
        await api(`/slots/${editingId}`, 'PUT', form)
        setNotice(success('Time slot updated'))
      } else {
        await api('/slots', 'POST', form)
        setNotice(success('Time slot added'))
      }
      cancel()
      load()
    } catch (err) {
      setNotice(error(err.message))
    }
  }

  function edit(slot) {
    setForm({ date: slot.date, time: slot.time })
    setEditingId(slot._id)
  }

  function cancel() {
    setForm(emptyForm)
    setEditingId(null)
  }

  async function remove(id) {
    if (!confirm('Delete this time slot?')) return
    try {
      await api(`/slots/${id}`, 'DELETE')
      setNotice(success('Time slot deleted'))
      load()
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  const days = Object.entries(
    slots.reduce((groups, s) => {
      ;(groups[s.date] ??= []).push(s)
      return groups
    }, {}),
  )

  return (
    <>
      <div className="section-title">
        <h2>Time slots</h2>
        <p>The days and times you're open. Clients only see the free ones.</p>
      </div>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      <form className="card fields inline" onSubmit={save}>
        <label>
          Date
          <input name="date" type="date" value={form.date} onChange={handleChange} />
        </label>
        <label>
          Time
          <input name="time" type="time" value={form.time} onChange={handleChange} />
        </label>
        <div className="actions">
          {editingId && <button type="button" className="secondary" onClick={cancel}>Cancel</button>}
          <button type="submit">{editingId ? 'Save changes' : 'Add time slot'}</button>
        </div>
      </form>

      {days.length === 0 && <div className="card empty">You haven't added any time slots yet.</div>}

      <div className="days">
        {days.map(([date, list]) => {
          const { day, month } = dateParts(date)
          return (
            <div key={date} className="card day">
              <div className="day-header">
                <span className="calendar-page small">
                  <strong>{day}</strong>
                  <small>{month}</small>
                </span>
                <h3>{formatDate(date)}</h3>
              </div>
              <div className="slots">
                {list.map((s) => (
                  <div key={s._id} className={`slot ${s.available ? 'free' : 'booked'} ${editingId === s._id ? 'selected' : ''}`}>
                    <strong>{s.time}</strong>
                    <span className="status">{s.available ? 'Free' : 'Booked'}</span>
                    <div className="slot-actions">
                      <button className="mini" onClick={() => edit(s)}>Edit</button>
                      <button className="mini danger" onClick={() => remove(s._id)}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

export default Slots
