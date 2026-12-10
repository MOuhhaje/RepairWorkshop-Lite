import { paymentState } from '../store/paymentState'

export default function PaymentPanel({ repair }) {
  const state = paymentState(repair)
  return <div className="card p-3 p-md-4 mb-3">
    <h2 className="h5">Paiement et restitution</h2>
    <p><strong>Situation :</strong> {state.label}</p>
    {state.due !== null && <p><strong>Reste à payer :</strong> {state.due} MAD</p>}
    {repair.payment && <>
      <p><strong>Montant encaissé :</strong> {repair.payment.amount} MAD</p>
      <p><strong>Date du paiement :</strong> {new Date(repair.payment.paid_at).toLocaleString('fr-FR')}</p>
    </>}
    <p className="mb-0"><strong>Restitution :</strong> {repair.closed_at ? new Date(repair.closed_at).toLocaleString('fr-FR') : 'Non effectuée'}</p>
  </div>
}
