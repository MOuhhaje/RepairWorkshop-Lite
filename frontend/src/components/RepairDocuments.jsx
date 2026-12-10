import { usePreferences } from '../preferences'
import { availableDocuments, documentTitles } from '../documents'

export default function RepairDocuments({ repair, role, onSelect }) {
  const { t } = usePreferences()
  const documents = availableDocuments(repair, role)
  if (!documents.length) return null

  return <div className="card p-3 p-md-4 mb-3">
    <h2 className="h5 mb-3">{t('Documents')}</h2>
    <p className="small text-secondary">{t('Imprimez ou enregistrez un document au format PDF.')}</p>
    <div className="d-grid gap-2">
      {documents.map(type => <button key={type} type="button" className="btn btn-outline-secondary text-start"
        onClick={() => onSelect(type)}>{t(documentTitles[type])}</button>)}
    </div>
  </div>
}
