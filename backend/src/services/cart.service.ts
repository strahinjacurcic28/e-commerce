import { AppError } from '../middleware/errorHandler.js'
import { addOrUpdateCartItem, clearCart, deleteCartItem, getCartItemsByUserId, updateCartItemQuantity } from '../repositories/cart.repository.js'
import { getProductVariantById, getProductVariantByVariantId } from '../repositories/product.repository.js'

export const getUserCart = async (userId: number) => {
  const rows = await getCartItemsByUserId(userId)

  const items = rows.map((item) => ({
    id: item.cart_item_id,
    productId: item.product_id,
    productName: item.product_name,
    productSlug: item.product_slug,
    category: item.category_name,
    variantId: item.variant_id,
    size: item.size,
    color: item.color,
    image: item.image_url ?? '',
    quantity: item.quantity,
    stock: item.stock_quantity,
    price: Number(item.price),
    subtotal: Number(item.price) * item.quantity,
  }))

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0)

  return {
    items,
    subtotal,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
  }
}

export const addToCart = async (userId: number, productId: number, size: string, color: string, quantity: number) => {
  if (!productId || !size || !color) {
    throw new AppError(400, 'Product, size, and color are required')
  }

  if (quantity <= 0) {
    throw new AppError(400, 'Quantity must be greater than zero')
  }

  const variant = await getProductVariantById(productId, size, color)

  if (!variant) {
    throw new AppError(404, 'Selected variant not found')
  }

  if (variant.stock_quantity < quantity) {
    throw new AppError(400, `Only ${variant.stock_quantity} items available for this variant`)
  }

  await addOrUpdateCartItem(userId, variant.id, quantity)

  return getUserCart(userId)
}

export const updateCartItem = async (userId: number, cartItemId: number, quantity: number) => {
  if (quantity <= 0) {
    await deleteCartItem(userId, cartItemId)
    return getUserCart(userId)
  }

  const rows = await getCartItemsByUserId(userId)
  const target = rows.find((item) => item.cart_item_id === cartItemId)

  if (!target) {
    throw new AppError(404, 'Cart item not found')
  }

  const variant = await getProductVariantByVariantId(target.variant_id)

  if (!variant) {
    throw new AppError(404, 'Selected product variant no longer exists')
  }

  if (quantity > variant.stock_quantity) {
    throw new AppError(400, `Only ${variant.stock_quantity} units available for this variant`)
  }

  await updateCartItemQuantity(userId, cartItemId, quantity)

  return getUserCart(userId)
}

export const removeCartItem = async (userId: number, cartItemId: number) => {
  await deleteCartItem(userId, cartItemId)
  return getUserCart(userId)
}

export const clearUserCart = async (userId: number) => {
  await clearCart(userId)
  return getUserCart(userId)
}
