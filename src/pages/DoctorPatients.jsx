import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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


export default function DoctorPatients() {
  const [patients, setPatients] = useState([])
  const [error, setError] = useState(null)

  async function load() {
    setError(null)
    try {
      const { data } = await http.get('/api/patients')
      setPatients(data || [])
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  useEffect(() => { load() }, [])

  return (
    <div className="page">
      <h2>Patients</h2>
      {error && <div className="error">{toErrorText(error)}</div>}


      <div className="card">
        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.nom} {p.prenom}</td>
                  <td>{p.email}</td>
                  <td>{p.telephone || '-'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Link className="btn" to={`/doctor/patients/${p.id}`}>Détails</Link>
                  </td>
                </tr>
              ))}
              {patients.length === 0 && (
                <tr><td colSpan={5} className="muted">Aucun patient.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
