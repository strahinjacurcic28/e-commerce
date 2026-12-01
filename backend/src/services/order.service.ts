import { db } from '../config/db.js'
import { AppError } from '../middleware/errorHandler.js'
import {
  clearCartForUser,
  createAddressForUser,
  getAddressByIdForUser,
  getOrderById,
  getOrderItemsByOrderId,
  getOrdersForUser,
  getUserCartCheckoutRows,
  insertOrder,
  insertOrderItems,
  reduceStockForItems,
} from '../repositories/order.repository.js'

export interface CheckoutPayload {
  addressId?: number
  address?: {
    fullName: string
    phone?: string
    line1: string
    line2?: string
    city: string
    state?: string
    postalCode: string
    country: string
    isDefault?: boolean
  }
  paymentMethod: string
  shippingCost?: number
}

export const createOrder = async (userId: number, payload: CheckoutPayload) => {
  const { addressId: providedAddressId, address, paymentMethod, shippingCost = 0 } = payload

  let addressId = providedAddressId

  if (!addressId && !address) {
    throw new AppError(400, 'Shipping address is required')
  }

  if (!addressId && address) {
    addressId = await createAddressForUser(userId, {
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      isDefault: address.isDefault ?? true,
    })
  }

  if (!addressId) {
    throw new AppError(400, 'Shipping address is required')
  }

  const addressRecord = await getAddressByIdForUser(userId, addressId)

  if (!addressRecord) {
    throw new AppError(404, 'Address not found')
  }

  const cartItems = await getUserCartCheckoutRows(userId)

  if (cartItems.length === 0) {
    throw new AppError(400, 'Your cart is empty')
  }

  const normalizedItems = cartItems.map((item) => ({
    cartItemId: Number(item.cart_item_id),
    variantId: Number(item.variant_id),
    productId: Number(item.product_id),
    productName: String(item.product_name),
    size: String(item.size),
    color: String(item.color),
    quantity: Number(item.quantity),
    stockQuantity: Number(item.stock_quantity),
    unitPrice: Number(item.unit_price),
  }))

  for (const item of normalizedItems) {
    if (item.quantity > item.stockQuantity) {
      throw new AppError(400, `Not enough stock for ${item.productName} (${item.size}/${item.color})`)
    }
  }

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const total = subtotal + shippingCost
  const orderNumber = `NOVA-${Date.now()}`

  const connection = await db.getConnection()

  try {
    await connection.beginTransaction()

    const orderId = await insertOrder({
      userId,
      addressId,
      orderNumber,
      subtotal,
      shippingCost,
      total,
      paymentMethod,
    })

    await insertOrderItems(
      orderId,
      normalizedItems.map((item) => ({
        variantId: item.variantId,
        productName: item.productName,
        size: item.size,
        color: item.color,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        subtotal: Number((item.unitPrice * item.quantity).toFixed(2)),
      })),
    )

    await reduceStockForItems(
      normalizedItems.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
      })),
    )

    await clearCartForUser(userId)
    await connection.commit()

    return {
      id: orderId,
      orderNumber,
      subtotal,
      shippingCost,
      total,
      status: 'pending',
      paymentMethod,
    }
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const getOrders = async (userId: number) => {
  const rows = await getOrdersForUser(userId)

  return rows.map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    subtotal: Number(row.subtotal),
    shippingCost: Number(row.shipping_cost),
    total: Number(row.total),
    paymentMethod: row.payment_method,
    createdAt: row.created_at,
    city: row.city,
    country: row.country,
  }))
}

export const getOrderDetail = async (userId: number, orderId: number) => {
  const order = await getOrderById(orderId, userId)

  if (!order) {
    throw new AppError(404, 'Order not found')
  }

  const items = await getOrderItemsByOrderId(orderId)

  return {
    id: order.id,
    orderNumber: order.order_number,
    status: order.status,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shipping_cost),
    total: Number(order.total),
    paymentMethod: order.payment_method,
    createdAt: order.created_at,
    items: items.map((item) => ({
      id: item.id,
      productName: item.product_name,
      size: item.size,
      color: item.color,
      unitPrice: Number(item.unit_price),
      quantity: item.quantity,
      subtotal: Number(item.subtotal),
    })),
  }
}
