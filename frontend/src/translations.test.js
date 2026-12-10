import { describe, expect, it } from 'vitest'
import { languages, translate } from './translations'

describe('translations', () => {
  it('supports French, English and Arabic', () => {
    expect(languages).toEqual(['fr', 'en', 'ar'])
    expect(translate('fr', 'Clients')).toBe('Clients')
    expect(translate('en', 'Réparations')).toBe('Repairs')
    expect(translate('ar', 'Réparations')).toBe('الإصلاحات')
  })

  it('translates account status and business refusals', () => {
    expect(translate('en', 'Inactif')).toBe('Inactive')
    expect(translate('ar', 'Compte désactivé. Contactez le gérant.')).toBe('الحساب معطل. تواصل مع المدير.')
    expect(translate('en', 'Stock insuffisant : ECR-001')).toBe('Insufficient stock : ECR-001')
  })

  it('preserves unknown values and falls back safely', () => {
    expect(translate('ar', 'Samsung A55')).toBe('Samsung A55')
    expect(translate('de', 'Clients')).toBe('Clients')
    expect(translate('ar', 123)).toBe(123)
  })
})
