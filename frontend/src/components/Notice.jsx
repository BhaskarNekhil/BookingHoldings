export function Notice({ children }) {
  return children ? <div className="notice" role="status" aria-live="polite">{children}</div> : null;
}
