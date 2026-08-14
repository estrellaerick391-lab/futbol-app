const clientPromise = require('../lib/mongodb');

module.exports = async function handler(req, res) {
  const { id } = req.query;
  const numId = parseInt(id);

  try {
    const client = await clientPromise;
    const db = client.db('futbolapp');
    const col = db.collection('equipos');

    if (req.method === 'PUT') {
      const equipo = await col.findOne({ id: numId });
      if (!equipo) return res.status(404).json({ error: 'Equipo no encontrado' });
      const actualizado = { ...equipo, ...req.body };
      await col.replaceOne({ id: numId }, actualizado);
      const { _id, password, ...sinSensible } = actualizado;
      return res.json(sinSensible);
    }

    if (req.method === 'DELETE') {
      const resultado = await col.deleteOne({ id: numId });
      if (resultado.deletedCount === 0) {
        return res.status(404).json({ error: 'Equipo no encontrado' });
      }
      return res.json({ success: true });
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (err) {
    console.error('Error en /api/equipos/[id]:', err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};
