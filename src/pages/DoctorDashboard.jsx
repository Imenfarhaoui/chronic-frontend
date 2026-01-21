import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { http } from '../api/http'

function toErrorText(e) {
  if (!e) return "";
  if (typeof e === "string") return e;
  if (e?.response?.data) {
    if (typeof e.response.data === "string") return e.response.data;
    if (e.response.data?.message) return e.response.data.message;
    return JSON.stringify(e.response.data);
  }
  return e.message || JSON.stringify(e);
}


export default function DoctorDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    patients: null,
    alertesNonResolues: null,
    unreadMessages: null
  })
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    async function load() {
      setError(null)
      try {
        const [patients, alertes, unread] = await Promise.all([
          http.get('/api/patients'),
          http.get('/api/alertes/non-resolues'),
          http.get(`/api/messages/user/${user.id}/unread-count`)
        ])
        if (!alive) return
        setStats({
          patients: patients.data?.length ?? 0,
          alertesNonResolues: alertes.data?.length ?? 0,
          unreadMessages: unread.data ?? 0
        })
      } catch (e) {
        if (!alive) return
        setError(e?.response?.data || e.message)
      }
    }
    if (user?.id) load()
    return () => { alive = false }
  }, [user?.id])

  return (
    <div className="page">
      <h2>Dashboard Médecin</h2>
      {error && <div className="error">{toErrorText(error)}</div>}


      <div className="grid">
        <div className="tile">
          <div className="tileLabel">Patients</div>
          <div className="tileValue">{stats.patients ?? '...'}</div>
          <Link to="/doctor/patients">Gérer</Link>
        </div>

        <div className="tile">
          <div className="tileLabel">Alertes non résolues</div>
          <div className="tileValue">{stats.alertesNonResolues ?? '...'}</div>
          <Link to="/doctor/alerts">Voir</Link>
        </div>

        <div className="tile">
          <div className="tileLabel">Messages non lus</div>
          <div className="tileValue">{stats.unreadMessages ?? '...'}</div>
          <Link to="/messages">Ouvrir</Link>
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>Conseil PFE</h3>
        <div className="muted">
          Le workflow médecin le plus "pro" :
          <ol style={{ marginTop: 8 }}>
            <li>Aller dans <strong>Patients</strong></li>
            <li>Choisir un patient</li>
            <li>Créer un traitement + suivre les paramètres vitaux</li>
            <li>Traiter les alertes non résolues</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
