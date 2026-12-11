function Aviso({ aviso, alCerrar }) {
  if (!aviso) return null

  return (
    <div className={`aviso ${aviso.tipo}`} role="status">
      <span>{aviso.texto}</span>
      <button type="button" className="cerrar" onClick={alCerrar} aria-label="Cerrar aviso">×</button>
    </div>
  )
}

export default Aviso
