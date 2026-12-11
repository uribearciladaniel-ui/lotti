import { useState } from 'react'
import Services from './panel/Services'
import Clients from './panel/Clients'
import Slots from './panel/Slots'
import Appointments from './panel/Appointments'
import Login from './Login'
import { Calendar, Leaf, Clock, Person } from '../components/Icons'

const sections = {
  appointments: { title: 'Appointments', icon: <Calendar />, component: <Appointments /> },
  services: { title: 'Services', icon: <Leaf />, component: <Services /> },
  slots: { title: 'Time slots', icon: <Clock />, component: <Slots /> },
  clients: { title: 'Clients', icon: <Person />, component: <Clients /> },
}

function savedUser() {
  const user = localStorage.getItem('user')
  return localStorage.getItem('token') && user ? JSON.parse(user) : null
}

function Panel() {
  const [current, setCurrent] = useState('appointments')
  const [user, setUser] = useState(savedUser)

  function signOut() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setCurrent('appointments')
  }

  if (!user) {
    return <Login onLogin={setUser} />
  }

  return (
    <div className="panel">
      <aside className="panel-menu">
        <span className="eyebrow">Admin</span>
        {Object.entries(sections).map(([key, section]) => (
          <button
            key={key}
            className={current === key ? 'active' : ''}
            onClick={() => setCurrent(key)}
          >
            {section.icon}
            {section.title}
          </button>
        ))}
        <div className="session">
          <span>{user.name}</span>
          <button type="button" className="link" onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <section className="panel-content">{sections[current].component}</section>
    </div>
  )
}

export default Panel
