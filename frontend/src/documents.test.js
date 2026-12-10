import { describe, expect, it } from 'vitest'
import { availableDocuments, documentReference, lineTotal, restitutionResult } from './documents'
import { translate } from './translations'

const repair = {
  id: 12, status: 'RECU', received_at: '2026-12-10T12:00:00Z',
}
const quote = { id: 8, status: 'SOUMIS', submitted_at: '2026-12-10T13:00:00Z' }
const payment = { id: 5, amount: '301.25', paid_at: '2026-12-10T14:00:00Z' }

describe('repair documents', () => {
  it('offers only documents supported by recorded events', () => {
    expect(availableDocuments(repair, 'gerant')).toEqual(['reception'])
    expect(availableDocuments({ ...repair, quote }, 'client')).toEqual(['reception', 'quote'])
    expect(availableDocuments({ ...repair, quote, payment, status: 'REPARE' }, 'gerant')).toEqual(['reception', 'quote', 'payment'])
    expect(availableDocuments({ ...repair, quote, payment, status: 'CLOTURE', closed_at: '2026-12-10T15:00:00Z' }, 'client')).toEqual(['reception', 'quote', 'payment', 'restitution'])
  })

  it('does not expose financial documents to technicians or unknown roles', () => {
    expect(availableDocuments({ ...repair, quote, payment }, 'technicien')).toEqual([])
    expect(availableDocuments({ ...repair, quote, payment }, undefined)).toEqual([])
  })

  it('does not invent a receipt for free or refused repairs', () => {
    const closed = { ...repair, quote: { ...quote, status: 'REFUSE' }, status: 'CLOTURE', closed_at: '2026-12-10T15:00:00Z' }
    expect(availableDocuments(closed, 'gerant')).toEqual(['reception', 'quote', 'restitution'])
    expect(restitutionResult(closed)).toBe('Devis refusé')
    expect(restitutionResult({ ...closed, quote, test_result: 'echec' })).toBe('Échec')
  })

  it('uses existing identifiers and exact historical line prices', () => {
    const record = { ...repair, quote, payment }
    expect(documentReference(record, 'reception')).toBe('REC-12')
    expect(documentReference(record, 'quote')).toBe('DEV-8')
    expect(documentReference(record, 'payment')).toBe('PAY-5')
    expect(documentReference(record, 'restitution')).toBe('RET-12')
    expect(lineTotal({ unit_price: '0.10', quantity: 3 })).toBe('0.30')
    expect(lineTotal({ unit_price: '125.50', quantity: 2 })).toBe('251.00')
  })

  it('translates document labels in English and Arabic', () => {
    expect(translate('en', 'Bon de réception')).toBe('Device reception slip')
    expect(translate('ar', 'Reçu de paiement')).toBe('وصل الدفع')
    expect(translate('en', 'Imprimer / PDF')).toBe('Print / PDF')
  })
})
