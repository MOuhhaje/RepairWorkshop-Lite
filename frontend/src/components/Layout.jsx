import { useDispatch, useSelector } from 'react-redux'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { homeForRole, logout, selectAuth } from '../store/authSlice'
import logo from '../assets/logo.svg'

export default function Layout() {
  const dispatch = useDispatch()
  const { user, loggingOut, error } = useSelector(selectAuth)

  return (
    <>
      <nav className="navbar bg-white border-bottom">
        <div className="container gap-2">
          <Link to={homeForRole(user.role)} className="navbar-brand"><img src={logo} alt="RepairFlow" width="160" /></Link>
          <span>{user.name} · {user.role}</span>
          <button className="btn btn-outline-secondary btn-sm" disabled={loggingOut} onClick={() => dispatch(logout())}>
            {loggingOut ? 'Déconnexion…' : 'Déconnexion'}
          </button>
        </div>
      </nav>
      {user.role === 'gerant' && <nav className="bg-white border-bottom" aria-label="Navigation principale">
        <div className="container py-2 nav nav-pills gap-1">
          {[['/dashboard', 'Tableau de bord'], ['/clients', 'Clients'], ['/devices', 'Appareils'], ['/parts', 'Pièces'], ['/repairs', 'Réparations']].map(([path, label]) =>
            <NavLink key={path} to={path} className="nav-link">{label}</NavLink>
          )}
        </div>
      </nav>}
      <main className="container py-4">
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <Outlet />
      </main>
    </>
  )
}
