export default function DataState({ status, error, onRetry, empty, children }) {
  if (status === 'idle' || status === 'loading') {
    return <p role="status"><span className="spinner-border spinner-border-sm me-2" />Chargement…</p>
  }
  if (status === 'failed') {
    return <div className="alert alert-danger" role="alert">
      <p>{error}</p>
      <button className="btn btn-outline-danger btn-sm" onClick={onRetry}>Réessayer</button>
    </div>
  }
  if (empty) return <p className="text-secondary">Aucun résultat.</p>
  return children
}
