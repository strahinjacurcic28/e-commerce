import type { Request, Response, NextFunction } from 'express'
import { z } from 'zod'

import { AppError } from '../middleware/errorHandler.js'
import { getCatalog, getCatalogCategories, getProductDetail } from '../services/product.service.js'

const productListSchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
  maxPrice: z.coerce.number().min(0).max(10000).optional(),
  size: z.string().optional(),
  sort: z.enum(['featured', 'low-high', 'high-low', 'newest']).optional(),
})

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const filters = productListSchema.parse({
      category: req.query.category,
      search: req.query.search,
      maxPrice: req.query.maxPrice,
      size: req.query.size,
      sort: req.query.sort,
    })

    const products = await getCatalog(filters)

    return res.status(200).json({
      success: true,
      data: products,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'Validation error', error.issues))
    }

    return next(error)
  }
}

export const getCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await getCatalogCategories()

    return res.status(200).json({
      success: true,
      data: categories,
    })
  } catch (error) {
    return next(error)
  }
}

export const getProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const productId = z.coerce.number().int().positive().parse(req.params.id)
    const product = await getProductDetail(productId)

    return res.status(200).json({
      success: true,
      data: product,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return next(new AppError(400, 'Validation error', error.issues))
    }

    return next(error)
  }
}

export const getFeaturedProducts = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    return res.status(200).json({
      success: true,
      data: await getCatalog({ sort: 'featured' }),
    })
  } catch (error) {
    return next(error)
  }
}
