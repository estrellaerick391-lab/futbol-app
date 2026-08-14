import React, { useEffect } from 'react';
import './VideoPlayer.css';

// Detecta si la URL es de YouTube y extrae el ID del video
function getYoutubeEmbedUrl(url) {
  if (!url) return null;
  // Formatos soportados:
  // https://www.youtube.com/watch?v=ID
  // https://youtu.be/ID
  // https://www.youtube.com/embed/ID
  const regexes = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?&]+)/,
    /youtube\.com\/embed\/([^?&]+)/,
  ];
  for (const regex of regexes) {
    const match = url.match(regex);
    if (match) return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
  }
  return null;
}

function VideoPlayer({ partido, onClose }) {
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

  // Determinar fuente del video
  const youtubeEmbedUrl = videoDisponible ? getYoutubeEmbedUrl(partido.videoUrl) : null;
  const esYoutube = !!youtubeEmbedUrl;
  const esGoogleDrive = videoDisponible && partido.videoUrl.includes('drive.google.com');

  // URL final para el iframe
  const iframeSrc = esYoutube ? youtubeEmbedUrl : partido.videoUrl;

  // URL para abrir Drive en nueva pestaña (fallback móvil con Drive)
  const driveViewUrl = partido.videoUrl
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
            // YouTube: funciona perfecto en desktop y móvil
            esYoutube ? (
              <iframe
                src={iframeSrc}
                title={partido.titulo}
                className="player-iframe"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : esGoogleDrive ? (
              // Google Drive: iframe normal (funciona en desktop)
              // En móvil se avisa que es mejor YouTube
              <>
                <iframe
                  src={iframeSrc}
                  title={partido.titulo}
                  className="player-iframe"
                  allow="autoplay"
                  allowFullScreen
                />
                <div className="player-drive-mobile-hint">
                  <span>📱</span>
                  ¿No carga en móvil?{' '}
                  <a href={driveViewUrl} target="_blank" rel="noopener noreferrer">
                    Abrí en Google Drive
                  </a>
                </div>
              </>
            ) : (
              <iframe
                src={iframeSrc}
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
              <small>El administrador debe cargar el enlace del video</small>
            </div>
          )}
        </div>

        <p className="player-hint">Presioná ESC o tocá afuera para cerrar</p>
      </div>
    </div>
  );
}

export default VideoPlayer;
