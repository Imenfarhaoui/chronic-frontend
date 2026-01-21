import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    email: '',
    password: '',
    role: 'PATIENT',
    nom: '',
    prenom: ''
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await register(form)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.response?.data || err.message || 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth">
      <h1>Créer un compte</h1>
      <form onSubmit={handleSubmit} className="card">
        <label>Email</label>
        <input value={form.email} onChange={(e)=>update('email', e.target.value)} />

        <label>Mot de passe</label>
        <input type="password" value={form.password} onChange={(e)=>update('password', e.target.value)} />

        <label>Rôle</label>
        <select value={form.role} onChange={(e)=>update('role', e.target.value)}>
          <option value="PATIENT">PATIENT</option>
          <option value="MEDECIN">MEDECIN</option>
        </select>

        <label>Nom</label>
        <input value={form.nom} onChange={(e)=>update('nom', e.target.value)} />

        <label>Prénom</label>
        <input value={form.prenom} onChange={(e)=>update('prenom', e.target.value)} />

        {error && <div className="error">{String(error)}</div>}

        <button className="btn primary" disabled={loading}>
          {loading ? 'Création...' : 'Créer'}
        </button>
      </form>

      <p className="muted">
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </p>

      <div className="hint">
        <strong>Note :</strong> côté backend, l'inscription crée un <code>Patient</code> seulement si rôle = <code>PATIENT</code>.
        Pour le rôle <code>MEDECIN</code>, ton code crée un <code>User</code> simple (pas un Medecin). Si tu veux un vrai médecin,
        je te montre la petite modif dans <code>AuthService.register</code>.
      </div>
    </div>
  )
}
