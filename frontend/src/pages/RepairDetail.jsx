import { usePreferences } from '../preferences'
import { useEffect, useState } from 'react'
import RepairDocuments from '../components/RepairDocuments'
import PrintDocument from '../components/PrintDocument'
import { availableDocuments } from '../documents'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useLocation, useParams } from 'react-router-dom'
import DataState from '../components/DataState'
import DataTable from '../components/DataTable'
import Feedback from '../components/Feedback'
import PageHeader from '../components/PageHeader'
import RepairStatus from '../components/RepairStatus'
import RepairActions from '../components/RepairActions'
import PaymentPanel from '../components/PaymentPanel'
import useAsyncAction from '../hooks/useAsyncAction'
import { selectAuth } from '../store/authSlice'
import { fetchRepair, changeRepair, selectRepairs } from '../store/repairsSlice'

const quoteColumns = [
  { label: 'Pièce', render: item => <>{item.part?.name}<div className="small text-secondary">{item.part?.reference}</div></> },
  { label: 'Quantité', value: item => item.quantity },
  { label: 'Prix unitaire', value: item => item.unit_price + ' MAD' },
]

function QuotePanel({ quote }) {
  const { t } = usePreferences()
  return <div className="card p-3 p-md-4 mb-3">
    <h2 className="h5 mb-3">{t("Devis")}</h2>
    {quote ? <>
      <p><strong>{t('Statut')} :</strong> {t(quote.status)}</p>
      {quote.items.length > 0 && <DataTable columns={quoteColumns} items={quote.items} />}
      <div className="d-flex justify-content-between mt-3"><span>{t("Main-d’œuvre")}</span><strong>{quote.labor_cost} MAD</strong></div>
      <hr />
      <div className="d-flex justify-content-between"><span>{t("Total du devis")}</span><strong className="text-success">{quote.total} MAD</strong></div>
    </> : <p className="text-secondary mb-0">{t("Aucun devis soumis.")}</p>}
  </div>
}

function Details({ repair, role }) {
  const [documentType, setDocumentType] = useState(null)
  const { t } = usePreferences()
  const dispatch = useDispatch()
  const { busy, error, message, run } = useAsyncAction()
  const perform = (action, values) => run(
    () => dispatch(changeRepair({ id: repair.id, action, values })).unwrap(),
    'Action enregistrée.'
  )
  const fields = [
    ['Client', repair.device?.client?.name],
    ['Technicien', repair.technician?.name || t("Non affecté")],
    ['Panne signalée', repair.description],
    ['Diagnostic', repair.diagnosis || t("En attente")],
    ['Résultat du test', repair.test_result ? (repair.test_result === 'reussi' ? t("Réussi") : t("Échec")) : t("En attente")],
  ]

  if (availableDocuments(repair, role).includes(documentType)) {
    return <PrintDocument repair={repair} type={documentType} onBack={() => setDocumentType(null)} />
  }

  return <>
    <PageHeader title={t('Dossier n°') + ' ' + repair.id} description={[repair.device?.brand, repair.device?.model].filter(Boolean).join(' ')}>
      <RepairStatus status={repair.status} />
    </PageHeader>
    <Feedback error={error} message={message} />
    <div className="row g-3">
      <div className="col-xl-8">
        <div className="card p-3 p-md-4 mb-3">
          <h2 className="h5 mb-3">{t("Informations du dossier")}</h2>
          <dl className="row repair-summary mb-0">
            {fields.map(([label, value]) => <div className="col-12 col-md-6 mb-3" key={label}>
              <dt className="small text-secondary">{t(label)}</dt>
              <dd className="mb-0">{value || '—'}</dd>
            </div>)}
          </dl>
        </div>
        <QuotePanel quote={repair.quote} />
      </div>
      <div className="col-xl-4">
        <RepairDocuments repair={repair} role={role} onSelect={setDocumentType} />
        {role !== 'technicien' && <PaymentPanel repair={repair} />}
        <div className="card p-3 p-md-4">
          <h2 className="h5 mb-3">{t("Actions disponibles")}</h2>
          <RepairActions key={repair.status} repair={repair} role={role} busy={busy} perform={perform} />
        </div>
      </div>
    </div>
  </>
}

export default function RepairDetail() {
  const { t } = usePreferences()
  const { id } = useParams()
  const { search } = useLocation()
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const { selected, detailStatus, detailError } = useSelector(selectRepairs)
  useEffect(() => { dispatch(fetchRepair(id)) }, [dispatch, id])
  const current = String(selected?.id) === id ? selected : null
  const status = detailStatus === 'succeeded' && !current ? 'loading' : detailStatus
  const back = (user.role === 'client' ? '/my-repairs' : '/repairs') + search
  return <section>
    <Link to={back} className="btn btn-sm btn-outline-secondary mb-3 print-hide">{t("← Retour aux dossiers")}</Link>
    <DataState status={status} error={detailError} empty={!current} onRetry={() => dispatch(fetchRepair(id))}>
      {current && <Details key={id} repair={current} role={user.role} />}
    </DataState>
  </section>
}
