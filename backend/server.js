const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, 'data', 'db.json');

// Middlewares
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

// Helper: leer base de datos
function leerDB() {
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

// Helper: guardar base de datos
function guardarDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// ─────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────

// POST /api/login
app.post('/api/login', (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
  }

  const db = leerDB();
  const equipo = db.equipos.find(
    (e) => e.usuario === usuario.trim() && e.password === password.trim()
  );

  if (!equipo) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  }

  // Devolvemos datos del equipo sin la contraseña
  const { password: _, ...equipoSinPassword } = equipo;
  return res.json({ success: true, equipo: equipoSinPassword });
});

// ─────────────────────────────────────────────
// PARTIDOS
// ─────────────────────────────────────────────

// GET /api/partidos  - todos (admin) o filtrados por equipoId
app.get('/api/partidos', (req, res) => {
  const { equipoId, fecha, dia, horario, categoria } = req.query;
  const db = leerDB();
  let partidos = db.partidos;

  // Si no es admin ni espectador, filtrar solo los partidos del equipo
  if (equipoId && equipoId !== '99' && equipoId !== '98') {
    const id = parseInt(equipoId);
    partidos = partidos.filter((p) => p.equiposInvolucrados.includes(id));
  }

  // Filtros opcionales
  if (fecha) {
    partidos = partidos.filter((p) => p.fecha === fecha);
  }
  if (dia) {
    partidos = partidos.filter((p) =>
      p.dia.toLowerCase() === dia.toLowerCase()
    );
  }
  if (horario) {
    partidos = partidos.filter((p) => p.horario === horario);
  }
  if (categoria) {
    partidos = partidos.filter((p) =>
      p.categoria.toLowerCase() === categoria.toLowerCase()
    );
  }

  // Ordenar por fecha y horario
  partidos.sort((a, b) => {
    const fechaA = new Date(`${a.fecha}T${a.horario}`);
    const fechaB = new Date(`${b.fecha}T${b.horario}`);
    return fechaA - fechaB;
  });

  return res.json(partidos);
});

// GET /api/partidos/:id
app.get('/api/partidos/:id', (req, res) => {
  const db = leerDB();
  const partido = db.partidos.find((p) => p.id === parseInt(req.params.id));
  if (!partido) {
    return res.status(404).json({ error: 'Partido no encontrado' });
  }
  return res.json(partido);
});

// POST /api/partidos  - solo admin
app.post('/api/partidos', (req, res) => {
  const db = leerDB();
  const nuevo = {
    id: Date.now(),
    ...req.body,
  };
  db.partidos.push(nuevo);
  guardarDB(db);
  return res.status(201).json(nuevo);
});

// PUT /api/partidos/:id  - solo admin
app.put('/api/partidos/:id', (req, res) => {
  const db = leerDB();
  const idx = db.partidos.findIndex((p) => p.id === parseInt(req.params.id));
  if (idx === -1) {
    return res.status(404).json({ error: 'Partido no encontrado' });
  }
  db.partidos[idx] = { ...db.partidos[idx], ...req.body };
  guardarDB(db);
  return res.json(db.partidos[idx]);
});

// DELETE /api/partidos/:id  - solo admin
app.delete('/api/partidos/:id', (req, res) => {
  const db = leerDB();
  const idx = db.partidos.findIndex((p) => p.id === parseInt(req.params.id));
  if (idx === -1) {
    return res.status(404).json({ error: 'Partido no encontrado' });
  }
  db.partidos.splice(idx, 1);
  guardarDB(db);
  return res.json({ success: true });
});

// ─────────────────────────────────────────────
// EQUIPOS
// ─────────────────────────────────────────────

// GET /api/equipos
app.get('/api/equipos', (req, res) => {
  const db = leerDB();
  const equipos = db.equipos
    .filter((e) => !e.esAdmin)
    .map(({ password: _, ...e }) => e);
  return res.json(equipos);
});

// POST /api/equipos  - solo admin
app.post('/api/equipos', (req, res) => {
  const db = leerDB();
  const existe = db.equipos.find((e) => e.usuario === req.body.usuario);
  if (existe) {
    return res.status(400).json({ error: 'El usuario ya existe' });
  }
  const nuevo = { id: Date.now(), ...req.body };
  db.equipos.push(nuevo);
  guardarDB(db);
  const { password: _, ...sinPassword } = nuevo;
  return res.status(201).json(sinPassword);
});

// PUT /api/equipos/:id  - solo admin
app.put('/api/equipos/:id', (req, res) => {
  const db = leerDB();
  const idx = db.equipos.findIndex((e) => e.id === parseInt(req.params.id));
  if (idx === -1) {
    return res.status(404).json({ error: 'Equipo no encontrado' });
  }
  db.equipos[idx] = { ...db.equipos[idx], ...req.body };
  guardarDB(db);
  const { password: _, ...sinPassword } = db.equipos[idx];
  return res.json(sinPassword);
});

// DELETE /api/equipos/:id  - solo admin
app.delete('/api/equipos/:id', (req, res) => {
  const db = leerDB();
  const idx = db.equipos.findIndex((e) => e.id === parseInt(req.params.id));
  if (idx === -1) {
    return res.status(404).json({ error: 'Equipo no encontrado' });
  }
  db.equipos.splice(idx, 1);
  guardarDB(db);
  return res.json({ success: true });
});

// ─────────────────────────────────────────────
// INICIO
// ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📁 Base de datos: ${DB_PATH}`);
});
