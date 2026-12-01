import type { NextFunction, Request, Response } from 'express'
import { z } from 'zod'

import { AppError } from '../middleware/errorHandler.js'
import { createOrder, getOrderDetail, getOrders } from '../services/order.service.js'

const addressSchema = z.object({
  fullName: z.string().trim().min(1),
  phone: z.string().trim().optional(),
  line1: z.string().trim().min(1),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(1),
  state: z.string().trim().optional(),
  postalCode: z.string().trim().min(1),
  country: z.string().trim().min(1),
  isDefault: z.boolean().optional(),
})

const checkoutSchema = z.object({
  addressId: z.coerce.number().int().positive().optional(),
  address: addressSchema.optional(),
  paymentMethod: z.string().trim().min(1),
  shippingCost: z.coerce.number().min(0).max(1000).optional(),
})

export const createCheckoutOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'))
    }

    const payload = checkoutSchema.parse(req.body)
    const order = await createOrder(req.user.id, payload)

    return res.status(201).json({
      success: true,
      data: order,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'Validation error', error.issues))
    }

    return next(error)
  }
}

export const getUserOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'))
    }

    const orders = await getOrders(req.user.id)

    return res.status(200).json({
      success: true,
      data: orders,
    })
  } catch (error) {
    return next(error)
  }
}

export const getSingleOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'))
    }

    const orderId = z.coerce.number().int().positive().parse(req.params.id)
    const order = await getOrderDetail(req.user.id, orderId)

    return res.status(200).json({
      success: true,
      data: order,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'Validation error', error.issues))
    }

    return next(error)
  }
}
