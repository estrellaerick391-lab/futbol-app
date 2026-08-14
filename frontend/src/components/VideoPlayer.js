import React, { useEffect, useState } from 'react';
import './VideoPlayer.css';

function VideoPlayer({ partido, onClose }) {
  const [esMobile, setEsMobile] = useState(false);

  // Detectar móvil
  useEffect(() => {
    setEsMobile(/Android|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(navigator.userAgent));
  }, []);

  // Cerrar con Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Bloquear scroll del body mientras el modal está abierto
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const [gLocal, gVisit] = partido.resultado
    ? partido.resultado.split('-').map((s) => s.trim())
    : ['-', '-'];

  const videoDisponible =
    partido.videoUrl &&
    !partido.videoUrl.includes('REEMPLAZAR') &&
    partido.videoUrl.toLowerCase() !== 'por definir' &&
    partido.videoUrl.toUpperCase() !== 'POR DEFINIRSE';

  // Convertir URL de preview a URL de vista normal para móvil
  const videoUrlMobile = partido.videoUrl
    ? partido.videoUrl.replace('/preview', '/view')
    : '';

  return (
    <div
      className="player-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Reproduciendo: ${partido.titulo}`}
    >
      <div className="player-container" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="player-header">
          <div className="player-info">
            <h2 className="player-titulo">{partido.titulo}</h2>
            <div className="player-meta">
              <span>📅 {partido.dia} {partido.fecha}</span>
              <span>🕐 {partido.horario} hs</span>
              <span>🏆 {partido.categoria}</span>
              <span>⏱ {partido.duracion}</span>
            </div>
          </div>
          <button
            className="player-close"
            onClick={onClose}
            aria-label="Cerrar reproductor"
          >
            ✕
          </button>
        </div>

        {/* Marcador */}
        <div className="player-marcador">
          <div className="pm-equipo">
            <span className="pm-nombre">{partido.equipoLocal}</span>
            <span className="pm-gol">{gLocal}</span>
          </div>
          <span className="pm-guion">-</span>
          <div className="pm-equipo visitante">
            <span className="pm-gol">{gVisit}</span>
            <span className="pm-nombre">{partido.equipoVisitante}</span>
          </div>
        </div>

        {/* Video */}
        <div className="player-video-wrapper">
          {videoDisponible ? (
            esMobile ? (
              // En móvil: botón para abrir en Google Drive directamente
              <div className="player-mobile-video">
                <span className="player-mobile-icon">▶️</span>
                <p>Para ver el video en tu dispositivo, abrilo en Google Drive</p>
                <a
                  href={videoUrlMobile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ver-video"
                >
                  Ver video en Google Drive
                </a>
                <small>Se abrirá en una nueva pestaña</small>
              </div>
            ) : (
              <iframe
                src={partido.videoUrl}
                title={partido.titulo}
                className="player-iframe"
                allow="autoplay"
                allowFullScreen
              />
            )
          ) : (
            <div className="player-no-video">
              <span>🎬</span>
              <p>Video no disponible aún</p>
              <small>El administrador debe cargar el enlace de Google Drive</small>
            </div>
          )}
        </div>

        <p className="player-hint">
          {esMobile ? 'Tocá fuera para cerrar' : 'Presioná ESC o hacé clic afuera para cerrar'}
        </p>
      </div>
    </div>
  );
}

export default VideoPlayer;
