import { useEffect, useState } from 'react'
import { api } from '../../api'
import { formatPrice } from '../../format'
import { success, error } from '../../notices'
import Notice from '../../components/Notice'

const emptyForm = {
  name: '',
  description: '',
  duration: '',
  price: '',
}

function Services() {
  const [services, setServices] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState(null)

  async function load() {
    try {
      setServices(await api('/services'))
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
        await api(`/services/${editingId}`, 'PUT', form)
        setNotice(success('Service updated'))
      } else {
        await api('/services', 'POST', form)
        setNotice(success('Service created'))
      }
      cancel()
      load()
    } catch (err) {
      setNotice(error(err.message))
    }
  }

  function edit(service) {
    setForm({
      name: service.name,
      description: service.description,
      duration: service.duration,
      price: service.price,
    })
    setEditingId(service._id)
  }

  function cancel() {
    setForm(emptyForm)
    setEditingId(null)
  }

  async function remove(id) {
    if (!confirm('Delete this service?')) return
    try {
      await api(`/services/${id}`, 'DELETE')
      setNotice(success('Service deleted'))
      load()
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  return (
    <>
      <div className="section-title">
        <h2>Services</h2>
        <p>The massages shown in the catalog.</p>
      </div>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      <form className="card fields grid" onSubmit={save}>
        <h3 className="full">{editingId ? 'Edit service' : 'New service'}</h3>
        <label className="full">
          Name
          <input name="name" placeholder="Relaxing massage" value={form.name} onChange={handleChange} />
        </label>
        <label>
          Duration (minutes)
          <input name="duration" type="number" min="1" placeholder="60" value={form.duration} onChange={handleChange} />
        </label>
        <label>
          Price
          <input name="price" type="number" min="0" placeholder="80000" value={form.price} onChange={handleChange} />
        </label>
        <label className="full">
          Description
          <textarea name="description" placeholder="What it includes and who it is for" value={form.description} onChange={handleChange} />
        </label>
        <div className="actions full right">
          {editingId && <button type="button" className="secondary" onClick={cancel}>Cancel</button>}
          <button type="submit">{editingId ? 'Save changes' : 'Create service'}</button>
        </div>
      </form>

      <div className="card no-padding">
        {services.length === 0 ? (
          <p className="empty">There are no services yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Duration</th>
                <th>Price</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s._id} className={editingId === s._id ? 'selected' : ''}>
                  <td>
                    <strong>{s.name}</strong>
                    <span className="muted truncate">{s.description}</span>
                  </td>
                  <td>{s.duration} min</td>
                  <td>{formatPrice(s.price)}</td>
                  <td className="row-actions">
                    <button className="secondary" onClick={() => edit(s)}>Edit</button>
                    <button className="danger" onClick={() => remove(s._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}

export default Services
