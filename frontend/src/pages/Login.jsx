import { useState } from 'react'
import { api } from '../api'
import { error } from '../notices'
import Notice from '../components/Notice'

const emptyForm = {
  email: '',
  password: '',
}

function Login({ onLogin }) {
  const [form, setForm] = useState(emptyForm)
  const [notice, setNotice] = useState(null)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const data = await api('/auth/login', 'POST', form)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      onLogin(data.user)
    } catch (err) {
      setNotice(error(err.message))
    }
  }

  return (
    <section className="card signup">
      <span className="eyebrow">Admin panel</span>
      <h2>Sign in</h2>
      <p className="description">This section is only for the business owner.</p>

      <form className="fields" onSubmit={handleSubmit}>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} autoComplete="username" />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={handleChange} autoComplete="current-password" />
        </label>
        <Notice notice={notice} onClose={() => setNotice(null)} />
        <button type="submit" className="full-width">Sign in</button>
      </form>
    </section>
  )
}

export default Login
