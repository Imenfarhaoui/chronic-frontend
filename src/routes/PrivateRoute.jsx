import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function PrivateRoute() {
  const { loading, isAuthenticated } = useAuth()

  if (loading) return <div className="page"><p>Chargement...</p></div>
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Outlet />
}
