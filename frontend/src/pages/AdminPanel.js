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
  camaras: [
    { label: 'Cámara 1', url: '' },
    { label: 'Cámara 2', url: '' },
    { label: 'Cámara 3', url: '' },
  ],
  equiposInvolucrados: [],
};

const equipoVacio = {
  nombre: '',
  usuario: '',
  password: '',
  escudo: '⚽',
  categoria: 'Primera División',
};

function AdminPanel({ equipo, onLogout }) {
  const [partidos, setPartidos] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [tab, setTab] = useState('partidos');

  // Modal partido
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState(partidoVacio);
  const [editandoId, setEditandoId] = useState(null);

  // Modal equipo
  const [modalEquipoAbierto, setModalEquipoAbierto] = useState(false);
  const [formEquipo, setFormEquipo] = useState(equipoVacio);
  const [editandoEquipoId, setEditandoEquipoId] = useState(null);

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
    setTimeout(() => setMensaje(''), 3500);
  };

  // ── Partido ──
  const abrirNuevo = () => {
    setForm(partidoVacio);
    setEditandoId(null);
    setModalAbierto(true);
  };

  const abrirEditar = (partido) => {
    // Asegurarse de que siempre haya 3 cámaras al editar
    const camarasBase = [
      { label: 'Cámara 1', url: '' },
      { label: 'Cámara 2', url: '' },
      { label: 'Cámara 3', url: '' },
    ];
    const camarasExistentes = partido.camaras && partido.camaras.length > 0
      ? partido.camaras
      : [{ label: 'Cámara 1', url: partido.videoUrl || '' }];

    const camarasMerge = camarasBase.map((base, i) =>
      camarasExistentes[i] ? { ...base, ...camarasExistentes[i] } : base
    );

    setForm({ ...partido, camaras: camarasMerge });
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

  const handleCamaraChange = (index, value) => {
    setForm((prev) => {
      const nuevasCamaras = [...prev.camaras];
      nuevasCamaras[index] = { ...nuevasCamaras[index], url: value };
      return { ...prev, camaras: nuevasCamaras };
    });
  };

  const guardarPartido = async () => {
    const camarasConUrl = form.camaras.filter((c) => c.url && c.url.trim() !== '');
    if (!form.equipoLocalId || !form.equipoVisitanteId || !form.fecha || !form.horario) {
      mostrarMensaje('⚠️ Completá equipo local, visitante, fecha y horario');
      return;
    }
    if (camarasConUrl.length === 0) {
      mostrarMensaje('⚠️ Agregá al menos una URL de video (Cámara 1)');
      return;
    }
    // Guardar solo cámaras con URL y también el videoUrl legacy (cámara 1) para compatibilidad
    const datosGuardar = {
      ...form,
      camaras: camarasConUrl,
      videoUrl: camarasConUrl[0]?.url || '',
    };

    try {
      if (editandoId) {
        await axios.put(`${API}/partidos/${editandoId}`, datosGuardar);
        mostrarMensaje('✅ Partido actualizado');
      } else {
        await axios.post(`${API}/partidos`, datosGuardar);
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

  // ── Equipo ──
  const abrirNuevoEquipo = () => {
    setFormEquipo(equipoVacio);
    setEditandoEquipoId(null);
    setModalEquipoAbierto(true);
  };

  const abrirEditarEquipo = (e) => {
    setFormEquipo({
      nombre: e.nombre,
      usuario: e.usuario,
      password: '',
      escudo: e.escudo,
      categoria: e.categoria,
    });
    setEditandoEquipoId(e.id);
    setModalEquipoAbierto(true);
  };

  const cerrarModalEquipo = () => {
    setModalEquipoAbierto(false);
    setFormEquipo(equipoVacio);
    setEditandoEquipoId(null);
  };

  const handleEquipoChange = (e) => {
    const { name, value } = e.target;
    setFormEquipo((prev) => ({ ...prev, [name]: value }));
  };

  const guardarEquipo = async () => {
    if (!formEquipo.nombre || !formEquipo.usuario || (!editandoEquipoId && !formEquipo.password)) {
      mostrarMensaje('⚠️ Nombre, usuario y contraseña son obligatorios');
      return;
    }
    try {
      if (editandoEquipoId) {
        const datos = { ...formEquipo };
        if (!datos.password) delete datos.password; // no cambiar pass si está vacía
        await axios.put(`${API}/equipos/${editandoEquipoId}`, datos);
        mostrarMensaje('✅ Equipo actualizado');
      } else {
        await axios.post(`${API}/equipos`, formEquipo);
        mostrarMensaje('✅ Equipo agregado');
      }
      cerrarModalEquipo();
      cargarTodo();
    } catch (err) {
      mostrarMensaje(err.response?.data?.error || '❌ Error al guardar equipo');
    }
  };

  const eliminarEquipo = async (id) => {
    if (!window.confirm('¿Eliminar este equipo? También perderá acceso a la plataforma.')) return;
    try {
      await axios.delete(`${API}/equipos/${id}`);
      mostrarMensaje('✅ Equipo eliminado');
      cargarTodo();
    } catch {
      mostrarMensaje('❌ Error al eliminar equipo');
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
                        {(() => {
                          const n = p.camaras ? p.camaras.filter(c => c.url).length : (p.videoUrl ? 1 : 0);
                          return n > 0
                            ? <span className="video-ok">✅ {n} cámara{n > 1 ? 's' : ''}</span>
                            : <span className="video-no">❌ Sin video</span>;
                        })()}
                      </td>
                      <td className="acciones">
                        <button className="btn-edit" onClick={() => abrirEditar(p)} title="Editar">✏️</button>
                        <button className="btn-delete" onClick={() => eliminarPartido(p.id)} title="Eliminar">🗑️</button>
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
              <h2>Gestión de Equipos</h2>
              <button className="btn-primary" onClick={abrirNuevoEquipo}>
                + Nuevo Equipo
              </button>
            </div>

            {cargando && <p className="cargando">Cargando...</p>}

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Equipo</th>
                    <th>Usuario</th>
                    <th>Categoría</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {equipos.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <span className="equipo-escudo-admin">{e.escudo}</span>
                        <strong style={{ marginLeft: '8px' }}>{e.nombre}</strong>
                      </td>
                      <td>@{e.usuario}</td>
                      <td><span className="cat-tag">{e.categoria}</span></td>
                      <td className="acciones">
                        <button className="btn-edit" onClick={() => abrirEditarEquipo(e)} title="Editar">✏️</button>
                        <button className="btn-delete" onClick={() => eliminarEquipo(e.id)} title="Eliminar">🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* ── MODAL PARTIDO ── */}
      {modalAbierto && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal-content admin-modal" onClick={(e) => e.stopPropagation()}>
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
                  <input type="text" name="resultado" value={form.resultado} onChange={handleFormChange} placeholder="2 - 1" />
                </div>
                <div className="form-group">
                  <label>Categoría</label>
                  <select name="categoria" value={form.categoria} onChange={handleFormChange}>
                    <option>Primera División</option>
                    <option>Segunda División</option>
                    <option>Master</option>
                    <option>Segunda</option>
                    <option>Infantil</option>
                    <option>Femenino</option>
                  </select>
                </div>
              </div>

              <div className="form-group full">
                <label>🎥 Videos por cámara</label>
                <div className="camaras-inputs">
                  {form.camaras.map((camara, i) => (
                    <div key={i} className="camara-input-row">
                      <span className="camara-label">📹 {camara.label}</span>
                      <input
                        type="text"
                        value={camara.url}
                        onChange={(e) => handleCamaraChange(i, e.target.value)}
                        placeholder={i === 0 ? "URL obligatoria (YouTube o Google Drive)" : "URL opcional"}
                        className={i === 0 ? 'camara-input-principal' : ''}
                      />
                    </div>
                  ))}
                </div>
                <small>
                  <strong>YouTube:</strong> https://youtu.be/ID &nbsp;|&nbsp;
                  <strong>Google Drive:</strong> terminar la URL en <code>/preview</code>
                </small>
              </div>

              {form.titulo && (
                <div className="preview-titulo">
                  📋 <strong>{form.titulo}</strong> — {form.dia} {form.fecha} {form.horario}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={cerrarModal}>Cancelar</button>
              <button className="btn-primary" onClick={guardarPartido}>
                {editandoId ? 'Guardar cambios' : 'Agregar partido'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL EQUIPO ── */}
      {modalEquipoAbierto && (
        <div className="modal-overlay" onClick={cerrarModalEquipo}>
          <div className="modal-content admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editandoEquipoId ? '✏️ Editar Equipo' : '➕ Nuevo Equipo'}</h3>
              <button className="modal-close" onClick={cerrarModalEquipo}>✕</button>
            </div>

            <div className="modal-body admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Nombre del equipo *</label>
                  <input
                    type="text"
                    name="nombre"
                    value={formEquipo.nombre}
                    onChange={handleEquipoChange}
                    placeholder="ej: Los Tigres"
                  />
                </div>
                <div className="form-group">
                  <label>Escudo (emoji)</label>
                  <input
                    type="text"
                    name="escudo"
                    value={formEquipo.escudo}
                    onChange={handleEquipoChange}
                    placeholder="ej: 🐯"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Usuario (para login) *</label>
                  <input
                    type="text"
                    name="usuario"
                    value={formEquipo.usuario}
                    onChange={handleEquipoChange}
                    placeholder="ej: tigres"
                    disabled={!!editandoEquipoId}
                  />
                </div>
                <div className="form-group">
                  <label>{editandoEquipoId ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña *'}</label>
                  <input
                    type="text"
                    name="password"
                    value={formEquipo.password}
                    onChange={handleEquipoChange}
                    placeholder="ej: tigres123"
                  />
                </div>
              </div>

              <div className="form-group full">
                <label>Categoría</label>
                <select name="categoria" value={formEquipo.categoria} onChange={handleEquipoChange}>
                  <option>Primera División</option>
                  <option>Segunda División</option>
                  <option>Master</option>
                  <option>Infantil</option>
                  <option>Femenino</option>
                  <option>Ver Todo</option>
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={cerrarModalEquipo}>Cancelar</button>
              <button className="btn-primary" onClick={guardarEquipo}>
                {editandoEquipoId ? 'Guardar cambios' : 'Agregar equipo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
