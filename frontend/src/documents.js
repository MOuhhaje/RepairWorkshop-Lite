// Documents dérivés des données du dossier, sans stockage supplémentaire.
export const documentTitles = {
  reception: 'Bon de réception',
  quote: 'Devis',
  payment: 'Reçu de paiement',
  restitution: 'Bon de restitution',
}

export function availableDocuments(repair, role) {
  if (!['gerant', 'client'].includes(role)) return []
  return [
    repair.received_at && 'reception',
    repair.quote?.submitted_at && 'quote',
    repair.payment?.paid_at && 'payment',
    repair.status === 'CLOTURE' && repair.closed_at && 'restitution',
  ].filter(Boolean)
}

export function documentReference(repair, type) {
  switch (type) {
    case 'reception': return 'REC-' + repair.id
    case 'quote': return 'DEV-' + repair.quote.id
    case 'payment': return 'PAY-' + repair.payment.id
    case 'restitution': return 'RET-' + repair.id
    default: return ''
  }
}

// Les prix unitaires du devis sont des chaînes décimales historiques.
export function lineTotal(item) {
  const [whole, fraction = ''] = item.unit_price.split('.')
  const cents = (Number(whole) * 100 + Number(fraction.padEnd(2, '0'))) * item.quantity
  return Math.floor(cents / 100) + '.' + String(cents % 100).padStart(2, '0')
}

export function restitutionResult(repair) {
  if (repair.test_result === 'reussi') return 'Réussi'
  if (repair.quote?.status === 'REFUSE') return 'Devis refusé'
  if (repair.test_result === 'echec') return 'Échec'
  return 'Non renseigné'
}
