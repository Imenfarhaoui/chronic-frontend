import React, { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { http } from '../api/http'

export default function Messages() {
  const { user } = useAuth()
  const [conversations, setConversations] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [messages, setMessages] = useState([])
  const [medecins, setMedecins] = useState([])
  const [patients, setPatients] = useState([])
  const [newReceiverId, setNewReceiverId] = useState('')
  const [text, setText] = useState('')
  const [error, setError] = useState(null)

  const selectedConv = useMemo(
    () => conversations.find(c => String(c.interlocutorId) === String(selectedId)),
    [conversations, selectedId]
  )

  async function loadConversations() {
    setError(null)
    try {
      const { data } = await http.get(`/api/messages/user/${user.id}/conversations`)
      setConversations(data || [])
      if (!selectedId && data?.length) {
        setSelectedId(data[0].interlocutorId)
        setMessages(data[0].messages || [])
      }
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  async function loadConversation(interlocutorId) {
    setError(null)
    try {
      const { data } = await http.get(`/api/messages/conversation/${user.id}/${interlocutorId}`)
      setMessages(data || [])
      // refresh counts
      await loadConversations()
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  async function loadTargets() {
    try {
      if (user?.role === 'MEDECIN') {
        const { data } = await http.get('/api/patients')
        setPatients(data || [])
      } else {
        const { data } = await http.get('/api/medecins')
        setMedecins(data || [])
      }
    } catch {
      // optionnel
    }
  }

  useEffect(() => {
    if (!user?.id) return
    loadConversations()
    loadTargets()
  }, [user?.id])

  async function send(receiverId) {
    if (!receiverId) return
    if (!text.trim()) return
    setError(null)
    try {
      await http.post(`/api/messages/send/${user.id}`, {
        receiverId: Number(receiverId),
        contenu: text,
        pieceJointeUrl: null,
        type: 'TEXTE'
      })
      setText('')
      await loadConversation(receiverId)
    } catch (e) {
      setError(e?.response?.data || e.message)
    }
  }

  return (
    <div className="page">
      <h2>Messages</h2>
      {error && <div className="error">{String(error)}</div>}

      <div className="grid2">
        <div className="card">
          <h3>Conversations</h3>

          <div className="muted" style={{ marginBottom: 8 }}>Clique sur un interlocuteur.</div>

          {conversations.map(c => (
            <button
              key={c.interlocutorId}
              className={String(selectedId) === String(c.interlocutorId) ? 'listItem active' : 'listItem'}
              onClick={() => {
                setSelectedId(c.interlocutorId)
                loadConversation(c.interlocutorId)
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div><strong>{c.interlocutorName}</strong></div>
                  <div className="muted">{c.lastMessage}</div>
                </div>
                <div className="badge">{c.unreadCount}</div>
              </div>
            </button>
          ))}

          {conversations.length === 0 && (
            <div className="muted">Aucune conversation.</div>
          )}

          <hr />

          <h4>Nouveau message</h4>
          <select value={newReceiverId} onChange={(e)=>setNewReceiverId(e.target.value)}>
            {user?.role === 'MEDECIN' ? (
              <>
                <option value="">-- Choisir un patient --</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.nom} {p.prenom} (ID: {p.id})
                  </option>
                ))}
              </>
            ) : (
              <>
                <option value="">-- Choisir un médecin --</option>
                {medecins.map(m => (
                  <option key={m.id} value={m.id}>
                    Dr. {m.nom} {m.prenom} ({m.specialite || 'Spécialité ?'})
                  </option>
                ))}
              </>
            )}
          </select>
          <button className="btn" style={{ marginTop: 8 }} onClick={() => {
            if (!newReceiverId) return
            setSelectedId(newReceiverId)
            loadConversation(newReceiverId)
          }}>
            Ouvrir
          </button>
        </div>

        <div className="card">
          <h3>
            Discussion
            {selectedConv ? ` • ${selectedConv.interlocutorName}` : ''}
          </h3>

          <div className="chat">
            {messages.map(m => (
              <div key={m.id} className={m.senderId === user.id ? 'bubble me' : 'bubble'}>
                <div className="muted" style={{ fontSize: 12 }}>
                  {m.senderId === user.id ? 'Moi' : (m.senderName || 'Interlocuteur')} • {String(m.dateEnvoi || '').replace('T',' ').slice(0,16)}
                </div>
                <div>{m.contenu}</div>
              </div>
            ))}
            {messages.length === 0 && <div className="muted">Aucun message.</div>}
          </div>

          <div className="row" style={{ marginTop: 12 }}>
            <input value={text} onChange={(e)=>setText(e.target.value)} placeholder="Écrire un message..." />
            <button className="btn primary" onClick={() => send(selectedId || newReceiverId)}>
              Envoyer
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
