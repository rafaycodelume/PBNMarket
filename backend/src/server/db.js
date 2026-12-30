import { MongoClient } from 'mongodb'

export const dbReady = () => Boolean(process.env.MONGODB_URI)

let client
let ready

async function connect() {
  client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 })
  await client.connect()
  const db = client.db(process.env.MONGODB_DB || 'pbnmarket')
  const orders = db.collection('orders')
  const failures = db.collection('admin_login_failures')
  await Promise.all([
    orders.createIndex({ ref: 1 }, { unique: true }),
    orders.createIndex({ provider: 1, provider_id: 1 }, { unique: true, partialFilterExpression: { provider_id: { $type: 'string' } } }),
    orders.createIndex({ provider: 1, payment_id: 1 }),
    orders.createIndex({ test: 1, status: 1, created_at: -1 }),
    failures.createIndex({ at: 1 }, { expireAfterSeconds: 900 }),
  ])
  return { orders, failures }
}

/** One connection per server instance, reused between requests. */
export function collections() {
  if (!dbReady()) return Promise.reject(new Error('Database is not configured.'))
  ready ??= connect().catch((e) => { ready = undefined; client?.close(); throw e })
  return ready
}
