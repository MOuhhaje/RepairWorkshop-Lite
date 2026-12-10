import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import DataState from '../components/DataState'
import RepairActions from '../components/RepairActions'
import PaymentPanel from '../components/PaymentPanel'
import { selectAuth } from '../store/authSlice'
import { fetchRepair, changeRepair, selectRepairs } from '../store/repairsSlice'
import { repairStatuses } from '../store/repairSelectors'

function Details({ repair, role }) {
  const dispatch = useDispatch()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  async function perform(action, values) {
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await dispatch(changeRepair({ id: repair.id, action, values })).unwrap()
      setMessage('Action enregistrée.')
    } catch (err) { setError(typeof err === 'string' ? err : 'Action impossible.') }
    finally { setBusy(false) }
  }
  const quote = repair.quote
  return <>
    <h1 className="h3">Dossier n° {repair.id}</h1>
    <div className="card p-3 mb-3">
      <h2 className="h5">{repair.device?.brand} {repair.device?.model}</h2>
      <p><strong>Statut :</strong> {repairStatuses[repair.status] || repair.status}</p>
      <p><strong>Client :</strong> {repair.device?.client?.name}</p>
      <p><strong>Technicien :</strong> {repair.technician?.name || 'Non affecté'}</p>
      <p><strong>Panne :</strong> {repair.description}</p>
      <p className="mb-0"><strong>Diagnostic :</strong> {repair.diagnosis || 'En attente'}</p>
      {repair.test_result && <p className="mt-2 mb-0"><strong>Résultat du test :</strong> {repair.test_result === 'reussi' ? 'Réussi' : 'Échec'}</p>}
    </div>
    <div className="card p-3 mb-3">
      <h2 className="h5">Devis</h2>
      {quote ? <>
        <p><strong>Statut :</strong> {quote.status}</p>
        <p>Main-d’œuvre : {quote.labor_cost} MAD</p>
        <div className="table-responsive"><table className="table"><thead><tr><th>Pièce</th><th>Quantité</th><th>Prix unitaire (MAD)</th></tr></thead>
          <tbody>{quote.items.map(item => <tr key={item.id}><td>{item.part?.name} ({item.part?.reference})</td><td>{item.quantity}</td><td>{item.unit_price}</td></tr>)}</tbody>
        </table></div>
        <p className="mb-0"><strong>Total : {quote.total} MAD</strong></p>
      </> : <p className="text-secondary mb-0">Aucun devis soumis.</p>}
    </div>
    {role !== 'technicien' && <PaymentPanel repair={repair} />}
    <div className="card p-3">
      <h2 className="h5">Actions</h2>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {message && <div className="alert alert-success" role="status">{message}</div>}
      <RepairActions key={repair.status} repair={repair} role={role} busy={busy} perform={perform} />
    </div>
  </>
}

export default function RepairDetail() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const { selected, detailStatus, detailError } = useSelector(selectRepairs)
  useEffect(() => { dispatch(fetchRepair(id)) }, [dispatch, id])
  const current = String(selected?.id) === id ? selected : null
  const status = detailStatus === 'succeeded' && !current ? 'loading' : detailStatus
  return <section>
    <Link to={user.role === 'client' ? '/my-repairs' : '/repairs'} className="btn btn-outline-secondary mb-3">Retour aux dossiers</Link>
    <DataState status={status} error={detailError} empty={!current} onRetry={() => dispatch(fetchRepair(id))}>
      {current && <Details key={id} repair={current} role={user.role} />}
    </DataState>
  </section>
}
