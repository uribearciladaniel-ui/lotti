import { useState } from 'react'
import Catalog from './pages/Catalog'
import Book from './pages/Book'
import MyAppointments from './pages/MyAppointments'
import Panel from './pages/Panel'
import { Leaf } from './components/Icons'

const pages = {
  catalog: 'Services',
  myAppointments: 'My appointments',
  panel: 'Admin',
}

function savedClient() {
  const client = localStorage.getItem('client')
  return client && localStorage.getItem('clientToken') ? JSON.parse(client) : null
}

function App() {
  const [current, setCurrent] = useState('catalog')
  const [client, setClient] = useState(savedClient)
  const [chosenService, setChosenService] = useState('')

  function saveClient(data) {
    if (data) {
      localStorage.setItem('client', JSON.stringify(data))
    } else {
      localStorage.removeItem('client')
      localStorage.removeItem('clientToken')
    }
    setClient(data)
  }

  function bookService(id = '') {
    setChosenService(id)
    setCurrent('book')
  }

  return (
    <>
      <header className="header">
        <div className="container bar">
          <button className="brand" onClick={() => setCurrent('catalog')}>
            <Leaf />
            Lotti
          </button>
          <nav className="menu">
            {Object.entries(pages).map(([key, title]) => (
              <button
                key={key}
                className={current === key ? 'active' : ''}
                onClick={() => setCurrent(key)}
              >
                {title}
              </button>
            ))}
            <button className="book" onClick={() => bookService()}>Book an appointment</button>
          </nav>
        </div>
      </header>

      <main className="container content">
        {current === 'catalog' && <Catalog onBook={bookService} />}
        {current === 'book' && (
          <Book
            key={chosenService}
            client={client}
            onSignup={saveClient}
            initialService={chosenService}
            onBooked={() => setCurrent('myAppointments')}
          />
        )}
        {current === 'myAppointments' && <MyAppointments client={client} onClientChange={saveClient} />}
        {current === 'panel' && <Panel />}
      </main>
    </>
  )
}

export default App
