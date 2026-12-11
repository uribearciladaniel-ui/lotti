import { useEffect, useState } from 'react'
import { api } from '../../api'
import { success, error } from '../../notices'
import Notice from '../../components/Notice'
import Modal from '../../components/Modal'

const emptyForm = {
  name: '',
  phone: '',
  email: '',
}

function Clients() {
  const [clients, setClients] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState(null)

  async function load() {
    try {
      setClients(await api('/clients'))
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
      await api(`/clients/${editingId}`, 'PUT', form)
      setNotice(success('Client updated'))
      cancel()
      load()
    } catch (err) {
      setNotice(error(err.message))
    }
  }

  function edit(client) {
    setForm({
      name: client.name,
      phone: client.phone,
      email: client.email,
    })
    setEditingId(client._id)
  }

  function cancel() {
    setForm(emptyForm)
    setEditingId(null)
  }

  async function remove(id) {
    if (!confirm('Delete this client?')) return
    try {
      await api(`/clients/${id}`, 'DELETE')
      setNotice(success('Client deleted'))
      load()
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  return (
    <>
      <div className="section-title">
        <h2>Clients</h2>
        <p>{clients.length} {clients.length === 1 ? 'registered client' : 'registered clients'}.</p>
      </div>

      <Notice notice={notice} onClose={() => setNotice(null)} />

      <div className="card no-padding">
        {clients.length === 0 ? (
          <p className="empty">No clients have signed up yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c._id}>
                  <td>
                    <span className="initial">{c.name.charAt(0)}</span>
                    <strong>{c.name}</strong>
                  </td>
                  <td>{c.phone}</td>
                  <td>{c.email}</td>
                  <td className="row-actions">
                    <button className="secondary" onClick={() => edit(c)}>Edit</button>
                    <button className="danger" onClick={() => remove(c._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editingId && (
        <Modal title="Edit client" onClose={cancel}>
          <form className="fields" onSubmit={save}>
            <label>
              Name
              <input name="name" value={form.name} onChange={handleChange} />
            </label>
            <label>
              Phone
              <input name="phone" value={form.phone} onChange={handleChange} />
            </label>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={handleChange} />
            </label>
            <div className="actions right">
              <button type="button" className="secondary" onClick={cancel}>Cancel</button>
              <button type="submit">Save changes</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

export default Clients
