import { describe, expect, it } from 'vitest'
import clients, { fetchClients, updateClient } from './clientsSlice'
import devices, { fetchDevices, createDevice, updateDevice, deleteDevice } from './devicesSlice'
import parts, { fetchParts, createPart, updatePart, deletePart } from './partsSlice'
import { logout } from './authSlice'

describe('management slices', () => {
  it('loads clients and exposes loading and error states', () => {
    const pending = clients(undefined, fetchClients.pending('1'))
    expect(pending.status).toBe('loading')
    expect(clients(pending, fetchClients.fulfilled([{ id: 1 }], '1')).items).toEqual([{ id: 1 }])
    const failed = clients(pending, fetchClients.rejected(null, '1', undefined, 'Erreur'))
    expect(failed.status).toBe('failed')
    expect(failed.error).toBe('Erreur')
  })

  it('updates a client', () => {
    const loaded = clients(clients(undefined, fetchClients.pending('1')), fetchClients.fulfilled([{ id: 1, name: 'Avant' }], '1'))
    const pending = clients(loaded, updateClient.pending('2'))
    const state = clients(pending, updateClient.fulfilled({ id: 1, name: 'Après' }, '2'))
    expect(state.items).toEqual([{ id: 1, name: 'Après' }])
  })

  it('creates, updates and deletes a device', () => {
    let state = devices(devices(undefined, createDevice.pending('1')), createDevice.fulfilled({ id: 1, model: 'A55' }, '1'))
    expect(state.items).toHaveLength(1)
    state = devices(devices(state, updateDevice.pending('2')), updateDevice.fulfilled({ id: 1, model: 'A56' }, '2'))
    expect(state.items[0].model).toBe('A56')
    state = devices(devices(state, deleteDevice.pending('3')), deleteDevice.fulfilled(1, '3'))
    expect(state.items).toEqual([])
  })

  it('creates, updates and deletes a part', () => {
    let state = parts(parts(undefined, createPart.pending('1')), createPart.fulfilled({ id: 1, quantity: 4 }, '1'))
    expect(state.items).toHaveLength(1)
    state = parts(parts(state, updatePart.pending('2')), updatePart.fulfilled({ id: 1, quantity: 7 }, '2'))
    expect(state.items[0].quantity).toBe(7)
    state = parts(parts(state, deletePart.pending('3')), deletePart.fulfilled(1, '3'))
    expect(state.items).toEqual([])
  })

  it('preserves existing items after a failed mutation', () => {
    const loaded = parts(parts(undefined, fetchParts.pending('1')), fetchParts.fulfilled([{ id: 1 }], '1'))
    const pending = parts(loaded, deletePart.pending('2'))
    const failed = parts(pending, deletePart.rejected(null, '2', 1, 'Erreur'))
    expect(failed.items).toEqual([{ id: 1 }])
    expect(failed.mutationId).toBeNull()
  })

  it('clears private data on logout and ignores late responses', () => {
    for (const [reducer, fetch] of [[clients, fetchClients], [devices, fetchDevices], [parts, fetchParts]]) {
      const loaded = reducer(reducer(undefined, fetch.pending('1')), fetch.fulfilled([{ id: 1 }], '1'))
      const pending = reducer(loaded, fetch.pending('2'))
      const cleared = reducer(pending, logout.fulfilled(undefined, '3'))
      expect(cleared.items).toEqual([])
      expect(reducer(cleared, fetch.fulfilled([{ id: 2 }], '2')).items).toEqual([])
    }
  })
  it('ignores a mutation response received after logout', () => {
    let state = devices(undefined, createDevice.pending('1'))
    state = devices(state, logout.fulfilled(undefined, '2'))
    state = devices(state, createDevice.fulfilled({ id: 1 }, '1'))
    expect(state.items).toEqual([])
    expect(state.mutationId).toBeNull()
  })

  it('ignores outdated list responses', () => {
    let state = parts(undefined, fetchParts.pending('1'))
    state = parts(state, fetchParts.pending('2'))
    state = parts(state, fetchParts.fulfilled([{ id: 2 }], '2'))
    state = parts(state, fetchParts.fulfilled([{ id: 1 }], '1'))
    expect(state.items).toEqual([{ id: 2 }])
  })
})
