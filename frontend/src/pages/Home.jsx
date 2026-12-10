import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchHealth, selectHealth } from '../store/healthSlice'

export default function Home() {
  const dispatch = useDispatch()
  const { data, status, error } = useSelector(selectHealth)

  useEffect(() => {
    dispatch(fetchHealth())
  }, [dispatch])

  return (
    <section className="card shadow-sm p-4 mx-auto connection-card">
      <h1 className="h3">RepairWorkshop Lite</h1>
      <p className="text-secondary">Gestion d'un atelier de réparation électronique.</p>
      <hr />
      <h2 className="h5">Connexion à l'API</h2>
      {(status === 'idle' || status === 'loading') && <div role="status"><span className="spinner-border spinner-border-sm me-2" />Chargement…</div>}
      {status === 'failed' && <div role="alert" className="alert alert-danger">{error}</div>}
      {status === 'succeeded' && (data?.status === 'ok'
        ? <div className="alert alert-success">{data.message}</div>
        : <div className="alert alert-secondary">Aucune donnée disponible.</div>)}
      <button className="btn btn-success align-self-start mt-3" disabled={status === 'loading'} onClick={() => dispatch(fetchHealth())}>
        Vérifier la connexion
      </button>
    </section>
  )
}
