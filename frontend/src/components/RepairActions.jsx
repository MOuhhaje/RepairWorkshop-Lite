import { usePreferences } from '../preferences'
import { useEffect, useState } from 'react'
import api from '../api'
import useLoadData from '../hooks/useLoadData'
import { fetchParts, selectParts } from '../store/partsSlice'
import DataState from './DataState'
import PaymentActions from './PaymentActions'

function Assign({ repair, perform, busy }) {
  const { t } = usePreferences()
  const [technicians, setTechnicians] = useState([])
  const [id, setId] = useState(repair.technician_id || '')
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setStatus('loading')
    api.get('/technicians').then(({ data }) => {
      if (active) { setTechnicians(data); setStatus('succeeded') }
    }).catch(() => { if (active) setStatus('failed') })
    return () => { active = false }
  }, [attempt])
  return <DataState status={status} error="Techniciens indisponibles." empty={!technicians.length} onRetry={() => setAttempt(a => a + 1)}>
    <form onSubmit={e => { e.preventDefault(); perform('assign', { technician_id: id }) }}>
      <label htmlFor="technician" className="form-label">{t("Technicien")}</label>
      <select id="technician" className="form-select mb-3" required value={id} onChange={e => setId(e.target.value)} disabled={busy}>
        <option value="">{t("Sélectionner")}</option>
        {technicians.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <button className="btn btn-success" disabled={busy}>{t("Affecter")}</button>
    </form>
  </DataState>
}

function Diagnosis({ perform, busy }) {
  const { t } = usePreferences()
  const [diagnosis, setDiagnosis] = useState('')
  return <form onSubmit={e => { e.preventDefault(); perform('diagnosis', { diagnosis }) }}>
    <label className="form-label" htmlFor="diagnosis">{t("Diagnostic")}</label>
    <textarea className="form-control mb-3" id="diagnosis" required maxLength={5000} value={diagnosis} onChange={e => setDiagnosis(e.target.value)} disabled={busy} />
    <button className="btn btn-success" disabled={busy}>{t("Valider le diagnostic")}</button>
  </form>
}

function QuoteForm({ perform, busy }) {
  const { t } = usePreferences()
  const parts = useLoadData(selectParts, fetchParts)
  const [labor, setLabor] = useState('0')
  const [items, setItems] = useState([])
  const change = (index, key, value) => setItems(old => old.map((line, i) => i === index ? { ...line, [key]: value } : line))
  return <DataState status={parts.status} error={parts.error} empty={false} onRetry={() => parts.reload().catch(() => {})}>
    <form onSubmit={e => { e.preventDefault(); if (window.confirm(t("Le devis soumis ne sera plus modifiable. Continuer ?"))) perform('quote', { labor_cost: labor, items }) }}>
      <label className="form-label" htmlFor="labor">{t("Main-d’œuvre (MAD)")}</label>
      <input id="labor" className="form-control mb-3" type="number" min="0" max="99999999.99" step="0.01" required value={labor} onChange={e => setLabor(e.target.value)} disabled={busy} />
      {items.map((line, i) => <div className="row g-2 mb-2" key={i}>
        <div className="col-md-7"><label className="form-label" htmlFor={'part-' + i}>{t('Pièce')} {i + 1}</label>
          <select id={'part-' + i} className="form-select" required value={line.part_id} onChange={e => change(i, 'part_id', e.target.value)} disabled={busy}>
            <option value="">{t("Sélectionner")}</option>
            {parts.items.filter(part => String(part.id) === String(line.part_id) || !items.some(other => String(other.part_id) === String(part.id))).map(part =>
              <option key={part.id} value={part.id}>{part.name} — {part.price} MAD ({t('stock')} {part.quantity})</option>)}
          </select>
        </div>
        <div className="col"><label className="form-label" htmlFor={'qty-' + i}>{t("Quantité")}</label>
          <input id={'qty-' + i} className="form-control" type="number" required min="1" max="1000000" step="1" value={line.quantity} onChange={e => change(i, 'quantity', e.target.value)} disabled={busy} />
        </div>
        <div className="col-auto align-self-end"><button type="button" className="btn btn-outline-danger" disabled={busy} onClick={() => setItems(old => old.filter((_, j) => i !== j))}>{t("Retirer")}</button></div>
      </div>)}
      {!parts.items.length && <p className="text-secondary">{t("Aucune pièce disponible. Un devis de main-d’œuvre seule reste possible.")}</p>}
      <div className="d-flex flex-wrap gap-2 mt-3">
        <button type="button" className="btn btn-outline-secondary" disabled={busy || items.length >= Math.min(parts.items.length, 100)} onClick={() => setItems(old => [...old, { part_id: '', quantity: 1 }])}>{t("+ Pièce")}</button>
        <button className="btn btn-success" disabled={busy}>{t("Soumettre le devis")}</button>
      </div>
    </form>
  </DataState>
}

export default function RepairActions({ repair, role, perform, busy }) {
  const { t } = usePreferences()
  const status = repair.status
  if (role === 'gerant' && ['REPARE', 'ECHEC', 'ANNULE', 'CLOTURE'].includes(status)) return <PaymentActions repair={repair} perform={perform} busy={busy} />
  if (role === 'gerant' && ['RECU', 'DIAGNOSTIC'].includes(status)) return <Assign repair={repair} perform={perform} busy={busy} />
  if (role === 'gerant' && status === 'ATTENTE_DEVIS') return <QuoteForm perform={perform} busy={busy} />
  if (role === 'technicien' && status === 'DIAGNOSTIC') return <Diagnosis perform={perform} busy={busy} />
  if (role === 'client' && status === 'ATTENTE_ACCORD') return <div className="d-flex gap-2 flex-wrap">
    <button className="btn btn-success" disabled={busy} onClick={() => { if (window.confirm(t("Accepter ce devis ?"))) perform('decision', { decision: 'accepter' }) }}>{t("Accepter le devis")}</button>
    <button className="btn btn-outline-danger" disabled={busy} onClick={() => { if (window.confirm(t("Refuser ce devis ?"))) perform('decision', { decision: 'refuser' }) }}>{t("Refuser")}</button>
  </div>
  if (role === 'technicien' && status === 'ACCEPTE') return <button className="btn btn-success" disabled={busy} onClick={() => { if (window.confirm(t("Démarrer et déduire les pièces du stock ?"))) perform('start') }}>{t("Démarrer la réparation")}</button>
  if (role === 'technicien' && status === 'EN_REPARATION') return <button className="btn btn-success" disabled={busy} onClick={() => perform('finish')}>{t("Passer aux tests")}</button>
  if (role === 'technicien' && status === 'EN_TEST') return <div className="d-flex flex-wrap gap-2">
    <button className="btn btn-success" disabled={busy} onClick={() => perform('test', { result: 'reussi' })}>{t("Test réussi")}</button>
    <button className="btn btn-outline-secondary" disabled={busy} onClick={() => perform('test', { result: 'reprendre' })}>{t("Reprendre la réparation")}</button>
    <button className="btn btn-outline-danger" disabled={busy} onClick={() => { if (window.confirm(t("Confirmer l’échec définitif ?"))) perform('test', { result: 'echec' }) }}>{t("Échec définitif")}</button>
  </div>
  return <p className="text-secondary mb-0">{t("Aucune action disponible pour votre rôle à cette étape.")}</p>
}
