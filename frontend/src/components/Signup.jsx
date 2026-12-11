import { useState } from 'react'
import { api } from '../api'
import { error } from '../notices'
import Notice from './Notice'

const emptyForm = {
  name: '',
  phone: '',
  email: '',
}

function Signup({ onSignup }) {
  const [form, setForm] = useState(emptyForm)
  const [notice, setNotice] = useState(null)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const { client, token } = await api('/clients', 'POST', form)
      localStorage.setItem('clientToken', token)
      onSignup(client)
    } catch (err) {
      setNotice(error(err.message))
    }
  }

  return (
    <section className="card signup">
      <span className="eyebrow">Before you continue</span>
      <h2>Sign up</h2>
      <p className="description">We need your contact details to book your appointments and let you know about any changes. If you signed up before, enter the same email and phone number.</p>

      <form className="fields" onSubmit={handleSubmit}>
        <label>
          Name
          <input name="name" placeholder="Your full name" value={form.name} onChange={handleChange} />
        </label>
        <label>
          Phone
          <input name="phone" placeholder="555 123 4567" value={form.phone} onChange={handleChange} />
        </label>
        <label>
          Email
          <input name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} />
        </label>
        <Notice notice={notice} onClose={() => setNotice(null)} />
        <button type="submit" className="full-width">Sign up</button>
      </form>
    </section>
  )
}

export default Signup
