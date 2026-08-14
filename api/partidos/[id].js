const clientPromise = require('../lib/mongodb');

module.exports = async function handler(req, res) {
  const { id } = req.query;
  const numId = parseInt(id);

  try {
    const client = await clientPromise;
    const db = client.db('futbolapp');
    const col = db.collection('partidos');

    if (req.method === 'GET') {
      const partido = await col.findOne({ id: numId });
      if (!partido) return res.status(404).json({ error: 'Partido no encontrado' });
      const { _id, ...sinId } = partido;
      return res.json(sinId);
    }

    if (req.method === 'PUT') {
      const partido = await col.findOne({ id: numId });
      if (!partido) return res.status(404).json({ error: 'Partido no encontrado' });
      const actualizado = { ...partido, ...req.body };
      await col.replaceOne({ id: numId }, actualizado);
      const { _id, ...sinId } = actualizado;
      return res.json(sinId);
    }

    if (req.method === 'DELETE') {
      const resultado = await col.deleteOne({ id: numId });
      if (resultado.deletedCount === 0) {
        return res.status(404).json({ error: 'Partido no encontrado' });
      }
      return res.json({ success: true });
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (err) {
    console.error('Error en /api/partidos/[id]:', err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};
