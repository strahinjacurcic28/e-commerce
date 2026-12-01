import type { RowDataPacket } from 'mysql2'

import { db } from '../config/db.js'

export interface ProductListFilter {
  category?: string
  search?: string
  maxPrice?: number
  size?: string
  sort?: 'featured' | 'low-high' | 'high-low' | 'newest'
}

interface ProductRow extends RowDataPacket {
  id: number
  category_id: number
  category_name: string
  category_slug: string
  name: string
  slug: string
  description: string
  base_price: string
  sale_price: string | null
  material: string | null
  featured: number
  is_active: number
  rating: string
  reviews_count: number
  created_at: Date
  updated_at: Date
}

interface ProductVariantRow extends RowDataPacket {
  id: number
  product_id: number
  size: string
  color: string
  sku: string
  stock_quantity: number
  price_override: string | null
  is_active: number
}

interface ProductImageRow extends RowDataPacket {
  id: number
  product_id: number
  url: string
  is_primary: number
}

export const getCategories = async () => {
  const [rows] = await db.execute<RowDataPacket[]>(
    'SELECT id, name, slug, description, created_at FROM categories ORDER BY name ASC',
  )

  return rows as Array<{
    id: number
    name: string
    slug: string
    description: string | null
    created_at: Date
  }>
}

export const getProducts = async (filters: ProductListFilter = {}) => {
  const { category, search, maxPrice, size, sort = 'featured' } = filters

  const clauses: string[] = ['p.is_active = 1']
  const values: Array<string | number> = []

  if (category) {
    clauses.push('LOWER(c.slug) = LOWER(?) OR LOWER(c.name) = LOWER(?)')
    values.push(category, category)
  }

  if (search) {
    clauses.push('(LOWER(p.name) LIKE ? OR LOWER(p.description) LIKE ?)')
    values.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`)
  }

  if (maxPrice !== undefined) {
    clauses.push('(COALESCE(p.sale_price, p.base_price) <= ?)')
    values.push(maxPrice)
  }

  if (size) {
    clauses.push('EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = 1 AND pv.size = ?)')
    values.push(size)
  }

  const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : ''

  let orderBy = 'ORDER BY p.featured DESC, p.created_at DESC'

  if (sort === 'low-high') {
    orderBy = 'ORDER BY COALESCE(p.sale_price, p.base_price) ASC'
  }

  if (sort === 'high-low') {
    orderBy = 'ORDER BY COALESCE(p.sale_price, p.base_price) DESC'
  }

  if (sort === 'newest') {
    orderBy = 'ORDER BY p.created_at DESC'
  }

  const [rows] = await db.execute<ProductRow[]>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ${whereClause}
     ${orderBy}`,
    values,
  )

  return rows
}

export const getFeaturedProducts = async () => {
  const [rows] = await db.execute<ProductRow[]>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.is_active = 1 AND p.featured = 1
     ORDER BY p.created_at DESC
     LIMIT 8`,
  )

  return rows
}

export const getProductById = async (id: number) => {
  const [rows] = await db.execute<ProductRow[]>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = ? AND p.is_active = 1
     LIMIT 1`,
    [id],
  )

  return rows[0] ?? null
}

export const getProductVariants = async (productId: number) => {
  const [rows] = await db.execute<ProductVariantRow[]>(
    'SELECT * FROM product_variants WHERE product_id = ? AND is_active = 1 ORDER BY FIELD(size, ' +
      '"XS","S","M","L","XL","One Size","36","37","38","39","40","41","42") ASC, color ASC',
    [productId],
  )

  return rows
}

export const getProductImages = async (productId: number) => {
  const [rows] = await db.execute<ProductImageRow[]>(
    'SELECT * FROM product_images WHERE product_id = ? ORDER BY is_primary DESC, id ASC',
    [productId],
  )

  return rows
}

export const getProductVariantById = async (productId: number, size: string, color: string) => {
  const [rows] = await db.execute<ProductVariantRow[]>(
    'SELECT * FROM product_variants WHERE product_id = ? AND size = ? AND color = ? AND is_active = 1 LIMIT 1',
    [productId, size, color],
  )

  return rows[0] ?? null
}

export const getProductVariantByVariantId = async (variantId: number) => {
  const [rows] = await db.execute<ProductVariantRow[]>(
    'SELECT * FROM product_variants WHERE id = ? AND is_active = 1 LIMIT 1',
    [variantId],
  )

  return rows[0] ?? null
}
