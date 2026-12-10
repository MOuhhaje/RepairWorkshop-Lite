import { describe, expect, it } from 'vitest'
import reducer, { fetchHealth } from './healthSlice'

describe('healthSlice', () => {
  it('indicates loading', () => {
    expect(reducer(undefined, fetchHealth.pending('1')).status).toBe('loading')
  })
  it('stores the API response', () => {
    const state = reducer(undefined, fetchHealth.fulfilled({ status: 'ok' }, '1'))
    expect(state.status).toBe('succeeded')
    expect(state.data.status).toBe('ok')
  })
  it('stores the error message', () => {
    const state = reducer(undefined, fetchHealth.rejected(null, '1', undefined, 'Serveur indisponible'))
    expect(state.status).toBe('failed')
    expect(state.error).toBe('Serveur indisponible')
  })
})
