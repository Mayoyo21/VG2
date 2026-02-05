import React from 'react'
import { CMSProvider, useCMS } from './context/CMSContext'
import AdminDashboard from './components/admin/AdminDashboard'
import ClientDashboard from './components/client/ClientDashboard'
import './index.css'
import LandingPage from './components/LandingPage'

const AppContent = () => {
  const { user, role, logout } = useCMS();

  if (!user) {
    return <LandingPage />;
  }

  return (
    <div className="app-container">
      {role === 'admin' ? <AdminDashboard /> : (role === 'client' ? <ClientDashboard /> : <LandingPage />)}
    </div>
  );
}

function App() {
  return (
    <CMSProvider>
      <AppContent />
    </CMSProvider>
  )
}

export default App
