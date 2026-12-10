import { usePreferences } from './preferences'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { fetchUser, homeForRole, selectAuth } from './store/authSlice'
import Home from './pages/Home'
import Login from './pages/Login'
import Clients from './pages/Clients'
import Devices from './pages/Devices'
import Parts from './pages/Parts'
import Repairs from './pages/Repairs'
import MyRepairs from './pages/MyRepairs'
import RepairDetail from './pages/RepairDetail'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

export default function App() {
  const { t } = usePreferences()
  const dispatch = useDispatch()
  const { user, status, error } = useSelector(selectAuth)

  useEffect(() => {
    dispatch(fetchUser())
  }, [dispatch])

  if (status === 'idle' || (status === 'loading' && !user)) return (
    <main className="container py-5" role="status"><span className="spinner-border spinner-border-sm me-2" />{t('Chargement de la session…')}</main>
  )
  if (status === 'failed') return (
    <main className="container py-5"><div className="alert alert-danger" role="alert">{t(error)}</div>
      <button className="btn btn-success" onClick={() => dispatch(fetchUser())}>{t("Réessayer")}</button>
    </main>
  )

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? homeForRole(user.role) : '/login'} replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/health" element={<main className="container py-5"><Home /><Link to="/">{t("Accueil")}</Link></main>} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route element={<ProtectedRoute roles={['gerant']} />}>
            <Route path="/clients" element={<Clients />} />
            <Route path="/devices" element={<Devices />} />
            <Route path="/parts" element={<Parts />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
          <Route element={<ProtectedRoute roles={['gerant', 'technicien']} />}>
            <Route path="/repairs" element={<Repairs />} />
            <Route path="/repairs/:id" element={<RepairDetail />} />
          </Route>
          <Route element={<ProtectedRoute roles={['client']} />}>
            <Route path="/my-repairs" element={<MyRepairs />} />
            <Route path="/my-repairs/:id" element={<RepairDetail />} />
          </Route>
        </Route>
      </Route>
      <Route path="/403" element={<main className="container py-5"><h1>{t("Accès interdit")}</h1><Link to="/">{t("Accueil")}</Link></main>} />
      <Route path="*" element={<main className="container py-5"><h1>{t("Page introuvable")}</h1><Link to="/">{t("Retour à l'accueil")}</Link></main>} />
    </Routes>
  )
}
