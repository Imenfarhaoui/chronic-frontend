import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { http } from '../api/http'
import DoctorDashboard from './DoctorDashboard'

export default function Dashboard() {
  const { user } = useAuth()

  // Espace médecin : dashboard dédié
  if (user?.role === 'MEDECIN') {
    return <DoctorDashboard />
  }

  const [stats, setStats] = useState({
    traitementsActifs: null,
    observance: null,
    unreadMessages: null,
    alertes: null
  })
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    async function load() {
      setError(null)
      try {
        if (!user?.id) return

        // Traitements actifs
        const [ta, obs, unread, alertes] = await Promise.all([
          http.get(`/api/traitements/patient/${user.id}/actifs`),
          http.get(`/api/traitements/patient/${user.id}/observance`),
          http.get(`/api/messages/user/${user.id}/unread-count`),
          http.get(`/api/alertes/patient/${user.id}`)
        ])

        if (!alive) return
        setStats({
          traitementsActifs: ta.data?.length ?? 0,
          observance: obs.data,
          unreadMessages: unread.data,
          alertes: alertes.data?.length ?? 0
        })
      } catch (e) {
        if (!alive) return
        setError(e?.response?.data || e.message)
      }
    }
    load()
    return () => { alive = false }
  }, [user?.id])

  return (
    <div className="page">
      <h2>Dashboard</h2>

      {error && <div className="error">{toErrorText(error)}</div>}


      <div className="grid">
        <div className="tile">
          <div className="tileLabel">Traitements actifs</div>
          <div className="tileValue">{stats.traitementsActifs ?? '...'}</div>
          <Link to="/treatments">Voir</Link>
        </div>
        {(() => {
  const t = stats.traitementsActifs ?? 0
  const raw = stats.observance

  if (t === 0) return (
    <>
      <div className="tileValue">—</div>
      <div className="muted">Aucun traitement en cours</div>
    </>
  )

  const v = Number(raw)
  const percent = v <= 1 ? v * 100 : v
  const safe = Math.max(0, Math.min(100, Math.round(percent)))

  return (
    <>
      <div className="tileValue">{safe}%</div>
      <div className="muted">(calcul backend)</div>
    </>
  )
})()}

          
        
        <div className="tile">
          <div className="tileLabel">Messages non lus</div>
          <div className="tileValue">{stats.unreadMessages ?? '...'}</div>
          <Link to="/messages">Ouvrir</Link>
        </div>
        <div className="tile">
          <div className="tileLabel">Alertes</div>
          <div className="tileValue">{stats.alertes ?? '...'}</div>
          <Link to="/alerts">Voir</Link>
        </div>
      </div>

      <div className="card">
          <h3>Profil</h3>
        <div style={{ lineHeight: "1.9" }}>
          <div><b>Nom :</b> {user?.nom ?? "-"} {user?.prenom ?? ""}</div>
          <div><b>Email :</b> {user?.email ?? "-"}</div>
          <div><b>Rôle :</b> {user?.role ?? "-"}</div>
          <div><b>Statut :</b> {user?.active ? "Actif" : "Inactif"}</div>
       </div>
      </div>


      <div className="card" style={{ marginTop: 16 }}>
  <h3>À faire aujourd’hui</h3>

  <ul style={{ marginTop: 8, lineHeight: 1.9 }}>
    <li>
      Ajouter une mesure dans <b>Paramètres vitaux</b> (glycémie, tension, poids…)
    </li>
    <li>
      Vérifier les <b>Traitements</b> et marquer <b>Pris/Oublié</b>
    </li>
    <li>
      Consulter les <b>Alertes</b> si une valeur est critique
    </li>
    <li>
      Envoyer un message au médecin si nécessaire
    </li>
  </ul>

  <div className="muted" style={{ marginTop: 8 }}>
    Astuce PFE : tu peux ajouter plus tard un endpoint <code>GET /api/users/me</code> pour optimiser.
  </div>
</div>

    </div>
  )
}
