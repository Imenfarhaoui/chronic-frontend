import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { http } from '../api/http'

function toErrorText(e) {
  if (!e) return ''
  if (typeof e === 'string') return e
  if (e?.response?.data) {
    if (typeof e.response.data === 'string') return e.response.data
    if (e.response.data?.message) return e.response.data.message
    return JSON.stringify(e.response.data)
  }
  return e.message || JSON.stringify(e)
}

function formatObservance(raw) {
  if (raw == null) return '...'
  const v = Number(raw)
  if (Number.isNaN(v)) return '...'
  const percent = v <= 1 ? v * 100 : v // accepte 0..1 ou 0..100
  const safe = Math.max(0, Math.min(100, Math.round(percent)))
  return `${safe}%`
}

const FREQUENCES = [
  'UNE_FOIS_PAR_JOUR',
  'DEUX_FOIS_PAR_JOUR',
  'TROIS_FOIS_PAR_JOUR',
  'QUATRE_FOIS_PAR_JOUR',
  'TOUTES_LES_8_HEURES',
  'TOUTES_LES_12_HEURES',
  'AU_BESOIN',
  'MATIN_SOIR',
  'AVANT_REPAS',
  'APRES_REPAS',
  'HEBDOMADAIRE',
  'MENSUEL'
]

export default function DoctorPatient() {
  const { id } = useParams()
  const patientId = Number(id)
  const { user } = useAuth() // médecin connecté

  const [patient, setPatient] = useState(null)
  const [vitals, setVitals] = useState([])
  const [treatments, setTreatments] = useState([])
  const [observance, setObservance] = useState(null)
  const [error, setError] = useState(null)

  const [form, setForm] = useState({
    nomMedicament: '',
    dosage: '',
    frequence: 'UNE_FOIS_PAR_JOUR',
    heurePriseMatin: '08:00',
    heurePriseMidi: '13:00',
    heurePriseSoir: '20:00',
    dateDebut: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
    dateFin: '',
    instructions: ''
  })
  const [creating, setCreating] = useState(false)

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function load() {
    setError(null)
    try {
      const [p, v, t, o] = await Promise.all([
        http.get(`/api/patients/${patientId}`),
        http.get(`/api/parametres-vitaux/patient/${patientId}`),
        http.get(`/api/traitements/patient/${patientId}`),
        http.get(`/api/traitements/patient/${patientId}/observance`)
      ])

      setPatient(p.data)
      setVitals(v.data || [])
      setTreatments(t.data || [])
      setObservance(o.data)
    } catch (e) {
      setError(e) // ✅ garde l'objet axios
    }
  }

  useEffect(() => {
    if (patientId) load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId])

  async function createTreatment(e) {
    e.preventDefault()
    setCreating(true)
    setError(null)

    try {
      const payload = {
        patientId,
        medecinId: user?.id,

        nomMedicament: form.nomMedicament,
        dosage: form.dosage,
        frequence: form.frequence,

        // LocalTime -> "HH:mm"
        heurePriseMatin: form.heurePriseMatin || null,
        heurePriseMidi: form.heurePriseMidi || null,
        heurePriseSoir: form.heurePriseSoir || null,

        // LocalDate -> "YYYY-MM-DD"
        dateDebut: form.dateDebut,

        // IMPORTANT : jamais "" (string vide)
        dateFin: form.dateFin && form.dateFin.trim() !== '' ? form.dateFin : null,

        instructions:
          form.instructions && form.instructions.trim() !== ''
            ? form.instructions
            : null
      }

      await http.post('/api/traitements', payload)

      setForm((f) => ({
        ...f,
        nomMedicament: '',
        dosage: '',
        instructions: ''
      }))

      await load()
    } catch (e2) {
      setError(e2) // ✅ affichage propre via toErrorText
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="page">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 12,
          alignItems: 'center'
        }}
      >
        <h2>Détails patient</h2>
        <Link className="btn" to="/doctor/patients">
          ← Retour
        </Link>
      </div>

      {error && <div className="error">{toErrorText(error)}</div>}

      <div className="grid2">
        <div className="card">
          <h3>Profil</h3>
          {!patient ? (
            <div className="muted">Chargement...</div>
          ) : (
            <div className="muted">
              <div>
                <strong>
                  {patient.nom} {patient.prenom}
                </strong>{' '}
                (ID: {patient.id})
              </div>
              <div>Email: {patient.email}</div>
              <div>Téléphone: {patient.telephone || '-'}</div>
              <div>Adresse: {patient.adresse || '-'}</div>
              <div>Date naissance: {patient.dateNaissance || '-'}</div>
              <div>Sexe: {patient.sexe || '-'}</div>
            </div>
          )}

          <hr />

          <h3>Observance traitements</h3>
          <div className="tileValue" style={{ fontSize: 32 }}>
            {formatObservance(observance)}
          </div>
          <div className="muted">(calcul backend)</div>
        </div>

        <form className="card" onSubmit={createTreatment}>
          <h3>Créer un traitement</h3>

          <label>Médicament</label>
          <input
            value={form.nomMedicament}
            onChange={(e) => update('nomMedicament', e.target.value)}
            required
          />

          <label>Dosage</label>
          <input
            value={form.dosage}
            onChange={(e) => update('dosage', e.target.value)}
            placeholder="ex: 500mg"
            required
          />

          <label>Fréquence</label>
          <select
            value={form.frequence}
            onChange={(e) => update('frequence', e.target.value)}
          >
            {FREQUENCES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <div className="grid3">
            <div>
              <label>Heure matin</label>
              <input
                type="time"
                value={form.heurePriseMatin}
                onChange={(e) => update('heurePriseMatin', e.target.value)}
              />
            </div>
            <div>
              <label>Heure midi</label>
              <input
                type="time"
                value={form.heurePriseMidi}
                onChange={(e) => update('heurePriseMidi', e.target.value)}
              />
            </div>
            <div>
              <label>Heure soir</label>
              <input
                type="time"
                value={form.heurePriseSoir}
                onChange={(e) => update('heurePriseSoir', e.target.value)}
              />
            </div>
          </div>

          <div className="grid2">
            <div>
              <label>Date début</label>
              <input
                type="date"
                value={form.dateDebut}
                onChange={(e) => update('dateDebut', e.target.value)}
                required
              />
            </div>
            <div>
              <label>Date fin (optionnel)</label>
              <input
                type="date"
                value={form.dateFin}
                onChange={(e) => update('dateFin', e.target.value)}
              />
            </div>
          </div>

          <label>Instructions (optionnel)</label>
          <textarea
            value={form.instructions}
            onChange={(e) => update('instructions', e.target.value)}
          />

          <button className="btn primary" disabled={creating || !user?.id}>
            {creating ? 'Création...' : 'Créer'}
          </button>

          <div className="hint" style={{ marginTop: 10 }}>
            Le backend attend exactement <code>CreateTraitementRequest</code>{' '}
            (patientId, medecinId, frequence, heures, dates...).
          </div>
        </form>
      </div>

      <div className="grid2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>Paramètres vitaux</h3>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Valeur</th>
                  <th>Unité</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {vitals.map((v) => (
                  <tr key={v.id}>
                    <td>{v.type}</td>
                    <td>{v.valeur}</td>
                    <td>{v.unite}</td>
                    <td>{String(v.dateMesure || '').replace('T', ' ').slice(0, 16)}</td>
                  </tr>
                ))}
                {vitals.length === 0 && (
                  <tr>
                    <td colSpan={4} className="muted">
                      Aucun paramètre vital.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3>Traitements</h3>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  <th>Médicament</th>
                  <th>Dosage</th>
                  <th>Fréquence</th>
                  <th>Début</th>
                  <th>Fin</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {treatments.map((t) => (
                  <tr key={t.id}>
                    <td>{t.nomMedicament}</td>
                    <td>{t.dosage}</td>
                    <td>{t.frequence}</td>
                    <td>{t.dateDebut}</td>
                    <td>{t.dateFin || '-'}</td>
                    <td>{t.statut}</td>
                  </tr>
                ))}
                {treatments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="muted">
                      Aucun traitement.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
