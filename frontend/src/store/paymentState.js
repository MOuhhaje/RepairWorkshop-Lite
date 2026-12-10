// Le serveur reste la source de vérité pour les montants et autorisations.
export function paymentState(repair) {
  if (repair.status === 'ANNULE' || repair.status === 'ECHEC' ||
      (repair.status === 'CLOTURE' && repair.test_result !== 'reussi')) {
    return { label: 'Restitution sans frais', due: '0.00', canPay: false, canClose: repair.status !== 'CLOTURE' }
  }

  if (repair.test_result !== 'reussi' || repair.quote?.status !== 'ACCEPTE' ||
      !['REPARE', 'CLOTURE'].includes(repair.status)) {
    return { label: 'En attente de réparation', due: null, canPay: false, canClose: false }
  }

  const total = repair.quote.total
  const free = total === '0.00'
  const paid = Boolean(repair.payment) && repair.payment.amount === total
  const open = repair.status === 'REPARE'

  return {
    label: paid ? 'Payé' : free ? 'Aucun paiement requis' : 'À encaisser',
    due: paid || free ? '0.00' : total,
    canPay: open && !free && !repair.payment,
    canClose: open && (paid || (free && !repair.payment)),
  }
}
