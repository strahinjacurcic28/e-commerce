import type { NextFunction, Request, Response } from 'express'
import { z } from 'zod'

import { AppError } from '../middleware/errorHandler.js'
import {
  addToCart,
  clearUserCart,
  getUserCart,
  removeCartItem as removeCartItemFromService,
  updateCartItem,
} from '../services/cart.service.js'

const addCartItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  size: z.string().trim().min(1),
  color: z.string().trim().min(1),
  quantity: z.coerce.number().int().min(1).max(50),
})

const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(50),
})

export const getCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'))
    }

    const cart = await getUserCart(req.user.id)

    return res.status(200).json({
      success: true,
      data: cart,
    })
  } catch (error) {
    return next(error)
  }
}

export const addCartItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'))
    }

    const payload = addCartItemSchema.parse(req.body)
    const cart = await addToCart(req.user.id, payload.productId, payload.size, payload.color, payload.quantity)

    return res.status(200).json({
      success: true,
      data: cart,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'Validation error', error.issues))
    }

    return next(error)
  }
}

export const updateCartItemQuantity = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'))
    }

    const cartItemId = z.coerce.number().int().positive().parse(req.params.id)
    const payload = updateCartItemSchema.parse(req.body)
    const cart = await updateCartItem(req.user.id, cartItemId, payload.quantity)

    return res.status(200).json({
      success: true,
      data: cart,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'Validation error', error.issues))
    }

    return next(error)
  }
}

export const removeCartItem = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'))
    }

    const cartItemId = z.coerce.number().int().positive().parse(req.params.id)
    const cart = await removeCartItemFromService(req.user.id, cartItemId)

    return res.status(200).json({
      success: true,
      data: cart,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'Validation error', error.issues))
    }

    return next(error)
  }
}

export const clearCart = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'))
    }

    const cart = await clearUserCart(req.user.id)

    return res.status(200).json({
      success: true,
      data: cart,
    })
  } catch (error) {
    return next(error)
  }
}
