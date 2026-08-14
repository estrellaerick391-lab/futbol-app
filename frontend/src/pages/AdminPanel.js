import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdminPanel.css';

const API = `${process.env.REACT_APP_API_URL}/api`;

const partidoVacio = {
  titulo: '',
  equipoLocal: '',
  equipoVisitante: '',
  equipoLocalId: '',
  equipoVisitanteId: '',
  resultado: '',
  fecha: '',
  dia: '',
  horario: '',
  categoria: 'Primera División',
  duracion: '60 min',
  videoUrl: '',
  equiposInvolucrados: [],
};

function AdminPanel({ equipo, onLogout }) {
  const [partidos, setPartidos] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [tab, setTab] = useState('partidos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(partidoVacio);
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    cargarTodo();
  }, []);

  const cargarTodo = async () => {
    setCargando(true);
    try {
      const [pRes, eRes] = await Promise.all([
        axios.get(`${API}/partidos?equipoId=99`),
        axios.get(`${API}/equipos`),
      ]);
      setPartidos(pRes.data);
      setEquipos(eRes.data);
    } catch {
      setMensaje('❌ Error al cargar datos');
    } finally {
      setCargando(false);
    }
  };

  const mostrarMensaje = (msg) => {
    setMensaje(msg);
    setTimeout(() => setMensaje(''), 3000);
  };

  // ── Manejo del formulario de partido ──
  const abrirNuevo = () => {
    setForm(partidoVacio);
    setEditandoId(null);
    setModalAbierto(true);
  };

  const abrirEditar = (partido) => {
    setForm({ ...partido });
    setEditandoId(partido.id);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setForm(partidoVacio);
    setEditandoId(null);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    // Auto-completar datos del partido cuando cambian los equipos
    if (name === 'equipoLocalId' || name === 'equipoVisitanteId') {
      const localId = name === 'equipoLocalId' ? parseInt(value) : parseInt(form.equipoLocalId);
      const visitId = name === 'equipoVisitanteId' ? parseInt(value) : parseInt(form.equipoVisitanteId);
      const local = equipos.find((e) => e.id === localId);
      const visit = equipos.find((e) => e.id === visitId);

      setForm((prev) => ({
        ...prev,
        [name]: value,
        equipoLocal: name === 'equipoLocalId' ? (local?.nombre || '') : prev.equipoLocal,
        equipoVisitante: name === 'equipoVisitanteId' ? (visit?.nombre || '') : prev.equipoVisitante,
        titulo: `${name === 'equipoLocalId' ? (local?.nombre || '') : prev.equipoLocal} vs ${name === 'equipoVisitanteId' ? (visit?.nombre || '') : prev.equipoVisitante}`,
        equiposInvolucrados: [localId, visitId].filter(Boolean),
      }));
    }
  };

  const handleDiaFecha = (e) => {
    const fecha = e.target.value;
    const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const dia = dias[new Date(fecha + 'T12:00:00').getDay()];
    setForm((prev) => ({ ...prev, fecha, dia }));
  };

  const guardarPartido = async () => {
    if (!form.equipoLocalId || !form.equipoVisitanteId || !form.fecha || !form.horario || !form.videoUrl) {
      mostrarMensaje('⚠️ Completá todos los campos obligatorios');
      return;
    }
    try {
      if (editandoId) {
        await axios.put(`${API}/partidos/${editandoId}`, form);
        mostrarMensaje('✅ Partido actualizado');
      } else {
        await axios.post(`${API}/partidos`, form);
        mostrarMensaje('✅ Partido agregado');
      }
      cerrarModal();
      cargarTodo();
    } catch {
      mostrarMensaje('❌ Error al guardar partido');
    }
  };

  const eliminarPartido = async (id) => {
    if (!window.confirm('¿Eliminar este partido?')) return;
    try {
      await axios.delete(`${API}/partidos/${id}`);
      mostrarMensaje('✅ Partido eliminado');
      cargarTodo();
    } catch {
      mostrarMensaje('❌ Error al eliminar');
    }
  };

  return (
    <div className="admin">
      {/* Navbar */}
      <header className="navbar admin-navbar">
        <div className="navbar-brand">
          <span>⚙️</span>
          <span className="navbar-name">Gol EC — Admin</span>
        </div>
        <button className="logout-btn" onClick={onLogout}>
          🚪 Salir
        </button>
      </header>

      {mensaje && <div className="admin-mensaje">{mensaje}</div>}

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`tab-btn ${tab === 'partidos' ? 'active' : ''}`}
          onClick={() => setTab('partidos')}
        >
          🎬 Partidos ({partidos.length})
        </button>
        <button
          className={`tab-btn ${tab === 'equipos' ? 'active' : ''}`}
          onClick={() => setTab('equipos')}
        >
          🏟️ Equipos ({equipos.length})
        </button>
      </div>

      <main className="admin-main">
        {/* ── TAB PARTIDOS ── */}
        {tab === 'partidos' && (
          <div className="admin-section">
            <div className="section-header">
              <h2>Gestión de Partidos</h2>
              <button className="btn-primary" onClick={abrirNuevo}>
                + Nuevo Partido
              </button>
            </div>

            {cargando && <p className="cargando">Cargando...</p>}

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Partido</th>
                    <th>Fecha</th>
                    <th>Horario</th>
                    <th>Resultado</th>
                    <th>Categoría</th>
                    <th>Video</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {partidos.map((p) => (
                    <tr key={p.id}>
                      <td className="partido-nombre">{p.titulo}</td>
                      <td>{p.dia} {p.fecha}</td>
                      <td>{p.horario}</td>
                      <td>
                        <span className="resultado-badge">{p.resultado}</span>
                      </td>
                      <td>{p.categoria}</td>
                      <td>
                        {p.videoUrl ? (
                          <span className="video-ok">✅ Cargado</span>
                        ) : (
                          <span className="video-no">❌ Sin video</span>
                        )}
                      </td>
                      <td className="acciones">
                        <button
                          className="btn-edit"
                          onClick={() => abrirEditar(p)}
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => eliminarPartido(p.id)}
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── TAB EQUIPOS ── */}
        {tab === 'equipos' && (
          <div className="admin-section">
            <div className="section-header">
              <h2>Equipos Registrados</h2>
            </div>
            <div className="equipos-grid-admin">
              {equipos.map((e) => (
                <div key={e.id} className="equipo-card-admin">
                  <span className="equipo-escudo-admin">{e.escudo}</span>
                  <div className="equipo-datos">
                    <strong>{e.nombre}</strong>
                    <span>@{e.usuario}</span>
                    <span className="cat-tag">{e.categoria}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="admin-nota">
              Para agregar o editar equipos, modificá el archivo <code>backend/data/db.json</code>
            </p>
          </div>
        )}
      </main>

      {/* ── MODAL PARTIDO ── */}
      {modalAbierto && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div
            className="modal-content admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>{editandoId ? '✏️ Editar Partido' : '➕ Nuevo Partido'}</h3>
              <button className="modal-close" onClick={cerrarModal}>✕</button>
            </div>

            <div className="modal-body admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Equipo Local *</label>
                  <select name="equipoLocalId" value={form.equipoLocalId} onChange={handleFormChange}>
                    <option value="">Seleccioná...</option>
                    {equipos.map((e) => (
                      <option key={e.id} value={e.id}>{e.nombre}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Equipo Visitante *</label>
                  <select name="equipoVisitanteId" value={form.equipoVisitanteId} onChange={handleFormChange}>
                    <option value="">Seleccioná...</option>
                    {equipos.map((e) => (
                      <option key={e.id} value={e.id}>{e.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Fecha *</label>
                  <input type="date" name="fecha" value={form.fecha} onChange={handleDiaFecha} />
                </div>
                <div className="form-group">
                  <label>Horario * (ej: 10:00)</label>
                  <input type="time" name="horario" value={form.horario} onChange={handleFormChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Resultado (ej: 2 - 1)</label>
                  <input
                    type="text"
                    name="resultado"
                    value={form.resultado}
                    onChange={handleFormChange}
                    placeholder="2 - 1"
                  />
                </div>
                <div className="form-group">
                  <label>Categoría</label>
                  <select name="categoria" value={form.categoria} onChange={handleFormChange}>
                    <option>Primera División</option>
                    <option>Segunda División</option>
                    <option>Infantil</option>
                    <option>Femenino</option>
                  </select>
                </div>
              </div>

              <div className="form-group full">
                <label>URL del video de Google Drive *</label>
                <input
                  type="text"
                  name="videoUrl"
                  value={form.videoUrl}
                  onChange={handleFormChange}
                  placeholder="https://drive.google.com/file/d/ID_DEL_VIDEO/preview"
                />
                <small>
                  En Google Drive: Archivo → Obtener enlace → cambiar el final de la URL por <code>/preview</code>
                </small>
              </div>

              {form.titulo && (
                <div className="preview-titulo">
                  📋 <strong>{form.titulo}</strong> — {form.dia} {form.fecha} {form.horario}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={cerrarModal}>
                Cancelar
              </button>
              <button className="btn-primary" onClick={guardarPartido}>
                {editandoId ? 'Guardar cambios' : 'Agregar partido'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
