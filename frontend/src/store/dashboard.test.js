import { describe, expect, it } from 'vitest'
import { selectDashboardStats, selectRecentRepairs } from './dashboardSelectors'
import { selectFilteredRepairs } from './repairSelectors'
import reducer, { fetchRepairs, changeRepair } from './repairsSlice'

const rows = [
  { id: 1, status: 'RECU', test_result: null, device: { type: 'PC' } },
  { id: 2, status: 'REPARE', test_result: 'reussi', payment: null },
  { id: 3, status: 'CLOTURE', test_result: 'reussi', payment: { amount: '301.25' } },
  { id: 4, status: 'CLOTURE', test_result: 'echec', payment: null },
  { id: 5, status: 'ANNULE', test_result: null, payment: null },
  { id: 6, status: 'REPARE', test_result: 'reussi', payment: { amount: '0.15' } },
  { id: 7, status: 'EN_REPARATION', test_result: 'echec' },
]
const state = { repairs: { items: rows } }

describe('dashboard selectors', () => {
  it('calculates the four global indicators', () => {
    expect(selectDashboardStats(state)).toEqual({ total: 7, active: 5, successful: 3, revenue: '301.40' })
  })

  it('returns zero values for an empty workshop', () => {
    expect(selectDashboardStats({ repairs: { items: [] } })).toEqual({ total: 0, active: 0, successful: 0, revenue: '0.00' })
  })

  it('counts received payments, not quote amounts', () => {
    const items = [
      { status: 'REPARE', test_result: 'reussi', quote: { total: '200.00' }, payment: null },
      { status: 'CLOTURE', test_result: 'reussi', payment: { amount: '0.10' } },
      { status: 'REPARE', test_result: 'reussi', payment: { amount: '0.20' } },
    ]
    expect(selectDashboardStats({ repairs: { items } }).revenue).toBe('0.30')
  })

  it('does not count failed closed dossiers as successful repairs', () => {
    const items = [
      { status: 'CLOTURE', test_result: 'echec' },
      { status: 'CLOTURE', test_result: null },
      { status: 'ECHEC', test_result: 'echec' },
    ]
    expect(selectDashboardStats({ repairs: { items } })).toEqual({ total: 3, active: 1, successful: 0, revenue: '0.00' })
  })

  it('selects five newest dossiers without mutating source data', () => {
    expect(selectRecentRepairs(state).map(item => item.id)).toEqual([7, 6, 5, 4, 3])
    expect(state.repairs.items.map(item => item.id)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(selectRecentRepairs({ repairs: { items: [] } })).toEqual([])
  })

  it('memoizes the results independently of URL filters', () => {
    const stats = selectDashboardStats(state)
    expect(selectFilteredRepairs(state, '', 'RECU', 'PC')).toHaveLength(1)
    expect(selectDashboardStats(state)).toBe(stats)
    expect(selectRecentRepairs(state)).toBe(selectRecentRepairs(state))
  })

  it('updates indicators after payment and closure actions', () => {
    let repairs = reducer(undefined, fetchRepairs.pending('1'))
    repairs = reducer(repairs, fetchRepairs.fulfilled([rows[1]], '1'))
    expect(selectDashboardStats({ repairs })).toEqual({ total: 1, active: 1, successful: 1, revenue: '0.00' })
    const paid = { ...rows[1], payment: { amount: '50.25' } }
    repairs = reducer(repairs, changeRepair.pending('2'))
    repairs = reducer(repairs, changeRepair.fulfilled(paid, '2'))
    expect(selectDashboardStats({ repairs }).revenue).toBe('50.25')
    repairs = reducer(repairs, changeRepair.pending('3'))
    repairs = reducer(repairs, changeRepair.fulfilled({ ...paid, status: 'CLOTURE' }, '3'))
    expect(selectDashboardStats({ repairs })).toEqual({ total: 1, active: 0, successful: 1, revenue: '50.25' })
  })
})
