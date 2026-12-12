export function Modal({ title, onClose, children, wide = false }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
    if (event.target === event.currentTarget) onClose();
  }}>
    <section className={`modal-card ${wide ? "modal-wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
      <button className="modal-close ghost" type="button" onClick={onClose} aria-label="Close dialog">×</button>
      {children}
    </section>
  </div>;
}
