import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import type { RowDataPacket } from 'mysql2'
import mysql from 'mysql2/promise'

import { env } from './env.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export const db = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  multipleStatements: true,
})

export async function testDatabaseConnection() {
  const [rows] = await db.execute('SELECT 1 AS ok')
  return rows
}

export async function ensureSeedData() {
  const [rows] = await db.execute<RowDataPacket[]>('SELECT COUNT(*) AS total FROM products')

  if (rows[0] && Number((rows[0] as { total?: number }).total) > 0) {
    return
  }

  const seedPath = path.join(__dirname, '..', 'db', 'seed.sql')
  const seedSql = await fs.readFile(seedPath, 'utf8')

  await db.query(seedSql)
  console.log('Seed data inserted into the product catalog.')
}
