import clientPromise from './lib/mongodb.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
  }

  try {
    const client = await clientPromise;
    const db = client.db('futbolapp');

    const equipo = await db.collection('equipos').findOne({
      usuario: usuario.trim(),
      password: password.trim(),
    });

    if (!equipo) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }

    // Devolver datos del equipo sin la contraseña ni el _id de Mongo
    const { password: _, _id, ...equipoSinPassword } = equipo;
    return res.json({ success: true, equipo: equipoSinPassword });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
