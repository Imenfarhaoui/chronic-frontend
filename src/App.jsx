import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import VitalParams from './pages/VitalParams.jsx'
import Treatments from './pages/Treatments.jsx'
import Alerts from './pages/Alerts.jsx'
import Messages from './pages/Messages.jsx'
import PrivateRoute from './routes/PrivateRoute.jsx'
import RoleRoute from './routes/RoleRoute.jsx'
import DoctorPatients from './pages/DoctorPatients.jsx'
import DoctorPatient from './pages/DoctorPatient.jsx'
import DoctorAlerts from './pages/DoctorAlerts.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<PrivateRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/messages" element={<Messages />} />

          {/* Espace Patient */}
          <Route element={<RoleRoute allow={["PATIENT"]} />}>
            <Route path="/vitals" element={<VitalParams />} />
            <Route path="/treatments" element={<Treatments />} />
            <Route path="/alerts" element={<Alerts />} />
          </Route>

          {/* Espace Médecin */}
          <Route element={<RoleRoute allow={["MEDECIN"]} />}>
            <Route path="/doctor/patients" element={<DoctorPatients />} />
            <Route path="/doctor/patients/:id" element={<DoctorPatient />} />
            <Route path="/doctor/alerts" element={<DoctorAlerts />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
