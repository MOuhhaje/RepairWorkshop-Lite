import { createSelector } from '@reduxjs/toolkit'

export const repairStatuses = {
  RECU: 'Reçu', DIAGNOSTIC: 'Diagnostic', ATTENTE_DEVIS: 'Attente devis',
  ATTENTE_ACCORD: 'Attente accord', ACCEPTE: 'Accepté',
  EN_REPARATION: 'En réparation', EN_TEST: 'En test', REPARE: 'Réparé',
  ECHEC: 'Échec', ANNULE: 'Annulé', CLOTURE: 'Clôturé',
}

export const selectFilteredRepairs = createSelector(
  [state => state.repairs.items, (_, q) => q, (_, q, status) => status, (_, q, status, type) => type],
  (items, q, status, type) => {
    const search = q.trim().toLowerCase()
    return items.filter(item => {
      const device = item.device
      const text = [item.id, item.description, device?.type, device?.brand, device?.model, device?.serial_number, device?.client?.name].join(' ').toLowerCase()
      return (!search || text.includes(search)) && (!status || item.status === status) && (!type || device?.type === type)
    })
  }
)

export const selectDeviceTypes = createSelector(
  [state => state.repairs.items],
  items => [...new Set(items.map(item => item.device?.type).filter(Boolean))].sort()
)
