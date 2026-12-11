function Notice({ notice, onClose }) {
  if (!notice) return null

  return (
    <div className={`notice ${notice.type}`} role="status">
      <span>{notice.text}</span>
      <button type="button" className="close" onClick={onClose} aria-label="Close notice">×</button>
    </div>
  )
}

export default Notice
