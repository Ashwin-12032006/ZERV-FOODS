import { MongoClient, Db } from 'mongodb';

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const options = {};

function getClientPromise(): Promise<MongoClient> {
  if (!process.env.MONGODB_URI) {
    throw new Error('Please add your MongoDB URI to env');
  }

  if (!global._mongoClientPromise) {
    const uri = process.env.MONGODB_URI;
    const client = new MongoClient(uri, options);
    global._mongoClientPromise = client.connect();
  }
  return global._mongoClientPromise;
}

export async function getDatabase(): Promise<Db> {
  const client = await getClientPromise();
  return client.db();
}

// Note: clientPromise export removed as it's not used elsewhere
// and was causing build-time errors. Use getDatabase() instead. 