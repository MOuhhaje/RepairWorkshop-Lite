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
  const dispatch = useDispatch()
  const { user, loggingOut, error } = useSelector(selectAuth)

  return <div className="app-shell">
    <aside className="app-sidebar">
      <Link to={homeForRole(user.role)} className="app-brand"><img className="brand-logo" src={logo} alt="RepairFlow" width="170" /></Link>
      <nav className="app-nav" aria-label="Navigation principale">
        {(navigation[user.role] || []).map(([path, label]) =>
          <NavLink key={path} to={path} className="nav-link">{label}</NavLink>
        )}
      </nav>
    </aside>
    <div className="app-main">
      <header className="app-header">
        <span className="small text-secondary d-none d-sm-inline">Espace {roles[user.role]?.toLowerCase()}</span>
        <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 ms-auto">
          <Preferences />
          <span className="avatar" aria-hidden="true">{user.name.trim().charAt(0).toUpperCase()}</span>
          <div className="me-2">
            <div className="small fw-semibold text-break">{user.name}</div>
            <div className="small text-secondary">{roles[user.role]}</div>
          </div>
          <button className="btn btn-outline-secondary btn-sm" disabled={loggingOut} onClick={() => dispatch(logout())}>
            {loggingOut ? 'Déconnexion…' : 'Déconnexion'}
          </button>
        </div>
      </header>
      <main className="app-content">
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <Outlet />
      </main>
    </div>
  </div>
}
