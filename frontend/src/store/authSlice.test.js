import { describe, expect, it } from 'vitest'
import reducer, { fetchUser, logout, homeForRole } from './authSlice'

describe('authSlice', () => {
  it('stores the authenticated user', () => {
    const user = { id: 1, role: 'gerant' }
    expect(reducer(reducer(undefined, fetchUser.pending('1')), fetchUser.fulfilled(user, '1')).user).toEqual(user)
  })
  it('removes the user on logout', () => {
    const state = reducer(reducer(undefined, fetchUser.pending('1')), fetchUser.fulfilled({ id: 1 }, '1'))
    expect(reducer(state, logout.fulfilled(undefined, '2')).user).toBeNull()
  })
  it('redirects clients to their own space', () => {
    expect(homeForRole('client')).toBe('/my-repairs')
  })
})
