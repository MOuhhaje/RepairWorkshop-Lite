import { usePreferences } from '../preferences'
import { paymentState } from '../store/paymentState'

export default function PaymentPanel({ repair }) {
  const { t, language } = usePreferences()
  const state = paymentState(repair)
  return <div className="card p-3 p-md-4 mb-3">
    <h2 className="h5">{t("Paiement et restitution")}</h2>
    <p><strong>{t("Situation")} :</strong> {t(state.label)}</p>
    {state.due !== null && <p><strong>{t("Reste à payer")} :</strong> {state.due} MAD</p>}
    {repair.payment && <>
      <p><strong>{t("Montant encaissé")} :</strong> {repair.payment.amount} MAD</p>
      <p><strong>{t("Date du paiement")} :</strong> {new Date(repair.payment.paid_at).toLocaleString(language)}</p>
    </>}
    <p className="mb-0"><strong>{t("Restitution")} :</strong> {repair.closed_at ? new Date(repair.closed_at).toLocaleString(language) : t("Non effectuée")}</p>
  </div>
}
