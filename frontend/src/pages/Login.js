import React, { useState } from 'react';
import axios from 'axios';
import './Login.css';

function Login({ onLogin }) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mostrarPass, setMostrarPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const res = await axios.post(`${process.env.REACT_APP_API_URL}/api/login`, {
        usuario: usuario.trim(),
        password: password.trim(),
      });
      onLogin(res.data.equipo);
    } catch (err) {
      setError(
        err.response?.data?.error || 'Error al conectar con el servidor'
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="login-bg">
      <div className="login-overlay" />

      <div className="login-container">
        {/* Logo / Header */}
        <div className="login-header">
          <div className="login-ball">⚽</div>
          <h1 className="login-title">Gol EC</h1>
          <p className="login-subtitle">Tus partidos siempre disponibles</p>
        </div>

        {/* Formulario */}
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="usuario">Nombre de equipo</label>
            <input
              id="usuario"
              type="text"
              placeholder="ej: tigres"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={mostrarPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="toggle-pass"
                onClick={() => setMostrarPass(!mostrarPass)}
                aria-label={mostrarPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {mostrarPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {error && (
            <div className="login-error" role="alert">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            className="login-btn"
            disabled={cargando || !usuario || !password}
          >
            {cargando ? (
              <span className="spinner">⏳ Ingresando...</span>
            ) : (
              'Ingresar al vestuario'
            )}
          </button>
        </form>

        <p className="login-footer">
          ¿Problemas para ingresar? Contactá al administrador.
        </p>
      </div>
    </div>
  );
}

export default Login;
