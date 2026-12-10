import { usePreferences } from '../preferences'
import { useDispatch } from 'react-redux'
import api from '../api'
import CrudPage from '../components/CrudPage'
import useLoadData from '../hooks/useLoadData'
import { fetchClients, selectClients, updateClient } from '../store/clientsSlice'

const fields = [
  { name: 'name', label: 'Nom', maxLength: 255 },
  { name: 'email', label: 'E-mail', type: 'email', maxLength: 255 },
  { name: 'password', label: 'Mot de passe initial', type: 'password', minLength: 8, maxLength: 72, createOnly: true },
]
function columns(t) { return [
  { label: 'Nom', value: item => item.name },
  { label: 'E-mail', value: item => item.email },
  { label: 'Statut', value: item => item.active ? 'Actif' : 'Inactif', render: item => <span className="status-pill" data-tone={item.active ? 'green' : 'red'}>{t(item.active ? 'Actif' : 'Inactif')}</span> },
] }

export default function Clients() {
  const { t } = usePreferences()
  const dispatch = useDispatch()
  const data = useLoadData(selectClients, fetchClients)

  async function save(id, values) {
    if (id) return dispatch(updateClient({ id, values })).unwrap()
    // Ne pas inclure le mot de passe dans les actions Redux / DevTools.
    await api.post('/clients', values)
    await data.reload().catch(() => {})
  }

  return <CrudPage title="Clients" description="Gérez les comptes clients et leurs coordonnées." data={data} fields={fields} columns={columns(t)} onSave={save} extraAction={async item => {
      await api.patch('/clients/' + item.id + '/status', { active: !item.active })
      await data.reload()
    }} extraLabel={item => item.active ? 'Désactiver' : 'Activer'} />
}
