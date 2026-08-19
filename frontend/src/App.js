import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import './App.css';

function App() {
  const [equipo, setEquipo] = useState(null);

  // Persistir sesión en sessionStorage (solo para esta pestaña)
  useEffect(() => {
    const sesionGuardada = sessionStorage.getItem('futbol_sesion');
    if (sesionGuardada) {
      setEquipo(JSON.parse(sesionGuardada));
    }
  }, []);

  const handleLogin = (equipoData) => {
    setEquipo(equipoData);
    sessionStorage.setItem('futbol_sesion', JSON.stringify(equipoData));
  };

  const handleLogout = () => {
    setEquipo(null);
    sessionStorage.removeItem('futbol_sesion');
  };

  if (!equipo) {
    return <Login onLogin={handleLogin} />;
  }

  if (equipo.esAdmin) {
    return <AdminPanel equipo={equipo} onLogout={handleLogout} />;
  }

  return <Dashboard equipo={equipo} onLogout={handleLogout} />;
}

export default App;

// deploy trigger v2
