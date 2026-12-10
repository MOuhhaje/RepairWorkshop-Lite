import { createSelector } from '@reduxjs/toolkit'

const selectItems = state => state.repairs.items

function toCents(amount) {
  const [whole, fraction = ''] = String(amount).split('.')
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'))
}

function formatCents(cents) {
  return (cents / 100n).toString() + '.' + (cents % 100n).toString().padStart(2, '0')
}

// Les indicateurs sont calculés sur la liste complète, jamais sur les résultats filtrés.
export const selectDashboardStats = createSelector([selectItems], items => {
  let active = 0
  let successful = 0
  let revenue = 0n
  for (const repair of items) {
    if (repair.status !== 'CLOTURE') active++
    if (repair.test_result === 'reussi' && ['REPARE', 'CLOTURE'].includes(repair.status)) successful++
    if (repair.payment) revenue += toCents(repair.payment.amount)
  }
  return { total: items.length, active, successful, revenue: formatCents(revenue) }
})

export const selectRecentRepairs = createSelector([selectItems], items =>
  [...items].sort((a, b) => b.id - a.id).slice(0, 5)
)
