import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

/**
 * Protège une branche de routes par rôle.
 * Exemple: <Route element={<RoleRoute allow={["MEDECIN"]} />}> ...
 */
export default function RoleRoute({ allow = [] }) {
  const { loading, isAuthenticated, user } = useAuth()

  if (loading) return <div className="page">Chargement...</div>
  if (!isAuthenticated) return <Navigate to="/login" replace />

  const role = user?.role
  if (allow.length && !allow.includes(role)) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
