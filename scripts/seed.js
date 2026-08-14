// Script para cargar los datos iniciales en MongoDB Atlas
// Ejecutar UNA SOLA VEZ con: node scripts/seed.js

import { MongoClient } from 'mongodb';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('❌ Falta la variable MONGODB_URI en .env.local');
  process.exit(1);
}

const equipos = [
  { id: 1,  nombre: 'depor',           usuario: 'depor',         password: 'Depor123',         escudo: '🐯', categoria: 'Primera División' },
  { id: 2,  nombre: 'concepcionsur',   usuario: 'concepcionsur', password: 'concepcionsur123', escudo: '🦅', categoria: 'Primera División' },
  { id: 3,  nombre: 'Los Leones',      usuario: 'leones',        password: 'leones123',        escudo: '🦁', categoria: 'Segunda División' },
  { id: 4,  nombre: 'Wolves United',   usuario: 'wolves',        password: 'wolves123',        escudo: '🐺', categoria: 'Segunda División' },
  { id: 5,  nombre: 'Real Dragones',   usuario: 'dragones',      password: 'dragones123',      escudo: '🐉', categoria: 'Primera División' },
  { id: 6,  nombre: 'FC Panteras',     usuario: 'panteras',      password: 'panteras123',      escudo: '🐆', categoria: 'Segunda División' },
  { id: 7,  nombre: 'Los Toros',       usuario: 'toros',         password: 'toros123',         escudo: '🐂', categoria: 'Primera División' },
  { id: 8,  nombre: 'Halcones SC',     usuario: 'halcones',      password: 'halcones123',      escudo: '🦆', categoria: 'Segunda División' },
  { id: 9,  nombre: 'Piratas CF',      usuario: 'piratas',       password: 'piratas123',       escudo: '☠️', categoria: 'Primera División' },
  { id: 10, nombre: 'Vikingos FC',     usuario: 'vikingos',      password: 'vikingos123',      escudo: '⚔️', categoria: 'Segunda División' },
  { id: 98, nombre: 'Todos los Partidos', usuario: 'espectador', password: 'golec123',         escudo: '👁️', categoria: 'Ver Todo', esEspectador: true },
  { id: 99, nombre: 'Administrador',   usuario: 'admin',         password: 'admin123',         escudo: '⚙️', categoria: 'admin', esAdmin: true },
];

const partidos = [
  {
    id: 1,
    titulo: 'CHUFLAY vs LOS DE SIEMPRE',
    equipoLocal: 'CHUFLAY', equipoVisitante: 'LOS DE SIEMPRE',
    equipoLocalId: 1, equipoVisitanteId: 2,
    resultado: 'POR DEFINIRSE',
    fecha: '2026-08-14', dia: 'Viernes', horario: '20:50',
    categoria: 'Master', duracion: '60 min',
    videoUrl: 'por definir', thumbnail: '',
    equiposInvolucrados: [1, 2],
  },
  {
    id: 2,
    titulo: 'DEPOR vs ALMA LOJANA',
    equipoLocal: 'DEPOR', equipoVisitante: 'ALMA LOJANA',
    equipoLocalId: 3, equipoVisitanteId: 4,
    resultado: 'POR DEFINIRSE',
    fecha: '2026-08-13', dia: 'Sábado', horario: '13:50',
    categoria: 'Segunda', duracion: '60 min',
    videoUrl: 'POR DEFINIRSE', thumbnail: '',
    equiposInvolucrados: [3, 4],
  },
  {
    id: 3,
    titulo: 'Real Dragones vs FC Panteras',
    equipoLocal: 'Real Dragones', equipoVisitante: 'FC Panteras',
    equipoLocalId: 5, equipoVisitanteId: 6,
    resultado: '1 - 1',
    fecha: '2026-08-01', dia: 'Sábado', horario: '14:00',
    categoria: 'Primera División', duracion: '60 min',
    videoUrl: 'https://drive.google.com/file/d/REEMPLAZAR_ID_VIDEO_3/preview', thumbnail: '',
    equiposInvolucrados: [5, 6],
  },
  {
    id: 4,
    titulo: 'Los Toros vs Halcones SC',
    equipoLocal: 'Los Toros', equipoVisitante: 'Halcones SC',
    equipoLocalId: 7, equipoVisitanteId: 8,
    resultado: '3 - 0',
    fecha: '2026-08-02', dia: 'Domingo', horario: '09:00',
    categoria: 'Primera División', duracion: '60 min',
    videoUrl: 'https://drive.google.com/file/d/REEMPLAZAR_ID_VIDEO_4/preview', thumbnail: '',
    equiposInvolucrados: [7, 8],
  },
  {
    id: 5,
    titulo: 'Piratas CF vs Vikingos FC',
    equipoLocal: 'Piratas CF', equipoVisitante: 'Vikingos FC',
    equipoLocalId: 9, equipoVisitanteId: 10,
    resultado: '2 - 2',
    fecha: '2026-08-02', dia: 'Domingo', horario: '11:00',
    categoria: 'Segunda División', duracion: '60 min',
    videoUrl: 'https://drive.google.com/file/d/REEMPLAZAR_ID_VIDEO_5/preview', thumbnail: '',
    equiposInvolucrados: [9, 10],
  },
  {
    id: 6,
    titulo: 'Águilas FC vs Real Dragones',
    equipoLocal: 'Águilas FC', equipoVisitante: 'Real Dragones',
    equipoLocalId: 2, equipoVisitanteId: 5,
    resultado: '1 - 0',
    fecha: '2026-08-02', dia: 'Domingo', horario: '13:00',
    categoria: 'Primera División', duracion: '60 min',
    videoUrl: 'https://drive.google.com/file/d/REEMPLAZAR_ID_VIDEO_6/preview', thumbnail: '',
    equiposInvolucrados: [2, 5],
  },
  {
    id: 7,
    titulo: 'Wolves United vs Los Toros',
    equipoLocal: 'Wolves United', equipoVisitante: 'Los Toros',
    equipoLocalId: 4, equipoVisitanteId: 7,
    resultado: '0 - 1',
    fecha: '2026-07-31', dia: 'Viernes', horario: '19:00',
    categoria: 'Segunda División', duracion: '60 min',
    videoUrl: 'https://drive.google.com/file/d/REEMPLAZAR_ID_VIDEO_7/preview', thumbnail: '',
    equiposInvolucrados: [4, 7],
  },
  {
    id: 8,
    titulo: 'FC Panteras vs Piratas CF',
    equipoLocal: 'FC Panteras', equipoVisitante: 'Piratas CF',
    equipoLocalId: 6, equipoVisitanteId: 9,
    resultado: '2 - 3',
    fecha: '2026-07-31', dia: 'Viernes', horario: '21:00',
    categoria: 'Primera División', duracion: '60 min',
    videoUrl: 'https://drive.google.com/file/d/REEMPLAZAR_ID_VIDEO_8/preview', thumbnail: '',
    equiposInvolucrados: [6, 9],
  },
];

async function seed() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log('✅ Conectado a MongoDB Atlas');

    const db = client.db('futbolapp');

    // Limpiar colecciones antes de insertar
    await db.collection('equipos').deleteMany({});
    await db.collection('partidos').deleteMany({});
    console.log('🧹 Colecciones limpiadas');

    await db.collection('equipos').insertMany(equipos);
    console.log(`✅ ${equipos.length} equipos insertados`);

    await db.collection('partidos').insertMany(partidos);
    console.log(`✅ ${partidos.length} partidos insertados`);

    // Crear índices útiles
    await db.collection('equipos').createIndex({ usuario: 1 }, { unique: true });
    await db.collection('partidos').createIndex({ equiposInvolucrados: 1 });
    await db.collection('partidos').createIndex({ fecha: 1, horario: 1 });
    console.log('✅ Índices creados');

    console.log('\n🎉 Seed completado exitosamente!');
  } catch (err) {
    console.error('❌ Error durante el seed:', err);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seed();
