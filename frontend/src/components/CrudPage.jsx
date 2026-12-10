import { useState } from 'react'
import DataState from './DataState'

export default function CrudPage({ title, data, columns, fields, onSave, onDelete, createDisabled = false, children }) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const visible = data.items.filter(item => columns.some(column =>
    String(column.value(item) ?? '').toLowerCase().includes(query.trim().toLowerCase())
  ))
  const activeFields = fields.filter(field => !field.createOnly || !editing?.id)

  function open(item = {}) {
    setEditing(item)
    setValues(Object.fromEntries(fields.map(field => [field.name, field.createOnly ? '' : item[field.name] ?? field.defaultValue ?? ''])))
    setError('')
    setMessage('')
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const payload = Object.fromEntries(activeFields.map(field => [field.name, values[field.name]]))
      await onSave(editing.id, payload)
      setValues({})
      setEditing(null)
      setMessage('Enregistrement effectué.')
    } catch (err) {
      setError(typeof err === 'string' ? err : err.response?.data?.message || 'Enregistrement impossible.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(item) {
    if (!window.confirm('Confirmer la suppression ?')) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await onDelete(item.id)
      if (editing?.id === item.id) { setEditing(null); setValues({}) }
      setMessage('Suppression effectuée.')
    } catch (err) {
      setError(typeof err === 'string' ? err : 'Suppression impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">{title}</h1>
        <button className="btn btn-success" disabled={busy || createDisabled || data.status !== 'succeeded'} onClick={() => open()}>+ Ajouter</button>
      </div>
      {children}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {message && <div className="alert alert-success" role="status">{message}</div>}
      {editing && <form className="card p-3 mb-4" onSubmit={save}>
        <h2 className="h5">{editing.id ? 'Modifier' : 'Ajouter'}</h2>
        <div className="row g-3 mb-3">
          {activeFields.map(field => <div className="col-md-6" key={field.name}>
            <label className="form-label" htmlFor={field.name}>{field.label}</label>
            {field.options ? <select id={field.name} className="form-select" required={field.required !== false} disabled={busy} value={values[field.name]} onChange={event => setValues(old => ({ ...old, [field.name]: event.target.value }))}>
              <option value="">Sélectionner</option>
              {field.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select> : <input id={field.name} className="form-control" type={field.type || 'text'} required={field.required !== false} disabled={busy}
              min={field.min} max={field.max} step={field.step} minLength={field.minLength} maxLength={field.maxLength} autoComplete={field.type === 'password' ? 'new-password' : undefined}
              value={values[field.name]} onChange={event => setValues(old => ({ ...old, [field.name]: event.target.value }))} />}
          </div>)}
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-success" disabled={busy || createDisabled}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
          <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={() => { setEditing(null); setValues({}); setError('') }}>Annuler</button>
        </div>
      </form>}
      <label htmlFor="search" className="form-label">Rechercher</label>
      <input id="search" className="form-control mb-3" placeholder="Rechercher dans la liste" value={query} onChange={event => setQuery(event.target.value)} />
      <DataState status={data.status} error={data.error} onRetry={() => data.reload().catch(() => {})} empty={!visible.length}>
        <div className="table-responsive bg-white border rounded">
          <table className="table table-hover align-middle mb-0">
            <thead><tr>{columns.map(column => <th scope="col" key={column.label}>{column.label}</th>)}<th scope="col">Actions</th></tr></thead>
            <tbody>{visible.map(item => <tr key={item.id}>
              {columns.map(column => <td key={column.label}>{column.value(item) ?? '—'}</td>)}
              <td><div className="d-flex gap-2">
                <button className="btn btn-outline-secondary btn-sm" disabled={busy || createDisabled} onClick={() => open(item)}>Modifier</button>
                {onDelete && <button className="btn btn-outline-danger btn-sm" disabled={busy} onClick={() => remove(item)}>Supprimer</button>}
              </div></td>
            </tr>)}</tbody>
          </table>
        </div>
      </DataState>
    </section>
  )
}
