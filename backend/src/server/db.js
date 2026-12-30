import pg from 'pg'
import { readFile } from 'node:fs/promises'

export const dbReady = () => Boolean(process.env.DATABASE_URL)
let ready
let pool

const tables = {
  orders: new Set(['ref', 'provider', 'provider_id', 'payment_id', 'test', 'status', 'fulfilment', 'total_cents', 'refunded_cents', 'lines', 'customer', 'created_at', 'paid_at', 'email_sent_at', 'email_claimed_at', 'email_id']),
  admin_login_failures: new Set(['ip', 'at']),
}

function column(table, key) {
  if (!tables[table].has(key)) throw new Error('Unknown database column')
  return '"' + key + '"'
}

function where(table, filter, values) {
  const bind = (v) => { values.push(v); return '$' + values.length }
  const parts = Object.entries(filter).map(([key, value]) => {
    if (key === '$or') return '(' + value.map((f) => where(table, f, values)).join(' OR ') + ')'
    let col
    if (table === 'orders' && ['customer.name', 'customer.email'].includes(key)) {
      col = '("customer" ->> ' + (key.endsWith('.name') ? "'name'" : "'email'") + ')'
    } else col = column(table, key)
    if (value === null) return col + ' IS NULL'
    if (value instanceof Date || typeof value !== 'object') return col + ' = ' + bind(value)
    if ('$in' in value) return col + ' = ANY(' + bind(value.$in) + ')'
    if ('$lt' in value) return col + ' < ' + bind(value.$lt)
    if ('$ne' in value) return col + ' <> ' + bind(value.$ne)
    if ('$regex' in value) return col + ' ~* ' + bind(value.$regex)
    throw new Error('Unsupported database filter')
  })
  return parts.length ? '(' + parts.join(' AND ') + ')' : 'TRUE'
}

function collection(table) {
  const query = (sql, values = []) => pool.query(sql, values)
  return {
    async insertOne(row) {
      const keys = Object.keys(row)
      await query('INSERT INTO ' + table + ' (' + keys.map((k) => column(table, k)).join(', ') + ') VALUES (' + keys.map((_, i) => '$' + (i + 1)).join(', ') + ')', keys.map((k) => ['lines', 'customer'].includes(k) ? JSON.stringify(row[k]) : row[k]))
    },
    async findOne(filter) {
      const values = []
      const result = await query('SELECT * FROM ' + table + ' WHERE ' + where(table, filter, values) + ' LIMIT 1', values)
      return result.rows[0] ?? null
    },
    async updateOne(filter, update) {
      const entries = Object.entries(update.$set)
      const values = entries.map(([, v]) => v)
      const set = entries.map(([k], i) => column(table, k) + ' = $' + (i + 1)).join(', ')
      const condition = where(table, filter, values)
      const result = await query('UPDATE ' + table + ' SET ' + set + ' WHERE ' + condition, values)
      return { modifiedCount: result.rowCount }
    },
    async deleteMany(filter) {
      const values = []
      await query('DELETE FROM ' + table + ' WHERE ' + where(table, filter, values), values)
    },
    async countDocuments(filter) {
      const values = []
      const result = await query('SELECT count(*) AS n FROM ' + table + ' WHERE ' + where(table, filter, values), values)
      return Number(result.rows[0].n)
    },
    async list(filter, offset, limit) {
      const values = []
      const condition = where(table, filter, values)
      values.push(limit, offset)
      const result = await query('SELECT * FROM ' + table + ' WHERE ' + condition + ' ORDER BY created_at DESC LIMIT $' + (values.length - 1) + ' OFFSET $' + values.length, values)
      return result.rows
    },
    async markPaid(filter, fields) {
      const entries = Object.entries(fields)
      const values = entries.map(([, v]) => v)
      const set = entries.map(([k], i) => column(table, k) + ' = $' + (i + 1)).join(', ')
      const condition = where(table, filter, values)
      await query('UPDATE ' + table + ' SET ' + set + ', paid_at = COALESCE(paid_at, NOW()) WHERE ' + condition, values)
    },
    async stats() {
      const result = await query(`SELECT count(*) AS orders,
        COALESCE(sum(total_cents - refunded_cents), 0) AS revenue,
        count(DISTINCT lower(customer ->> 'email')) AS customers,
        count(*) FILTER (WHERE fulfilment <> 'completed' AND status <> 'refunded') AS open
        FROM orders WHERE test = false AND status <> 'pending'`)
      return Object.fromEntries(Object.entries(result.rows[0]).map(([key, value]) => [key, Number(value)]))
    },
  }
}

async function connect() {
  pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 8000 })
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8')
  await pool.query(schema)
  return { orders: collection('orders'), failures: collection('admin_login_failures') }
}

export function collections() {
  if (!dbReady()) return Promise.reject(new Error('Database is not configured.'))
  ready ??= connect().catch((error) => { ready = undefined; throw error })
  return ready
}
