import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import DataState from './DataState'
import useLoadData from '../hooks/useLoadData'
import { fetchRepairs, selectRepairs, createRepair } from '../store/repairsSlice'
import { fetchDevices, selectDevices } from '../store/devicesSlice'
import { repairStatuses, selectDeviceTypes, selectFilteredRepairs } from '../store/repairSelectors'

function CreateRepair() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const devices = useLoadData(selectDevices, fetchDevices)
  const [deviceId, setDeviceId] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const item = await dispatch(createRepair({ device_id: deviceId, description })).unwrap()
      navigate('/repairs/' + item.id)
    } catch (err) { setError(typeof err === 'string' ? err : 'Création impossible.') }
    finally { setBusy(false) }
  }

  return <div className="card p-3 mb-4">
    <h2 className="h5">Nouveau dossier</h2>
    <DataState status={devices.status} error={devices.error} empty={!devices.items.length} onRetry={() => devices.reload().catch(() => {})}>
      <form onSubmit={submit}>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <label htmlFor="device" className="form-label">Appareil</label>
        <select id="device" className="form-select mb-3" required value={deviceId} onChange={e => setDeviceId(e.target.value)} disabled={busy}>
          <option value="">Sélectionner</option>
          {devices.items.map(device => <option key={device.id} value={device.id}>{device.client?.name} — {device.brand} {device.model}</option>)}
        </select>
        <label htmlFor="description" className="form-label">Panne signalée</label>
        <textarea id="description" className="form-control mb-3" required maxLength={3000} value={description} onChange={e => setDescription(e.target.value)} disabled={busy} />
        <button className="btn btn-success" disabled={busy}>Créer le dossier</button>
      </form>
    </DataState>
  </div>
}

export default function RepairList({ title, basePath, canCreate, filters, setFilter }) {
  const data = useLoadData(selectRepairs, fetchRepairs)
  const visible = useSelector(state => selectFilteredRepairs(state, filters.q, filters.status, filters.type))
  const types = useSelector(selectDeviceTypes)
  const [creating, setCreating] = useState(false)
  return <section>
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h1 className="h3">{title}</h1>
      {canCreate && <button className="btn btn-success" onClick={() => setCreating(!creating)}>{creating ? 'Annuler' : '+ Nouveau dossier'}</button>}
    </div>
    {canCreate && creating && <CreateRepair />}
    <div className="row g-2 mb-4">
      <div className="col-md-6"><label className="form-label" htmlFor="q">Recherche</label><input id="q" className="form-control" value={filters.q} onChange={e => setFilter('q', e.target.value)} /></div>
      <div className="col-md-3"><label className="form-label" htmlFor="status">Statut</label>
        <select id="status" className="form-select" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          <option value="">Tous</option>
          {Object.entries(repairStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div className="col-md-3"><label className="form-label" htmlFor="type">Type d’appareil</label>
        <select id="type" className="form-select" value={filters.type} onChange={e => setFilter('type', e.target.value)}>
          <option value="">Tous</option>
          {filters.type && !types.includes(filters.type) && <option value={filters.type}>{filters.type}</option>}
          {types.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
      </div>
    </div>
    <DataState status={data.status} error={data.error} empty={!visible.length} onRetry={() => data.reload().catch(() => {})}>
      <div className="table-responsive bg-white border rounded">
        <table className="table align-middle mb-0">
          <thead><tr><th scope="col">N°</th><th scope="col">Appareil</th><th scope="col">Client</th><th scope="col">Technicien</th><th scope="col">Statut</th><th scope="col">Action</th></tr></thead>
          <tbody>{visible.map(item => <tr key={item.id}>
            <td>{item.id}</td><td>{item.device?.brand} {item.device?.model}</td><td>{item.device?.client?.name}</td>
            <td>{item.technician?.name || 'Non affecté'}</td><td>{repairStatuses[item.status] || item.status}</td>
            <td><Link className="btn btn-sm btn-outline-secondary" to={basePath + '/' + item.id}>Détail</Link></td>
          </tr>)}</tbody>
        </table>
      </div>
    </DataState>
  </section>
}
