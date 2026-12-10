import { usePreferences } from '../preferences'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import axios from 'axios'
import api from '../api'
import { fetchUser, homeForRole, selectAuth } from '../store/authSlice'
import logo from '../assets/logo.svg'
import Preferences from '../components/Preferences'

export default function Login() {
  const { t } = usePreferences()
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to={homeForRole(user.role)} replace />

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await axios.get('/sanctum/csrf-cookie', { withCredentials: true, headers: { Accept: 'application/json' } })
      await api.post('/login', { email, password })
      setPassword('')
      await dispatch(fetchUser()).unwrap()
    } catch (err) {
      setError(err.response?.data?.errors?.email?.[0] ?? err.response?.data?.message ?? (typeof err === 'string' ? err : 'Connexion impossible.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login-screen">
      <form className="card p-4 p-sm-5 connection-card" onSubmit={submit}>
        <div className="d-flex justify-content-end mb-3"><Preferences /></div>
        <img className="brand-logo mb-4 align-self-start" src={logo} alt="RepairFlow" width="180" />
        <h1 className="h3 mb-2">{t("Connexion")}</h1>
        <p className="text-secondary mb-4">{t("Accédez à votre espace RepairFlow.")}</p>
        {error && <div className="alert alert-danger" role="alert">{t(error)}</div>}
        <label htmlFor="email" className="form-label">{t("Adresse e-mail")}</label>
        <input id="email" type="email" className="form-control mb-3" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required disabled={busy} />
        <label htmlFor="password" className="form-label">{t("Mot de passe")}</label>
        <input id="password" type="password" className="form-control mb-3" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required disabled={busy} />
        <button className="btn btn-success w-100 mt-2" disabled={busy}>{busy ? t("Connexion…") : t("Se connecter")}</button>
      </form>
    </main>
  )
}
