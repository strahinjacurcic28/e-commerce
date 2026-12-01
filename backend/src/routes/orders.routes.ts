import { Router } from 'express'

import { createCheckoutOrder, getSingleOrder, getUserOrders } from '../controllers/order.controller.js'
import { protect } from '../middleware/auth.js'

const router = Router()

router.use(protect)
router.get('/', getUserOrders)
router.post('/', createCheckoutOrder)
router.get('/:id', getSingleOrder)

export default router
