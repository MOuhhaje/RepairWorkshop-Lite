import { describe, expect, it } from 'vitest'
import { paymentState } from './paymentState'
import reducer, { fetchRepair, changeRepair } from './repairsSlice'

const repair = { id: 1, status: 'REPARE', test_result: 'reussi', quote: { status: 'ACCEPTE', total: '301.25' }, payment: null }

describe('payment and restitution', () => {
  it('requires payment before closing a successful repair', () => {
    expect(paymentState(repair)).toMatchObject({ due: '301.25', canPay: true, canClose: false })
  })

  it('allows closure after exact payment', () => {
    const paid = { ...repair, payment: { amount: '301.25' } }
    expect(paymentState(paid)).toMatchObject({ due: '0.00', canPay: false, canClose: true })
  })

  it('allows zero-cost repair closure without payment', () => {
    const free = { ...repair, quote: { ...repair.quote, total: '0.00' } }
    expect(paymentState(free)).toMatchObject({ due: '0.00', canPay: false, canClose: true })
  })

  it('allows refused or failed repair closure without charge', () => {
    for (const status of ['ANNULE', 'ECHEC']) {
      expect(paymentState({ ...repair, status, test_result: null })).toMatchObject({ due: '0.00', canPay: false, canClose: true })
    }
  })

  it('does not allow payment or restitution during repair', () => {
    expect(paymentState({ ...repair, status: 'EN_TEST', test_result: null })).toMatchObject({ due: null, canPay: false, canClose: false })
  })

  it('disables actions after closure', () => {
    expect(paymentState({ ...repair, status: 'CLOTURE', payment: { amount: '301.25' } })).toMatchObject({ canPay: false, canClose: false })
    expect(paymentState({ ...repair, status: 'CLOTURE', test_result: 'echec' })).toMatchObject({ due: '0.00', canPay: false, canClose: false })
  })

  it('updates the Redux detail after payment and closure', () => {
    let state = reducer(undefined, fetchRepair.pending('1'))
    state = reducer(state, fetchRepair.fulfilled(repair, '1'))
    state = reducer(state, changeRepair.pending('2'))
    const paid = { ...repair, payment: { amount: '301.25' } }
    state = reducer(state, changeRepair.fulfilled(paid, '2'))
    expect(state.selected.payment.amount).toBe('301.25')
    state = reducer(state, changeRepair.pending('3'))
    state = reducer(state, changeRepair.fulfilled({ ...paid, status: 'CLOTURE' }, '3'))
    expect(state.selected.status).toBe('CLOTURE')
    expect(state.items[0].status).toBe('CLOTURE')
  })
})
