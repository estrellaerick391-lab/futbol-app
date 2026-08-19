import React, { useEffect, useState } from 'react';
import './VideoPlayer.css';

function getEmbedUrl(url) {
  if (!url) return null;
  const regexes = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?&]+)/,
    /youtube\.com\/embed\/([^?&]+)/,
  ];
  for (const regex of regexes) {
    const match = url.match(regex);
    if (match) return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
  }
  // Google Drive
  if (url.includes('drive.google.com')) return url;
  return url;
}

function esDriveUrl(url) {
  return url && url.includes('drive.google.com');
}

function urlValida(url) {
  return (
    url &&
    !url.includes('REEMPLAZAR') &&
    url.toLowerCase() !== 'por definir' &&
    url.toUpperCase() !== 'POR DEFINIRSE' &&
    url.trim() !== ''
  );
}

function VideoPlayer({ partido, onClose }) {
  // Construir lista de cámaras desde el partido
  // Soporta campo legacy `videoUrl` y nuevo campo `camaras`
  const buildCamaras = () => {
    const lista = [];

    // Nuevo campo camaras: [{ label, url }]
    if (partido.camaras && partido.camaras.length > 0) {
      partido.camaras.forEach((c) => {
        if (urlValida(c.url)) lista.push({ label: c.label, url: c.url });
      });
    }

    // Compatibilidad con campo legacy videoUrl (si no hay camaras nuevas)
    if (lista.length === 0 && urlValida(partido.videoUrl)) {
      lista.push({ label: 'Cámara 1', url: partido.videoUrl });
    }

    return lista;
  };

  const camaras = buildCamaras();
  const [camaraActiva, setCamaraActiva] = useState(0);

  const camara = camaras[camaraActiva];
  const iframeSrc = camara ? getEmbedUrl(camara.url) : null;
  const driveViewUrl = camara ? camara.url.replace('/preview', '/view') : '';

  // Cerrar con Escape
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Bloquear scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const [gLocal, gVisit] = partido.resultado
    ? partido.resultado.split('-').map((s) => s.trim())
    : ['-', '-'];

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
          <button className="player-close" onClick={onClose} aria-label="Cerrar reproductor">✕</button>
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

        {/* Selector de cámaras — solo si hay más de una */}
        {camaras.length > 1 && (
          <div className="player-camaras">
            {camaras.map((c, i) => (
              <button
                key={i}
                className={`camara-btn ${camaraActiva === i ? 'active' : ''}`}
                onClick={() => setCamaraActiva(i)}
              >
                📹 {c.label}
              </button>
            ))}
          </div>
        )}

        {/* Video */}
        <div className="player-video-wrapper">
          {camara ? (
            <>
              <iframe
                key={iframeSrc}
                src={iframeSrc}
                title={`${partido.titulo} - ${camara.label}`}
                className="player-iframe"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
              {esDriveUrl(camara.url) && (
                <div className="player-drive-mobile-hint">
                  <span>📱</span>
                  ¿No carga en móvil?{' '}
                  <a href={driveViewUrl} target="_blank" rel="noopener noreferrer">
                    Abrí en Google Drive
                  </a>
                </div>
              )}
            </>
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
