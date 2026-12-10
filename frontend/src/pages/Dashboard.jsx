import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import useLoadData from '../hooks/useLoadData'
import { fetchRepairs, selectRepairs } from '../store/repairsSlice'
import { selectDashboardStats, selectRecentRepairs } from '../store/dashboardSelectors'
import { repairStatuses } from '../store/repairSelectors'
import DataState from '../components/DataState'
import StatCard from '../components/StatCard'

export default function Dashboard() {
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
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h1 className="h3 mb-1">Tableau de bord</h1>
        <p className="text-secondary mb-0">Vue globale de l’atelier, tous dossiers confondus.</p>
      </div>
      <button className="btn btn-outline-secondary" disabled={data.status === 'loading'} onClick={() => data.reload().catch(() => {})}>Actualiser</button>
    </div>

    <DataState status={data.status} error={data.error} empty={false} onRetry={() => data.reload().catch(() => {})}>
      <div className="row g-3 mb-4">
        {cards.map(card => <div className="col-12 col-sm-6 col-xl-3" key={card.label}>
          <StatCard {...card} />
        </div>)}
      </div>

      <div className="card">
        <div className="card-body">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 className="h5 mb-0">Dossiers récents</h2>
            <Link to="/repairs" className="btn btn-sm btn-outline-success">Tous les dossiers</Link>
          </div>
          {recent.length === 0 ? <p className="text-secondary mb-0">Aucun dossier enregistré.</p> :
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead><tr><th scope="col">N°</th><th scope="col">Appareil</th><th scope="col">Client</th><th scope="col">Statut</th><th scope="col">Action</th></tr></thead>
                <tbody>{recent.map(repair => <tr key={repair.id}>
                  <td>{repair.id}</td>
                  <td>{repair.device?.brand} {repair.device?.model}</td>
                  <td>{repair.device?.client?.name}</td>
                  <td>{repairStatuses[repair.status] || repair.status}</td>
                  <td><Link className="btn btn-sm btn-outline-secondary" to={'/repairs/' + repair.id}>Détail</Link></td>
                </tr>)}</tbody>
              </table>
            </div>}
        </div>
      </div>
    </DataState>
  </section>
}
