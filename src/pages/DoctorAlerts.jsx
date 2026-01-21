import React, { useEffect, useState } from 'react'
import { http } from '../api/http'

const STATUTS = ['NOUVELLE', 'VUE', 'EN_COURS', 'RESOLUE']

export default function DoctorAlerts() {
  const [items, setItems] = useState([])
  const [error, setError] = useState(null)
  const [notes, setNotes] = useState({})

  async function load() {
    setError(null)
    try {
      const { data } = await http.get('/api/alertes/non-resolues')
      setItems(data || [])
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  useEffect(() => { load() }, [])

  async function markVue(id) {
    try {
      await http.put(`/api/alertes/${id}/vue`)
      await load()
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  async function markResolue(id) {
    try {
      const n = notes[id] || ''
      const params = n ? `?notes=${encodeURIComponent(n)}` : ''
      await http.put(`/api/alertes/${id}/resolue${params}`)
      await load()
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  async function updateStatut(id, statut) {
    try {
      const n = notes[id] || ''
      const params = new URLSearchParams()
      params.set('statut', statut)
      if (n) params.set('notesMedecin', n)
      await http.put(`/api/alertes/${id}/statut?${params.toString()}`)
      await load()
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  return (
    <div className="page">
      <h2>Alertes non résolues</h2>
      {error && <div className="error">{String(error)}</div>}

      <div className="card">
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Type</th>
                <th>Message</th>
                <th>Statut</th>
                <th>Notes</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map(a => (
                <tr key={a.id}>
                  <td>{a.id}</td>
                  <td>{a.patient?.nom ? `${a.patient.nom} ${a.patient.prenom}` : (a.patientId || '-') }</td>
                  <td>{a.type}</td>
                  <td>{a.message}</td>
                  <td>
                    <select value={a.statut} onChange={(e)=>updateStatut(a.id, e.target.value)}>
                      {STATUTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td style={{ minWidth: 220 }}>
                    <input
                      value={notes[a.id] ?? ''}
                      onChange={(e)=>setNotes((n)=>({ ...n, [a.id]: e.target.value }))}
                      placeholder="notes médecin..."
                    />
                  </td>
                  <td>{String(a.dateCreation || '').replace('T',' ').slice(0,16)}</td>
                  <td style={{ whiteSpace: 'nowrap', textAlign: 'right' }}>
                    <button className="btn" onClick={()=>markVue(a.id)}>Vue</button>
                    <button className="btn primary" onClick={()=>markResolue(a.id)} style={{ marginLeft: 8 }}>Résolue</button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={8} className="muted">Aucune alerte non résolue.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
