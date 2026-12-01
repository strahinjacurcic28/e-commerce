import type { RowDataPacket } from 'mysql2'

import { db } from '../config/db.js'

export interface CartItemRecord extends RowDataPacket {
  cart_item_id: number
  product_id: number
  product_name: string
  product_slug: string
  category_name: string
  variant_id: number
  size: string
  color: string
  stock_quantity: number
  price: string
  quantity: number
  image_url: string | null
}

export const getCartItemsByUserId = async (userId: number) => {
  const [rows] = await db.execute<CartItemRecord[]>(
    `SELECT
      ci.id AS cart_item_id,
      p.id AS product_id,
      p.name AS product_name,
      p.slug AS product_slug,
      c.name AS category_name,
      pv.id AS variant_id,
      pv.size,
      pv.color,
      pv.stock_quantity,
      COALESCE(pv.price_override, p.sale_price, p.base_price) AS price,
      ci.quantity,
      (
        SELECT pi.url
        FROM product_images pi
        WHERE pi.product_id = p.id
        ORDER BY pi.is_primary DESC, pi.id ASC
        LIMIT 1
      ) AS image_url
    FROM cart_items ci
    INNER JOIN product_variants pv ON pv.id = ci.product_variant_id
    INNER JOIN products p ON p.id = pv.product_id
    INNER JOIN categories c ON c.id = p.category_id
    WHERE ci.user_id = ?
    ORDER BY ci.updated_at DESC`,
    [userId],
  )

  return rows
}

export const addOrUpdateCartItem = async (userId: number, variantId: number, quantity: number) => {
  const [existing] = await db.execute<RowDataPacket[]>(
    'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_variant_id = ? LIMIT 1',
    [userId, variantId],
  )

  if ((existing as RowDataPacket[]).length > 0) {
    const cartItem = (existing as RowDataPacket[])[0]
    const nextQuantity = Number(cartItem.quantity) + quantity

    await db.execute('UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
      nextQuantity,
      cartItem.id,
    ])

    return { id: cartItem.id, quantity: nextQuantity }
  }

  const [result] = await db.execute(
    'INSERT INTO cart_items (user_id, product_variant_id, quantity) VALUES (?, ?, ?)',
    [userId, variantId, quantity],
  )

  return { id: Number((result as { insertId?: number }).insertId ?? 0), quantity }
}

export const updateCartItemQuantity = async (userId: number, cartItemId: number, quantity: number) => {
  await db.execute(
    'UPDATE cart_items SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
    [quantity, cartItemId, userId],
  )
}

export const deleteCartItem = async (userId: number, cartItemId: number) => {
  await db.execute('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [cartItemId, userId])
}

export const clearCart = async (userId: number) => {
  await db.execute('DELETE FROM cart_items WHERE user_id = ?', [userId])
}
