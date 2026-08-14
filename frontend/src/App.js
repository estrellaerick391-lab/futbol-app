import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import './App.css';

function App() {
  const [equipo, setEquipo] = useState(null);

  // Persistir sesión en localStorage
  useEffect(() => {
    const sesionGuardada = localStorage.getItem('futbol_sesion');
    if (sesionGuardada) {
      setEquipo(JSON.parse(sesionGuardada));
    }
  }, []);

  const handleLogin = (equipoData) => {
    setEquipo(equipoData);
    localStorage.setItem('futbol_sesion', JSON.stringify(equipoData));
  };

  const handleLogout = () => {
    setEquipo(null);
    localStorage.removeItem('futbol_sesion');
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
