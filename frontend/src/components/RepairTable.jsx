import { usePreferences } from '../preferences'
import { Link } from 'react-router-dom'
import DataTable from './DataTable'
import RepairStatus from './RepairStatus'

function Unassigned() {
  const { t } = usePreferences()
  return t('Non affecté')
}

const columns = [
  { label: 'N°', value: item => '#' + item.id },
  { label: 'Appareil', render: item => <><div className="fw-semibold">{item.device?.brand} {item.device?.model}</div><small className="text-secondary">{item.device?.type}</small></> },
  { label: 'Client', value: item => item.device?.client?.name },
  { label: 'Technicien', value: item => item.technician?.name, render: item => item.technician?.name || <Unassigned /> },
  { label: 'Statut', render: item => <RepairStatus status={item.status} /> },
]

export default function RepairTable({ items, basePath = '/repairs', search = '', compact = false }) {
  const { t } = usePreferences()
  return <DataTable items={items} columns={compact ? columns.filter(column => column.label !== 'Technicien') : columns}
    actions={item => <Link className="btn btn-sm btn-outline-secondary" to={basePath + '/' + item.id + search}>{t('Détail')}</Link>} />
}
