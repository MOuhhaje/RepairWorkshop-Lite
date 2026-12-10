import { usePreferences } from '../preferences'
export default function DataState({ status, error, onRetry, empty, emptyMessage = 'Aucun résultat.', children }) {
  const { t } = usePreferences()
  if (status === 'idle' || status === 'loading') return <div className="state-panel" role="status">
    <span className="spinner-border spinner-border-sm text-success me-2" aria-hidden="true" />{t('Chargement…')}
  </div>
  if (status === 'failed') return <div className="state-panel" role="alert">
    <h2 className="h6 text-danger">{t('Chargement impossible')}</h2>
    <p className="text-secondary">{t(error)}</p>
    <button className="btn btn-outline-secondary btn-sm" onClick={onRetry}>{t('Réessayer')}</button>
  </div>
  if (empty) return <div className="state-panel">
    <h2 className="h6">{t('Aucun élément à afficher')}</h2>
    <p className="text-secondary small mb-0">{t(emptyMessage)}</p>
  </div>
  return children
}
