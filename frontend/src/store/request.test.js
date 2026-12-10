import { describe, expect, it, vi } from 'vitest'
import { request } from './request'

describe('shared API request', () => {
  it('returns the operation result', async () => {
    const rejectWithValue = vi.fn()
    expect(await request(async () => [{ id: 1 }], { rejectWithValue })).toEqual([{ id: 1 }])
    expect(rejectWithValue).not.toHaveBeenCalled()
  })

  it('preserves server validation messages', async () => {
    const rejectWithValue = vi.fn(message => message)
    const operation = async () => { throw { response: { data: { message: 'Référence déjà utilisée.' } } } }
    expect(await request(operation, { rejectWithValue })).toBe('Référence déjà utilisée.')
  })

  it('handles unavailable servers with a readable fallback', async () => {
    const rejectWithValue = vi.fn(message => message)
    const operation = async () => { throw new Error('Network error') }
    expect(await request(operation, { rejectWithValue })).toBe('Une erreur est survenue.')
  })
})
