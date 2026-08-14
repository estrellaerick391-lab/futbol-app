import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PartidoCard from '../components/PartidoCard';
import VideoPlayer from '../components/VideoPlayer';
import Filtros from '../components/Filtros';
import './Dashboard.css';

function Dashboard({ equipo, onLogout }) {
  const [partidos, setPartidos] = useState([]);
  const [partidosFiltrados, setPartidosFiltrados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [partidoActivo, setPartidoActivo] = useState(null);
  const [filtros, setFiltros] = useState({ dia: '', horario: '', categoria: '' });

  useEffect(() => {
    cargarPartidos();
    // eslint-disable-next-line
  }, [equipo.id]);

  const cargarPartidos = async () => {
    setCargando(true);
    setError('');
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/partidos?equipoId=${equipo.id}`);
      setPartidos(res.data);
      setPartidosFiltrados(res.data);
    } catch (err) {
      setError('No se pudieron cargar los partidos. Verificá que el servidor esté corriendo.');
    } finally {
      setCargando(false);
    }
  };

  const aplicarFiltros = (nuevosFiltros) => {
    setFiltros(nuevosFiltros);
    let resultado = [...partidos];

    if (nuevosFiltros.dia) {
      resultado = resultado.filter(
        (p) => p.dia.toLowerCase() === nuevosFiltros.dia.toLowerCase()
      );
    }
    if (nuevosFiltros.horario) {
      resultado = resultado.filter((p) => p.horario === nuevosFiltros.horario);
    }
    if (nuevosFiltros.categoria) {
      resultado = resultado.filter(
        (p) => p.categoria.toLowerCase() === nuevosFiltros.categoria.toLowerCase()
      );
    }

    setPartidosFiltrados(resultado);
  };

  const limpiarFiltros = () => {
    setFiltros({ dia: '', horario: '', categoria: '' });
    setPartidosFiltrados(partidos);
  };

  // Agrupar partidos por día
  const partidosPorDia = partidosFiltrados.reduce((acc, partido) => {
    const dia = partido.dia;
    if (!acc[dia]) acc[dia] = [];
    acc[dia].push(partido);
    return acc;
  }, {});

  const ordenDias = ['Viernes', 'Sábado', 'Domingo'];

  return (
    <div className="dashboard">
      {/* Navbar */}
      <header className="navbar">
        <div className="navbar-brand">
          <span className="navbar-ball">⚽</span>
          <span className="navbar-name">Gol EC</span>
        </div>
        <div className="navbar-equipo">
          <span className="equipo-escudo">{equipo.escudo}</span>
          <div className="equipo-info">
            <span className="equipo-nombre">{equipo.nombre}</span>
            <span className="equipo-cat">{equipo.categoria}</span>
          </div>
          <button className="logout-btn" onClick={onLogout} title="Cerrar sesión">
            🚪 Salir
          </button>
        </div>
      </header>

      {/* Hero */}
      <div className="dashboard-hero">
        <h2>
          {equipo.esEspectador
            ? <span>⚽ Todos los partidos de la semana</span>
            : <>¡Bienvenido, <span className="highlight">{equipo.escudo} {equipo.nombre}</span>!</>
          }
        </h2>
        <p>{equipo.esEspectador ? 'Revisá todos los partidos del fin de semana.' : 'Tus partidos del fin de semana están listos para verse.'}</p>
      </div>

      <main className="dashboard-main">
        {/* Filtros */}
        <Filtros
          filtros={filtros}
          onFiltrar={aplicarFiltros}
          onLimpiar={limpiarFiltros}
          partidos={partidos}
        />

        {/* Contador de resultados */}
        <div className="resultados-info">
          {cargando ? (
            <span>Cargando partidos...</span>
          ) : (
            <span>
              {partidosFiltrados.length === partidos.length
                ? `${partidos.length} partido${partidos.length !== 1 ? 's' : ''} en total`
                : `${partidosFiltrados.length} de ${partidos.length} partidos`}
            </span>
          )}
        </div>

        {/* Estado de carga / error */}
        {cargando && (
          <div className="loading-state">
            <div className="loading-spinner">⚽</div>
            <p>Cargando partidos...</p>
          </div>
        )}

        {error && (
          <div className="error-state">
            <p>⚠️ {error}</p>
            <button onClick={cargarPartidos} className="retry-btn">
              Reintentar
            </button>
          </div>
        )}

        {/* Sin partidos */}
        {!cargando && !error && partidosFiltrados.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">🔍</span>
            <h3>No se encontraron partidos</h3>
            <p>
              {Object.values(filtros).some(Boolean)
                ? 'Probá cambiando los filtros.'
                : 'Todavía no hay partidos cargados para tu equipo.'}
            </p>
            {Object.values(filtros).some(Boolean) && (
              <button onClick={limpiarFiltros} className="retry-btn">
                Ver todos los partidos
              </button>
            )}
          </div>
        )}

        {/* Partidos agrupados por día */}
        {!cargando &&
          !error &&
          ordenDias.map((dia) => {
            if (!partidosPorDia[dia]) return null;
            return (
              <section key={dia} className="dia-seccion">
                <h3 className="dia-titulo">
                  <span className="dia-badge">
                    {dia === 'Viernes' ? '🌙' : dia === 'Sábado' ? '☀️' : '🌤️'}
                    {dia}
                  </span>
                </h3>
                <div className="partidos-grid">
                  {partidosPorDia[dia].map((partido) => (
                    <PartidoCard
                      key={partido.id}
                      partido={partido}
                      esPropio={
                        !equipo.esEspectador && (
                          partido.equipoLocalId === equipo.id ||
                          partido.equipoVisitanteId === equipo.id
                        )
                      }
                      onClick={() => setPartidoActivo(partido)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
      </main>

      {/* Modal reproductor */}
      {partidoActivo && (
        <VideoPlayer
          partido={partidoActivo}
          onClose={() => setPartidoActivo(null)}
        />
      )}
    </div>
  );
}

export default Dashboard;
