import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error('Por favor definí la variable de entorno MONGODB_URI');
}

let client;
let clientPromise;

if (process.env.NODE_ENV === 'development') {
  // En desarrollo, reutilizar la conexión entre hot-reloads
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri);
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri);
  clientPromise = client.connect();
}

export default clientPromise;
