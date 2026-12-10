import { describe, expect, it } from 'vitest'
import reducer, { fetchRepairs, fetchRepair, createRepair, changeRepair } from './repairsSlice'
import { selectFilteredRepairs, selectDeviceTypes } from './repairSelectors'
import { logout } from './authSlice'

const rows = [
  { id: 1, status: 'RECU', description: 'Écran cassé', device: { type: 'Téléphone', brand: 'Samsung', model: 'A55', client: { name: 'Sara' } } },
  { id: 2, status: 'ACCEPTE', description: 'Batterie', device: { type: 'Téléphone', brand: 'Apple', model: 'iPhone' } },
  { id: 3, status: 'RECU', description: 'Écran cassé', device: { type: 'PC', brand: 'HP' } },
]

describe('repair selectors', () => {
  it('combines search, status and device type', () => {
    const state = { repairs: { items: rows } }
    expect(selectFilteredRepairs(state, 'ÉCRAN', 'RECU', 'Téléphone')).toEqual([rows[0]])
    expect(selectFilteredRepairs(state, 'Sara', '', '')).toEqual([rows[0]])
    expect(selectFilteredRepairs(state, '', 'ACCEPTE', 'PC')).toEqual([])
    expect(state.repairs.items).toHaveLength(3)
  })

  it('memoizes the filtered list and derives unique device types', () => {
    const state = { repairs: { items: rows } }
    expect(selectFilteredRepairs(state, '', '', '')).toBe(selectFilteredRepairs(state, '', '', ''))
    expect(selectDeviceTypes(state)).toEqual(['PC', 'Téléphone'])
  })
})

describe('repairs slice', () => {
  it('handles list loading, success and errors', () => {
    const pending = reducer(undefined, fetchRepairs.pending('1'))
    expect(pending.status).toBe('loading')
    expect(reducer(pending, fetchRepairs.fulfilled(rows, '1')).items).toEqual(rows)
    const failed = reducer(pending, fetchRepairs.rejected(null, '1', undefined, 'Erreur'))
    expect(failed.status).toBe('failed')
    expect(failed.error).toBe('Erreur')
  })

  it('loads the detail separately and ignores a stale response', () => {
    let state = reducer(undefined, fetchRepair.pending('1', '1'))
    state = reducer(state, fetchRepair.pending('2', '2'))
    expect(reducer(state, fetchRepair.fulfilled(rows[0], '1')).selected).toBeNull()
    state = reducer(state, fetchRepair.fulfilled(rows[1], '2'))
    expect(state.selected).toEqual(rows[1])
    expect(state.detailStatus).toBe('succeeded')
  })

  it('adds a new dossier', () => {
    const state = reducer(undefined, createRepair.pending('1'))
    expect(reducer(state, createRepair.fulfilled(rows[0], '1')).items).toEqual([rows[0]])
  })

  it('updates list and detail after a successful transition', () => {
    let state = reducer(reducer(undefined, fetchRepairs.pending('1')), fetchRepairs.fulfilled(rows, '1'))
    state = reducer(reducer(state, fetchRepair.pending('2')), fetchRepair.fulfilled(rows[0], '2'))
    state = reducer(state, changeRepair.pending('3'))
    const changed = { ...rows[0], status: 'DIAGNOSTIC' }
    state = reducer(state, changeRepair.fulfilled(changed, '3'))
    expect(state.items[0]).toEqual(changed)
    expect(state.selected).toEqual(changed)
  })

  it('preserves the state on a refused transition', () => {
    let state = reducer(reducer(undefined, fetchRepair.pending('1')), fetchRepair.fulfilled(rows[0], '1'))
    state = reducer(state, changeRepair.pending('2'))
    state = reducer(state, changeRepair.rejected(null, '2', {}, 'Stock insuffisant'))
    expect(state.selected).toEqual(rows[0])
    expect(state.mutationId).toBeNull()
  })

  it('clears private data on logout and rejects late results', () => {
    let state = reducer(reducer(undefined, fetchRepairs.pending('1')), fetchRepairs.fulfilled(rows, '1'))
    state = reducer(state, fetchRepair.pending('2'))
    state = reducer(state, changeRepair.pending('3'))
    state = reducer(state, logout.fulfilled(undefined, '4'))
    expect(state.items).toEqual([])
    expect(reducer(state, fetchRepair.fulfilled(rows[0], '2')).selected).toBeNull()
    expect(reducer(state, changeRepair.fulfilled(rows[0], '3')).items).toEqual([])
  })
})
