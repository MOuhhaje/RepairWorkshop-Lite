import { describe, expect, it } from 'vitest'
import { rootReducer } from './store'
import { fetchUser, logout, sessionExpired } from './authSlice'
import { fetchParts, updatePart } from './partsSlice'
import { fetchRepairs } from './repairsSlice'

function signedIn() {
  let state = rootReducer(undefined, fetchUser.pending('1'))
  state = rootReducer(state, fetchUser.fulfilled({ id: 1, role: 'gerant' }, '1'))
  state = rootReducer(state, fetchParts.pending('2'))
  state = rootReducer(state, fetchParts.fulfilled([{ id: 1 }], '2'))
  state = rootReducer(state, fetchRepairs.pending('3'))
  return rootReducer(state, fetchRepairs.fulfilled([{ id: 5 }], '3'))
}

describe('session isolation', () => {
  it('clears private data when the session expires', () => {
    let state = rootReducer(signedIn(), updatePart.pending('4'))
    state = rootReducer(state, sessionExpired())
    expect(state.auth.user).toBeNull()
    expect(state.parts.items).toEqual([])
    expect(state.repairs.items).toEqual([])
    expect(rootReducer(state, updatePart.fulfilled({ id: 1 }, '4')).parts.items).toEqual([])
  })

  it('clears previous account data when another account signs in', () => {
    let state = rootReducer(signedIn(), fetchUser.pending('4'))
    state = rootReducer(state, fetchUser.fulfilled({ id: 2, role: 'client' }, '4'))
    expect(state.auth.user.id).toBe(2)
    expect(state.parts.items).toEqual([])
    expect(state.repairs.items).toEqual([])
  })

  it('clears private data when session verification returns no user', () => {
    let state = rootReducer(signedIn(), fetchUser.pending('4'))
    state = rootReducer(state, fetchUser.fulfilled(null, '4'))
    expect(state.auth.user).toBeNull()
    expect(state.parts.items).toEqual([])
  })

  it('ignores a user response received after logout', () => {
    let state = rootReducer(signedIn(), fetchUser.pending('4'))
    state = rootReducer(state, logout.fulfilled(undefined, '5'))
    state = rootReducer(state, fetchUser.fulfilled({ id: 1, role: 'gerant' }, '4'))
    expect(state.auth.user).toBeNull()
  })
})
