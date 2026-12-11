import { useEffect, useState } from 'react'
import { api } from '../api'
import { formatPrice } from '../format'
import { error } from '../notices'
import Notice from '../components/Notice'
import Modal from '../components/Modal'
import { Clock } from '../components/Icons'

function Catalog({ onBook }) {
  const [services, setServices] = useState([])
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    api('/services')
      .then(setServices)
      .catch((e) => setNotice(error(e.message)))
      .finally(() => setLoading(false))
  }, [])

  async function showDetail(id) {
    try {
      setDetail(await api(`/services/${id}`))
    } catch (e) {
      setNotice(error(e.message))
    }
  }

  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow">Massages made for you</span>
          <h1>A moment just for you</h1>
          <p>Choose the massage you need, book the day and time that suit you, and we'll take care of the rest.</p>
          <button className="book large" onClick={() => onBook()}>Book an appointment</button>
        </div>
      </section>

      <section>
        <div className="section-title">
          <h2>Our services</h2>
          <p>See each massage, how long it lasts, and its price.</p>
        </div>

        <Notice notice={notice} onClose={() => setNotice(null)} />

        {!loading && services.length === 0 && !notice && (
          <div className="empty card">No services have been published yet.</div>
        )}

        <div className="catalog">
          {services.map((s) => (
            <article key={s._id} className="service">
              <div className="service-body">
                <h3>{s.name}</h3>
                <p className="summary-text">{s.description}</p>
              </div>
              <div className="service-footer">
                <div className="service-meta">
                  <span className="chip"><Clock /> {s.duration} min</span>
                  <span className="price">{formatPrice(s.price)}</span>
                </div>
                <div className="actions">
                  <button className="secondary" onClick={() => showDetail(s._id)}>View details</button>
                  <button className="book" onClick={() => onBook(s._id)}>Book</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {detail && (
        <Modal title={detail.name} onClose={() => setDetail(null)}>
          <p className="description">{detail.description}</p>
          <div className="service-meta">
            <span className="chip"><Clock /> {detail.duration} minutes</span>
            <span className="price">{formatPrice(detail.price)}</span>
          </div>
          <div className="actions right">
            <button className="secondary" onClick={() => setDetail(null)}>Back</button>
            <button className="book" onClick={() => onBook(detail._id)}>Book an appointment</button>
          </div>
        </Modal>
      )}
    </>
  )
}

export default Catalog
