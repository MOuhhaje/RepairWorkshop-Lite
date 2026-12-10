import logo from '../assets/logo.svg'
import { usePreferences } from '../preferences'
import { documentTitles, documentReference, lineTotal, restitutionResult } from '../documents'

function Fields({ rows }) {
  const { t } = usePreferences()
  return <dl className="document-fields">
    {rows.map(([label, value]) => <div key={label}>
      <dt>{t(label)}</dt><dd>{value ?? '—'}</dd>
    </div>)}
  </dl>
}

function Quote({ quote, date }) {
  const { t } = usePreferences()
  return <>
    <Fields rows={[
      ['Date du devis', date(quote.submitted_at)],
      ['Statut', t({ SOUMIS: 'Soumis', ACCEPTE: 'Accepté', REFUSE: 'Devis refusé' }[quote.status] || quote.status)],
      ['Date de décision', date(quote.decided_at)],
    ]} />
    <table className="document-table">
      <thead><tr>{['Pièce', 'Référence', 'Quantité', 'Prix unitaire', 'Total'].map(label => <th key={label} scope="col">{t(label)}</th>)}</tr></thead>
      <tbody>
        {quote.items.map(item => <tr key={item.id}>
          <td>{item.part?.name}</td><td>{item.part?.reference}</td><td>{item.quantity}</td>
          <td><bdi>{item.unit_price} MAD</bdi></td><td><bdi>{lineTotal(item)} MAD</bdi></td>
        </tr>)}
        <tr><td colSpan={4}>{t('Main-d’œuvre')}</td><td><bdi>{quote.labor_cost} MAD</bdi></td></tr>
      </tbody>
    </table>
    <div className="document-total"><span>{t('Total du devis')}</span><strong><bdi>{quote.total} MAD</bdi></strong></div>
    {quote.status === 'SOUMIS' && <p className="document-note">{t('Devis en attente de la décision du client.')}</p>}
  </>
}

function Signatures() {
  const { t } = usePreferences()
  return <div className="document-signatures">
    <div>{t('Signature du client')}</div><div>{t('Signature de l’atelier')}</div>
  </div>
}

export default function PrintDocument({ repair, type, onBack }) {
  const { t, language } = usePreferences()
  const date = value => value ? new Date(value).toLocaleString(language) : '—'
  const device = repair.device
  const reference = documentReference(repair, type)

  return <>
    <div className="print-toolbar d-flex flex-wrap gap-2 justify-content-between mb-3">
      <button type="button" className="btn btn-outline-secondary" onClick={onBack}>{t('Retour au dossier')}</button>
      <button type="button" className="btn btn-success" onClick={() => window.print()}>{t('Imprimer / PDF')}</button>
    </div>
    <article className="print-document" aria-label={t(documentTitles[type])} lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <header className="document-header">
        <img src={logo} alt="RepairFlow" width="165" />
        <div><h1>{t(documentTitles[type])}</h1><p className="document-reference"><bdi>{reference}</bdi></p></div>
      </header>
      <Fields rows={[
        ['Dossier n°', repair.id],
        ['Client', device?.client?.name],
        ['E-mail', <bdi>{device?.client?.email}</bdi>],
        ['Appareil', [device?.type, device?.brand, device?.model].filter(Boolean).join(' — ')],
        ['N° de série', <bdi>{device?.serial_number || '—'}</bdi>],
      ]} />
      {type === 'reception' && <>
        <Fields rows={[['Date de réception', date(repair.received_at)], ['Panne signalée', repair.description]]} />
        <p className="document-note">{t('Ce document atteste la réception de l’appareil pour diagnostic ou réparation.')}</p>
        <Signatures />
      </>}
      {type === 'quote' && <>
        <Fields rows={ [['Diagnostic', repair.diagnosis]] } />
        <Quote quote={repair.quote} date={date} />
      </>}
      {type === 'payment' && <>
        <Fields rows={[
          ['Référence du devis', 'DEV-' + repair.quote?.id],
          ['Date du paiement', date(repair.payment.paid_at)],
        ]} />
        <div className="document-total"><span>{t('Montant encaissé')}</span><strong><bdi>{repair.payment.amount} MAD</bdi></strong></div>
        <p className="document-note">{t('Paiement intégral enregistré dans le dossier.')}</p>
      </>}
      {type === 'restitution' && <>
        <Fields rows={[
          ['Date de restitution', date(repair.closed_at)],
          ['Statut', t('Clôturé')],
          ['Résultat du dossier', t(restitutionResult(repair))],
          ['Montant encaissé', <bdi>{repair.payment?.amount ?? '0.00'} MAD</bdi>],
        ]} />
        <p className="document-note">{t('Appareil restitué et dossier clôturé.')}</p>
        <Signatures />
      </>}
      <footer className="document-footer">RepairFlow · {t('Document issu du dossier de réparation.')}</footer>
    </article>
  </>
}
