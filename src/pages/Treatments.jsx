import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { http } from "../api/http";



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

function normalizeList(data) {
  // ✅ cas normal: backend renvoie un tableau
  if (Array.isArray(data)) return data;

  // ✅ cas pagination Spring Data: { content: [...] }
  if (data && Array.isArray(data.content)) return data.content;

  // ✅ autre wrapper possible: { data: [...] }
  if (data && Array.isArray(data.data)) return data.data;

  return [];
}

export default function Treatments() {
  const { user } = useAuth();

  const [traitements, setTraitements] = useState([]);
  const [rappels, setRappels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ✅ Debug visible
  const [debugT, setDebugT] = useState(null);
  const [debugR, setDebugR] = useState(null);

  const patientId = useMemo(() => (user?.id ? Number(user.id) : null), [user?.id]);

  async function load() {
    if (!patientId) return;

    setLoading(true);
    setError(null);

    try {
      const [tRes, rRes] = await Promise.all([
        http.get(`/api/traitements/patient/${patientId}`),
        http.get(`/api/traitements/patient/${patientId}/rappels/du-jour`),
      ]);

      setDebugT(tRes.data);
      setDebugR(rRes.data);

      const tList = normalizeList(tRes.data);
      const rList = normalizeList(rRes.data);

      setTraitements(tList);
      setRappels(rList);
    } catch (e) {
      setError(toErrorText(e));
      setTraitements([]);
      setRappels([]);
      setDebugT(null);
      setDebugR(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId]);

  async function markPris(id) {
    setError(null);
    try {
      await http.put(`/api/traitements/rappels/${id}/pris`);
      await load();
    } catch (e) {
      setError(toErrorText(e));
    }
  }

  async function markOublie(id) {
    setError(null);
    try {
      await http.put(`/api/traitements/rappels/${id}/oubli`);
      await load();
    } catch (e) {
      setError(toErrorText(e));
    }
  }

  if (!user) {
    return (
      <div className="page">
        <h2>Traitements</h2>
        <div className="muted">Chargement utilisateur...</div>
      </div>
    );
  }

  if (user?.role && user.role !== "PATIENT") {
    return (
      <div className="page">
        <h2>Traitements</h2>
        <div className="error">
          Cet écran est réservé au patient. (role actuel: {String(user.role)})
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h2>Traitements</h2>

      {loading && <div className="muted">Chargement...</div>}
      {error && <div className="error">{error}</div>}

      <div className="grid2">
        <div className="card">
          <h3>Rappels d'aujourd'hui</h3>

          {rappels.length === 0 && <div className="muted">Aucun rappel pour aujourd'hui.</div>}

          {rappels.map((r) => (
            <div key={r.id} className="line">
              <div>
                <div>
                  <strong>{r.nomMedicament}</strong> — {r.dosage}
                </div>
                <div className="muted">
                  {r.dateRappel} • {r.heureRappel} • statut: {r.statut}
                  {r.enRetard ? " • EN RETARD" : ""}
                </div>
              </div>
              <div className="actions">
                <button className="btn" onClick={() => markPris(r.id)}>Pris</button>
                <button className="btn" onClick={() => markOublie(r.id)}>Oublié</button>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h3>Liste des traitements</h3>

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
                {traitements.map((t) => (
                  <tr key={t.id}>
                    <td>{t.nomMedicament}</td>
                    <td>{t.dosage}</td>
                    <td>{t.frequence}</td>
                    <td>{t.dateDebut}</td>
                    <td>{t.dateFin || "-"}</td>
                    <td>{t.statut}</td>
                  </tr>
                ))}
                {traitements.length === 0 && (
                  <tr>
                    <td colSpan={6} className="muted">Aucun traitement.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          
        </div>
      </div>
    </div>
  );
}
