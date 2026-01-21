import React, { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { http } from '../api/http'

const TYPES = [
  'GLYCEMIE_ELEVEE','GLYCEMIE_BASSE','TENSION_ELEVEE','TENSION_BASSE','POIDS_ANORMAL',
  'FC_ELEVEE','FC_BASSE','TEMPERATURE_ELEVEE','SATURATION_BASSE','OUBLI_MEDICAMENT','RENDEZ_VOUS','AUTRE'
]

export default function Alerts() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ type: 'AUTRE', message: '', actionRecommandee: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function load() {
    setError(null)
    try {
      const { data } = await http.get(`/api/alertes/patient/${user.id}`)
      setItems(data || [])
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  useEffect(() => {
    if (user?.id) load()
  }, [user?.id])

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function create(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await http.post(`/api/alertes/patient/${user.id}`, {
        type: form.type,
        message: form.message,
        actionRecommandee: form.actionRecommandee || null
      })
      setForm({ type: 'AUTRE', message: '', actionRecommandee: '' })
      await load()
    } catch (e2) {
      setError(e2?.response?.data || e2.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <h2>Alertes</h2>
      {error && <div className="error">{String(error)}</div>}

      <form className="card" onSubmit={create}>
        <h3>Créer une alerte manuelle</h3>
        <label>Type</label>
        <select value={form.type} onChange={(e)=>update('type', e.target.value)}>
          {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <label>Message</label>
        <textarea value={form.message} onChange={(e)=>update('message', e.target.value)} placeholder="Décris le problème..." />
        <label>Action recommandée (optionnel)</label>
        <input value={form.actionRecommandee} onChange={(e)=>update('actionRecommandee', e.target.value)} />

        <button className="btn primary" disabled={loading}>
          {loading ? 'Création...' : 'Créer'}
        </button>
      </form>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>Mes alertes</h3>
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Message</th>
                <th>Statut</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {items.map(a => (
                <tr key={a.id}>
                  <td>{a.type}</td>
                  <td>{a.message}</td>
                  <td>{a.statut}</td>
                  <td>{a.dateCreation?.replace('T',' ').slice(0,16)}</td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={4} className="muted">Aucune alerte.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
