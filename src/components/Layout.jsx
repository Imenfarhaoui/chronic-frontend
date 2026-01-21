import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const role = user?.role

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <div className="brand">Chronic Platform</div>
          <div className="subtitle">
            Connecté : {user?.email} • rôle : {user?.role}
          </div>
        </div>
        <button className="btn" onClick={logout}>Se déconnecter</button>
      </header>

      <div className="content">
        <nav className="sidebar">
          <NavLink to="/dashboard" className={({isActive})=> isActive ? 'nav active' : 'nav'}>Dashboard</NavLink>

          {role === 'PATIENT' && (
            <>
              <NavLink to="/vitals" className={({isActive})=> isActive ? 'nav active' : 'nav'}>Paramètres vitaux</NavLink>
              <NavLink to="/treatments" className={({isActive})=> isActive ? 'nav active' : 'nav'}>Traitements</NavLink>
              <NavLink to="/alerts" className={({isActive})=> isActive ? 'nav active' : 'nav'}>Alertes</NavLink>
              <NavLink to="/messages" className={({isActive})=> isActive ? 'nav active' : 'nav'}>Messages</NavLink>
            </>
          )}

          {role === 'MEDECIN' && (
            <>
              <div className="navSection">Espace Médecin</div>
              <NavLink to="/doctor/patients" className={({isActive})=> isActive ? 'nav active' : 'nav'}>Patients</NavLink>
              <NavLink to="/doctor/alerts" className={({isActive})=> isActive ? 'nav active' : 'nav'}>Alertes (non résolues)</NavLink>
              <NavLink to="/messages" className={({isActive})=> isActive ? 'nav active' : 'nav'}>Messages</NavLink>
            </>
          )}
        </nav>

        <main className="main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
