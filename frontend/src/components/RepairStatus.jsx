import { usePreferences } from '../preferences'
import { repairStatuses } from '../store/repairSelectors'

const tones = {
  ATTENTE_DEVIS: 'amber', ATTENTE_ACCORD: 'amber', DIAGNOSTIC: 'blue',
  EN_REPARATION: 'blue', EN_TEST: 'blue', ACCEPTE: 'green',
  REPARE: 'green', ECHEC: 'red', ANNULE: 'red',
}

export default function RepairStatus({ status }) {
  const { t } = usePreferences()
  return <span className="status-pill" data-tone={tones[status]}>{t(repairStatuses[status] || status)}</span>
}
