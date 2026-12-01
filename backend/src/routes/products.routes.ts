import { Router } from 'express'

import { getCategories, getFeaturedProducts, getProduct, getProducts } from '../controllers/product.controller.js'

const router = Router()

router.get('/categories', getCategories)
router.get('/featured', getFeaturedProducts)
router.get('/', getProducts)
router.get('/:id', getProduct)

export default router
