import { usePreferences } from '../preferences'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import useLoadData from '../hooks/useLoadData'
import { fetchRepairs, selectRepairs } from '../store/repairsSlice'
import { selectDashboardStats, selectRecentRepairs } from '../store/dashboardSelectors'
import RepairTable from '../components/RepairTable'
import PageHeader from '../components/PageHeader'
import DataState from '../components/DataState'
import StatCard from '../components/StatCard'

export default function Dashboard() {
  const { t } = usePreferences()
  const data = useLoadData(selectRepairs, fetchRepairs)
  const stats = useSelector(selectDashboardStats)
  const recent = useSelector(selectRecentRepairs)

  const cards = [
    { label: 'Total des dossiers', value: stats.total, description: 'Tous les dossiers enregistrés' },
    { label: 'Dossiers actifs', value: stats.active, description: 'Appareils non encore restitués' },
    { label: 'Réparations réussies', value: stats.successful, description: 'Tests réussis, dossiers réparés ou clôturés' },
    { label: 'Montant encaissé', value: stats.revenue + ' MAD', description: 'Somme des paiements enregistrés' },
  ]

  return <section>
    <PageHeader title="Tableau de bord" description="Vue globale de l’atelier, tous dossiers confondus.">
      <button className="btn btn-outline-secondary" disabled={data.status === 'loading'} onClick={() => data.reload().catch(() => {})}>{t("Actualiser")}</button>
    </PageHeader>

    <DataState status={data.status} error={data.error} empty={false} onRetry={() => data.reload().catch(() => {})}>
      <div className="row g-3 mb-4">
        {cards.map(card => <div className="col-12 col-sm-6 col-xl-3" key={card.label}>
          <StatCard {...card} />
        </div>)}
      </div>

      <div className="card">
        <div className="card-body">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 className="h5 mb-0">{t("Dossiers récents")}</h2>
            <Link to="/repairs" className="btn btn-sm btn-outline-success">{t("Tous les dossiers")}</Link>
          </div>
          {recent.length === 0 ? <p className="text-secondary mb-0">{t("Aucun dossier enregistré.")}</p> :
            <RepairTable items={recent} compact />}
        </div>
      </div>
    </DataState>
  </section>
}
