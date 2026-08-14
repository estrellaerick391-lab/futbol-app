import React from 'react';
import './PartidoCard.css';

function PartidoCard({ partido, esPropio, onClick }) {
  const [gLocal, gVisit] = partido.resultado
    ? partido.resultado.split('-').map((s) => s.trim())
    : ['-', '-'];

  return (
    <div
      className={`partido-card ${esPropio ? 'es-propio' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label={`Ver partido ${partido.titulo}`}
    >
      {esPropio && <div className="propio-badge">Tu partido</div>}

      {/* Encabezado con horario y categoría */}
      <div className="card-meta">
        <span className="card-horario">🕐 {partido.horario} hs</span>
        <span className="card-categoria">{partido.categoria}</span>
      </div>

      {/* Marcador principal */}
      <div className="card-marcador">
        <div className="equipo-marcador local">
          <span className="equipo-marcador-nombre">{partido.equipoLocal}</span>
          <span className="gol">{gLocal}</span>
        </div>

        <div className="vs-separador">VS</div>

        <div className="equipo-marcador visitante">
          <span className="gol">{gVisit}</span>
          <span className="equipo-marcador-nombre">{partido.equipoVisitante}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="card-footer">
        <span className="card-duracion">⏱ {partido.duracion}</span>
        <button className="card-play-btn" aria-label="Reproducir video">
          ▶ Ver partido
        </button>
      </div>
    </div>
  );
}

export default PartidoCard;
