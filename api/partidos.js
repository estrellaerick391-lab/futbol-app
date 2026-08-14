import clientPromise from './lib/mongodb.js';

export default async function handler(req, res) {
  try {
    const client = await clientPromise;
    const db = client.db('futbolapp');
    const col = db.collection('partidos');

    if (req.method === 'GET') {
      const { equipoId, fecha, dia, horario, categoria } = req.query;
      let query = {};

      // Si no es admin ni espectador, filtrar por equipo
      if (equipoId && equipoId !== '99' && equipoId !== '98') {
        query.equiposInvolucrados = parseInt(equipoId);
      }
      if (fecha) query.fecha = fecha;
      if (dia) query.dia = { $regex: new RegExp(`^${dia}$`, 'i') };
      if (horario) query.horario = horario;
      if (categoria) query.categoria = { $regex: new RegExp(`^${categoria}$`, 'i') };

      const partidos = await col.find(query).toArray();

      // Quitar _id de Mongo y ordenar por fecha + horario
      const resultado = partidos
        .map(({ _id, ...p }) => p)
        .sort((a, b) => {
          const fa = new Date(`${a.fecha}T${a.horario}`);
          const fb = new Date(`${b.fecha}T${b.horario}`);
          return fa - fb;
        });

      return res.json(resultado);
    }

    if (req.method === 'POST') {
      const nuevo = { id: Date.now(), ...req.body };
      await col.insertOne(nuevo);
      const { _id, ...sinId } = nuevo;
      return res.status(201).json(sinId);
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
