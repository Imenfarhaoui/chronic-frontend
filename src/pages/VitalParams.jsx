import React, { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { http } from '../api/http'

const TYPES = [
  'GLYCEMIE',
  'TENSION',
  'POIDS',
  'FREQUENCE_CARDIAQUE',
  'TEMPERATURE',
  'SATURATION_O2',
  'AUTRE'
]

export default function VitalParams() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [form, setForm] = useState({
    type: 'GLYCEMIE',
    valeur: '',
    unite: '',
    sourceMesure: 'MANUEL',
    remarques: ''
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function load() {
    setError(null)
    try {
      const { data } = await http.get(`/api/parametres-vitaux/patient/${user.id}`)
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
      const payload = {
        type: form.type,
        valeur: Number(form.valeur),
        unite: form.unite || null,
        sourceMesure: form.sourceMesure || null,
        remarques: form.remarques || null
      }
      await http.post(`/api/parametres-vitaux/patient/${user.id}`, payload)
      setForm((f) => ({ ...f, valeur: '', remarques: '' }))
      await load()
    } catch (e2) {
      setError(e2?.response?.data || e2.message)
    } finally {
      setLoading(false)
    }
  }

  async function remove(id) {
    if (!confirm('Supprimer cette mesure ?')) return
    try {
      await http.delete(`/api/parametres-vitaux/${id}`)
      await load()
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  return (
    <div className="page">
      <h2>Paramètres vitaux</h2>

      <form className="card" onSubmit={create}>
        <h3>Ajouter une mesure</h3>

        <div className="row">
          <div>
            <label>Type</label>
            <select value={form.type} onChange={(e)=>update('type', e.target.value)}>
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label>Valeur (nombre)</label>
            <input value={form.valeur} onChange={(e)=>update('valeur', e.target.value)} placeholder="ex: 5.6" />
          </div>
          <div>
            <label>Unité</label>
            <input value={form.unite} onChange={(e)=>update('unite', e.target.value)} placeholder="mmol/L, kg..." />
          </div>
        </div>

        <label>Remarques</label>
        <textarea value={form.remarques} onChange={(e)=>update('remarques', e.target.value)} />

        {error && <div className="error">{toErrorText(error)}</div>}


        <button className="btn primary" disabled={loading}>
          {loading ? 'Ajout...' : 'Ajouter'}
        </button>
      </form>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>Historique</h3>
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Valeur</th>
                <th>Unité</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  <td>{it.type}</td>
                  <td>{it.valeur}</td>
                  <td>{it.unite}</td>
                  <td>{it.dateMesure?.replace('T',' ').slice(0,16)}</td>
                  <td><button className="btn" onClick={()=>remove(it.id)}>Supprimer</button></td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={5} className="muted">Aucune mesure.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
