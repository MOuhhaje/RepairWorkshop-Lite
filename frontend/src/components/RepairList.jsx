import { usePreferences } from '../preferences'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import PageHeader from './PageHeader'
import RepairTable from './RepairTable'
import Feedback from './Feedback'
import useAsyncAction from '../hooks/useAsyncAction'
import { useState } from 'react'
import DataState from './DataState'
import useLoadData from '../hooks/useLoadData'
import { fetchRepairs, selectRepairs, createRepair } from '../store/repairsSlice'
import { fetchDevices, selectDevices } from '../store/devicesSlice'
import { repairStatuses, selectDeviceTypes, selectFilteredRepairs } from '../store/repairSelectors'

function CreateRepair() {
  const { t } = usePreferences()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const devices = useLoadData(selectDevices, fetchDevices)
  const [deviceId, setDeviceId] = useState('')
  const [description, setDescription] = useState('')
  const { busy, error, run } = useAsyncAction()

  function submit(event) {
    event.preventDefault()
    return run(async () => {
      const item = await dispatch(createRepair({ device_id: deviceId, description })).unwrap()
      navigate('/repairs/' + item.id)
    })
  }

  return <div className="card p-3 mb-4">
    <h2 className="h5">{t("Nouveau dossier")}</h2>
    <DataState status={devices.status} error={devices.error} empty={!devices.items.length} onRetry={() => devices.reload().catch(() => {})}>
      <form onSubmit={submit}>
        <Feedback error={error} />
        <label htmlFor="device" className="form-label">{t("Appareil")}</label>
        <select id="device" className="form-select mb-3" required value={deviceId} onChange={e => setDeviceId(e.target.value)} disabled={busy}>
          <option value="">{t("Sélectionner")}</option>
          {devices.items.map(device => <option key={device.id} value={device.id}>{device.client?.name} — {device.brand} {device.model}</option>)}
        </select>
        <label htmlFor="description" className="form-label">{t("Panne signalée")}</label>
        <textarea id="description" className="form-control mb-3" required maxLength={3000} value={description} onChange={e => setDescription(e.target.value)} disabled={busy} />
        <button className="btn btn-success" disabled={busy}>{t("Créer le dossier")}</button>
      </form>
    </DataState>
  </div>
}

export default function RepairList({ title, basePath, canCreate, filters, setFilter, clearFilters }) {
  const { t } = usePreferences()
  const data = useLoadData(selectRepairs, fetchRepairs)
  const visible = useSelector(state => selectFilteredRepairs(state, filters.q, filters.status, filters.type))
  const types = useSelector(selectDeviceTypes)
  const [creating, setCreating] = useState(false)
  const { search } = useLocation()
  return <section>
    <PageHeader title={title} description="Suivez vos dossiers et leur avancement.">
      {canCreate && <button className="btn btn-success" onClick={() => setCreating(!creating)}>{creating ? t("Annuler") : t("+ Nouveau dossier")}</button>}
    </PageHeader>
    {canCreate && creating && <CreateRepair />}
    <div className="card p-3 mb-3">
      <div className="row g-3">
      <div className="col-md-6"><label className="form-label" htmlFor="q">{t("Recherche")}</label><input id="q" className="form-control" placeholder={t("Appareil, client, dossier…")} value={filters.q} onChange={e => setFilter('q', e.target.value)} /></div>
      <div className="col-md-3"><label className="form-label" htmlFor="status">{t("Statut")}</label>
        <select id="status" className="form-select" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          <option value="">{t("Tous")}</option>
          {Object.entries(repairStatuses).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
        </select>
      </div>
      <div className="col-md-3"><label className="form-label" htmlFor="type">{t("Type d’appareil")}</label>
        <select id="type" className="form-select" value={filters.type} onChange={e => setFilter('type', e.target.value)}>
          <option value="">{t("Tous")}</option>
          {filters.type && !types.includes(filters.type) && <option value={filters.type}>{filters.type}</option>}
          {types.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
      </div>
    </div>
      <div className="d-flex justify-content-between align-items-center gap-2 mt-3">
        <span className="small text-secondary">{data.status === 'succeeded' ? visible.length + ' ' + t('dossier(s)') : t('Filtres de recherche')}</span>
        <button className="btn btn-sm btn-outline-secondary" onClick={clearFilters} disabled={!Object.values(filters).some(Boolean)}>{t("Réinitialiser")}</button>
      </div>
    </div>
    <DataState status={data.status} error={data.error} empty={!visible.length} emptyMessage="Aucun dossier ne correspond à votre recherche." onRetry={() => data.reload().catch(() => {})}>
      <RepairTable items={visible} basePath={basePath} search={search} />
    </DataState>
  </section>
}
