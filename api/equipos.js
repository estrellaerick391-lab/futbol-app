const clientPromise = require('./lib/mongodb');

module.exports = async function handler(req, res) {
  try {
    const client = await clientPromise;
    const db = client.db('futbolapp');
    const col = db.collection('equipos');

    if (req.method === 'GET') {
      const equipos = await col.find({ esAdmin: { $ne: true } }).toArray();
      const resultado = equipos.map(({ _id, password, ...e }) => e);
      return res.json(resultado);
    }

    if (req.method === 'POST') {
      const existe = await col.findOne({ usuario: req.body.usuario });
      if (existe) {
        return res.status(400).json({ error: 'El usuario ya existe' });
      }
      const nuevo = { id: Date.now(), ...req.body };
      await col.insertOne(nuevo);
      const { _id, password, ...sinSensible } = nuevo;
      return res.status(201).json(sinSensible);
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (err) {
    console.error('Error en /api/equipos:', err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};
