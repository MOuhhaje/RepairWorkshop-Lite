import { usePreferences } from '../preferences'
import { useDispatch } from 'react-redux'
import CrudPage from '../components/CrudPage'
import useLoadData from '../hooks/useLoadData'
import { fetchClients, selectClients } from '../store/clientsSlice'
import { createDevice, deleteDevice, fetchDevices, selectDevices, updateDevice } from '../store/devicesSlice'

const columns = [
  { label: 'Client', value: item => item.client?.name },
  { label: 'Type', value: item => item.type },
  { label: 'Marque', value: item => item.brand },
  { label: 'Modèle', value: item => item.model },
  { label: 'N° de série', value: item => item.serial_number },
]

export default function Devices() {
  const { t } = usePreferences()
  const dispatch = useDispatch()
  const data = useLoadData(selectDevices, fetchDevices)
  const clients = useLoadData(selectClients, fetchClients)
  const fields = [
    { name: 'client_id', label: 'Client', options: clients.items.map(client => ({ value: client.id, label: client.name + ' — ' + client.email })) },
    { name: 'type', label: 'Type', maxLength: 80 },
    { name: 'brand', label: 'Marque', maxLength: 100 },
    { name: 'model', label: 'Modèle', maxLength: 100 },
    { name: 'serial_number', label: 'N° de série (facultatif)', maxLength: 150, required: false },
  ]

  return <CrudPage title="Appareils" description="Retrouvez les appareils et leurs propriétaires." data={data} fields={fields} columns={columns}
    createDisabled={clients.status !== 'succeeded' || !clients.items.length}
    onSave={(id, values) => dispatch(id ? updateDevice({ id, values }) : createDevice(values)).unwrap()}
    onDelete={id => dispatch(deleteDevice(id)).unwrap()}>
    {clients.status === 'failed' && <div className="alert alert-danger">{t("Clients indisponibles.")} <button className="btn btn-sm btn-outline-danger" onClick={() => clients.reload().catch(() => {})}>{t("Réessayer")}</button></div>}
    {clients.status === 'succeeded' && !clients.items.length && <div className="alert alert-info">{t("Créez un client avant d'ajouter un appareil.")}</div>}
    {(clients.status === 'loading' || clients.status === 'idle') && <p role="status">{t("Chargement des clients…")}</p>}
  </CrudPage>
}
