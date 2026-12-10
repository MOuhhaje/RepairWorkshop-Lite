import { usePreferences } from '../preferences'
import { useDispatch, useSelector } from 'react-redux'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { homeForRole, logout, selectAuth } from '../store/authSlice'
import logo from '../assets/logo.svg'
import Preferences from './Preferences'

const navigation = {
  gerant: [['/dashboard', 'Tableau de bord'], ['/repairs', 'Réparations'], ['/clients', 'Clients'], ['/devices', 'Appareils'], ['/parts', 'Pièces détachées']],
  technicien: [['/repairs', 'Mes dossiers']],
  client: [['/my-repairs', 'Mes réparations']],
}
const roles = { gerant: 'Gérant', technicien: 'Technicien', client: 'Client' }

export default function Layout() {
  const { t } = usePreferences()
  const dispatch = useDispatch()
  const { user, loggingOut, error } = useSelector(selectAuth)

  return <div className="app-shell">
    <aside className="app-sidebar">
      <Link to={homeForRole(user.role)} className="app-brand"><img className="brand-logo" src={logo} alt="RepairFlow" width="170" /></Link>
      <nav className="app-nav" aria-label={t("Navigation principale")}>
        {(navigation[user.role] || []).map(([path, label]) =>
          <NavLink key={path} to={path} className="nav-link">{t(label)}</NavLink>
        )}
      </nav>
    </aside>
    <div className="app-main">
      <header className="app-header">
        <span className="small text-secondary d-none d-sm-inline">{t('Espace')} · {t(roles[user.role])}</span>
        <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 ms-auto">
          <Preferences />
          <span className="avatar" aria-hidden="true">{user.name.trim().charAt(0).toUpperCase()}</span>
          <div className="me-2">
            <div className="small fw-semibold text-break">{user.name}</div>
            <div className="small text-secondary">{t(roles[user.role])}</div>
          </div>
          <button className="btn btn-outline-secondary btn-sm" disabled={loggingOut} onClick={() => dispatch(logout())}>
            {loggingOut ? t("Déconnexion…") : t("Déconnexion")}
          </button>
        </div>
      </header>
      <main className="app-content">
        {error && <div className="alert alert-danger" role="alert">{t(error)}</div>}
        <Outlet />
      </main>
    </div>
  </div>
}
