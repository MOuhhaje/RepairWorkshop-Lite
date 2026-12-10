import { Link, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import logo from './assets/logo.svg'

export default function App() {
  return (
    <>
      <nav className="navbar bg-white border-bottom">
        <div className="container">
          <Link to="/" className="navbar-brand"><img src={logo} alt="RepairFlow" width="160" /></Link>
          <span className="text-secondary small">Mini-projet M204</span>
        </div>
      </nav>
      <main className="container py-5">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<div><h1>Page introuvable</h1><Link to="/">Retour à l'accueil</Link></div>} />
        </Routes>
      </main>
    </>
  )
}
