import { usePreferences } from '../preferences'
import { useState } from 'react'
import { paymentState } from '../store/paymentState'

export default function PaymentActions({ repair, perform, busy }) {
  const { t } = usePreferences()
  const state = paymentState(repair)
  const [amount, setAmount] = useState(repair.quote?.total ?? '0.00')

  if (state.canPay) return <form onSubmit={event => {
    event.preventDefault()
    if (window.confirm(t("Confirmer la réception de ce paiement ?"))) perform('pay', { amount })
  }}>
    <p>{t('Montant du devis accepté')} : <strong>{repair.quote.total} MAD</strong>. {t('Le paiement doit être intégral.')}</p>
    <label className="form-label" htmlFor="amount">{t("Montant reçu (MAD)")}</label>
    <input className="form-control mb-3" id="amount" type="number" required min="0.01" max="99999999.99" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} disabled={busy} />
    <button className="btn btn-success" disabled={busy}>{t("Enregistrer le paiement")}</button>
  </form>

  if (state.canClose) return <button className="btn btn-success" disabled={busy} onClick={() => {
    if (window.confirm(t("Confirmer la restitution de l’appareil et la clôture du dossier ?"))) perform('close')
  }}>{t("Restituer et clôturer")}</button>

  return <p className="text-secondary mb-0">{t("Aucune action de paiement ou de restitution disponible.")}</p>
}
