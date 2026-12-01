import type { ResultSetHeader, RowDataPacket } from 'mysql2'

import { db } from '../config/db.js'

export interface OrderItemRow extends RowDataPacket {
  id: number
  order_id: number
  product_variant_id: number
  product_name: string
  size: string
  color: string
  unit_price: string
  quantity: number
  subtotal: string
}

export const getUserCartCheckoutRows = async (userId: number) => {
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT
      ci.id AS cart_item_id,
      ci.quantity,
      pv.id AS variant_id,
      pv.product_id,
      pv.size,
      pv.color,
      pv.stock_quantity,
      p.name AS product_name,
      COALESCE(pv.price_override, p.sale_price, p.base_price) AS unit_price
    FROM cart_items ci
    INNER JOIN product_variants pv ON pv.id = ci.product_variant_id
    INNER JOIN products p ON p.id = pv.product_id
    WHERE ci.user_id = ?`,
    [userId],
  )

  return rows
}

export const getAddressByIdForUser = async (userId: number, addressId: number) => {
  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT id FROM addresses WHERE id = ? AND user_id = ? LIMIT 1',
    [addressId, userId],
  )

  return rows[0] ?? null
}

export const createAddressForUser = async (userId: number, address: {
  fullName: string
  phone?: string
  line1: string
  line2?: string
  city: string
  state?: string
  postalCode: string
  country: string
  isDefault?: boolean
}) => {
  const [result] = await db.execute<ResultSetHeader>(
    `INSERT INTO addresses (user_id, full_name, phone, line_1, line_2, city, state, postal_code, country, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      address.fullName,
      address.phone ?? null,
      address.line1,
      address.line2 ?? null,
      address.city,
      address.state ?? null,
      address.postalCode,
      address.country,
      address.isDefault ? 1 : 0,
    ],
  )

  return result.insertId
}

export const insertOrder = async (orderData: {
  userId: number
  addressId: number
  orderNumber: string
  subtotal: number
  shippingCost: number
  total: number
  paymentMethod: string
}) => {
  const [result] = await db.execute<ResultSetHeader>(
    'INSERT INTO orders (user_id, address_id, order_number, subtotal, shipping_cost, total, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [
      orderData.userId,
      orderData.addressId,
      orderData.orderNumber,
      orderData.subtotal,
      orderData.shippingCost,
      orderData.total,
      orderData.paymentMethod,
    ],
  )

  return result.insertId
}

export const insertOrderItems = async (orderId: number, items: Array<{ variantId: number; productName: string; size: string; color: string; unitPrice: number; quantity: number; subtotal: number }>) => {
  await Promise.all(
    items.map((item) =>
      db.execute(
        'INSERT INTO order_items (order_id, product_variant_id, product_name, size, color, unit_price, quantity, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          orderId,
          item.variantId,
          item.productName,
          item.size,
          item.color,
          item.unitPrice,
          item.quantity,
          item.subtotal,
        ],
      ),
    ),
  )
}

export const reduceStockForItems = async (items: Array<{ variantId: number; quantity: number }>) => {
  await Promise.all(
    items.map((item) =>
      db.execute('UPDATE product_variants SET stock_quantity = stock_quantity - ? WHERE id = ?', [
        item.quantity,
        item.variantId,
      ]),
    ),
  )
}

export const clearCartForUser = async (userId: number) => {
  await db.execute('DELETE FROM cart_items WHERE user_id = ?', [userId])
}

export const getOrdersForUser = async (userId: number) => {
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT o.*, a.city, a.country
     FROM orders o
     INNER JOIN addresses a ON a.id = o.address_id
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [userId],
  )

  return rows
}

export const getOrderById = async (orderId: number, userId: number) => {
  const [rows] = await db.execute<RowDataPacket[]>(
    `SELECT o.*, a.city, a.country
     FROM orders o
     INNER JOIN addresses a ON a.id = o.address_id
     WHERE o.id = ? AND o.user_id = ?
     LIMIT 1`,
    [orderId, userId],
  )

  return rows[0] ?? null
}

export const getOrderItemsByOrderId = async (orderId: number) => {
  const [rows] = await db.execute<OrderItemRow[]>(
    'SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC',
    [orderId],
  )

  return rows
}
