import { usePreferences } from '../preferences'
import { useState } from 'react'
import DataState from './DataState'
import DataTable from './DataTable'
import PageHeader from './PageHeader'
import Feedback from './Feedback'
import useAsyncAction from '../hooks/useAsyncAction'

function Field({ field, value, onChange, disabled }) {
  const { t } = usePreferences()
  const { name, label, options, required = true, type = 'text', min, max, step, minLength, maxLength } = field
  const props = { id: name, required, disabled, value, onChange: event => onChange(event.target.value) }
  return <div className="col-md-6">
    <label className="form-label" htmlFor={name}>{t(label)}</label>
    {options ? <select {...props} className="form-select">
      <option value="">{t("Sélectionner")}</option>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select> : <input {...props} className="form-control" type={type} min={min} max={max}
      step={step} minLength={minLength} maxLength={maxLength} autoComplete={type === 'password' ? 'new-password' : undefined} />}
  </div>
}

export default function CrudPage({ title, description, data, columns, fields, onSave, onDelete, extraAction, extraLabel, createDisabled = false, children }) {
  const { t } = usePreferences()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState({})
  const { busy, error, message, clear, run } = useAsyncAction()
  const search = query.trim().toLowerCase()
  const visible = data.items.filter(item => columns.some(column =>
    [column.value(item), t(column.value(item))].some(value => String(value ?? '').toLowerCase().includes(search))
  ))
  const activeFields = fields.filter(field => !field.createOnly || !editing?.id)
  const disabled = busy || createDisabled

  function open(item = {}) {
    clear()
    setEditing(item)
    setValues(Object.fromEntries(fields.map(field => [field.name, field.createOnly ? '' : item[field.name] ?? field.defaultValue ?? ''])))
  }

  function close() {
    setEditing(null)
    setValues({})
  }

  function save(event) {
    event.preventDefault()
    const payload = Object.fromEntries(activeFields.map(field => [field.name, values[field.name]]))
    return run(async () => {
      await onSave(editing.id, payload, editing)
      close()
    }, 'Enregistrement effectué.')
  }

  function remove(item) {
    if (!window.confirm(t("Confirmer la suppression de cet élément ?"))) return
    return run(async () => {
      await onDelete(item.id)
      if (editing?.id === item.id) close()
    }, 'Suppression effectuée.')
  }

  return <section>
    <PageHeader title={title} description={description}>
      <button className="btn btn-success" disabled={disabled || data.status !== 'succeeded'} onClick={() => open()}>{t("+ Ajouter")}</button>
    </PageHeader>
    {children}
    <Feedback error={error} message={message} />
    {editing && <form className="card p-3 p-md-4 mb-4" onSubmit={save}>
      <h2 className="h5 mb-3">{editing.id ? t("Modifier les informations") : t("Ajouter un élément")}</h2>
      <div className="row g-3 mb-4">
        {activeFields.map(field => <Field key={field.name} field={field} value={values[field.name]} disabled={busy}
          onChange={value => setValues(old => ({ ...old, [field.name]: value }))} />)}
      </div>
      <div className="d-flex gap-2 justify-content-end">
        <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={() => { close(); clear() }}>{t("Annuler")}</button>
        <button className="btn btn-success" disabled={disabled}>{busy ? t("Enregistrement…") : t("Enregistrer")}</button>
      </div>
    </form>}
    <div className="card p-3 mb-3">
      <label htmlFor="search" className="form-label">{t("Rechercher")}</label>
      <div className="d-flex flex-wrap gap-2">
        <input id="search" type="search" className="form-control flex-grow-1 w-auto" placeholder={t("Rechercher dans la liste…")} value={query} onChange={event => setQuery(event.target.value)} />
        <button className="btn btn-outline-secondary" disabled={busy || !query} onClick={() => setQuery('')}>{t("Effacer")}</button>
        <button className="btn btn-outline-secondary" disabled={busy || data.status === 'loading'} onClick={() => { close(); clear(); data.reload().catch(() => {}) }}>{t("Actualiser")}</button>
      </div>
      {data.status === 'succeeded' && <small className="text-secondary mt-2">{visible.length} {t('résultat(s) sur')} {data.items.length}</small>}
    </div>
    <DataState status={data.status} error={data.error} onRetry={() => data.reload().catch(() => {})}
      empty={!visible.length} emptyMessage={query ? 'Essayez une autre recherche.' : 'Utilisez Ajouter pour créer votre premier élément.'}>
      <DataTable columns={columns} items={visible} actions={item => <>
        <button className="btn btn-outline-secondary btn-sm" disabled={disabled} onClick={() => open(item)}>{t("Modifier")}</button>
        {extraAction && <button className="btn btn-outline-secondary btn-sm" disabled={busy} onClick={() => {
          if (window.confirm(t("Confirmer le changement de statut ?"))) run(() => extraAction(item), 'Statut mis à jour.')
        }}>{t(extraLabel(item))}</button>}
        {onDelete && <button className="btn btn-outline-danger btn-sm" disabled={busy} onClick={() => remove(item)}>{t("Supprimer")}</button>}
      </>} />
    </DataState>
  </section>
}
