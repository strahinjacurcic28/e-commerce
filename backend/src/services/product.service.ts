import { AppError } from '../middleware/errorHandler.js'
import {
  getCategories,
  getFeaturedProducts,
  getProductById,
  getProductImages,
  getProductVariants,
  getProducts,
  type ProductListFilter,
} from '../repositories/product.repository.js'

export interface ProductDetailResponse {
  id: number
  category: string
  categorySlug: string
  name: string
  slug: string
  description: string
  price: number
  salePrice: number | null
  material: string | null
  rating: number
  reviewsCount: number
  featured: boolean
  stock: number
  image: string
  gallery: string[]
  colors: string[]
  sizes: string[]
}

const normalizePrice = (value: string | null | undefined) => {
  if (value === null || value === undefined) {
    return 0
  }

  return Number(value)
}

const normalizeProduct = (row: Awaited<ReturnType<typeof getProducts>>[number]) => ({
  id: row.id,
  category: row.category_name,
  categorySlug: row.category_slug,
  name: row.name,
  slug: row.slug,
  description: row.description,
  price: normalizePrice(row.base_price),
  salePrice: row.sale_price ? normalizePrice(row.sale_price) : null,
  material: row.material,
  rating: Number(row.rating),
  reviewsCount: row.reviews_count,
  featured: Boolean(row.featured),
  image: '',
  gallery: [] as string[],
  colors: [] as string[],
  sizes: [] as string[],
})

export const getCatalog = async (filters: ProductListFilter = {}) => {
  const rows = await getProducts(filters)

  const products = await Promise.all(
    rows.map(async (row) => {
      const baseProduct = normalizeProduct(row)
      const [images, variants] = await Promise.all([getProductImages(row.id), getProductVariants(row.id)])

      const primaryImage = images.find((image) => image.is_primary === 1)?.url ?? images[0]?.url ?? ''

      return {
        ...baseProduct,
        image: primaryImage,
        gallery: images.map((image) => image.url),
        colors: [...new Set(variants.map((variant) => variant.color))],
        sizes: variants.map((variant) => variant.size),
        stock: variants.reduce((sum, variant) => sum + variant.stock_quantity, 0),
      }
    }),
  )

  return products
}

export const getCatalogCategories = async () => {
  return getCategories()
}

export const getFeaturedCatalog = async () => {
  const rows = await getFeaturedProducts()

  return getCatalog({ sort: 'featured' })
}

export const getProductDetail = async (id: number) => {
  const productRow = await getProductById(id)

  if (!productRow) {
    throw new AppError(404, 'Product not found')
  }

  const [images, variants] = await Promise.all([getProductImages(id), getProductVariants(id)])

  const product: ProductDetailResponse = {
    id: productRow.id,
    category: productRow.category_name,
    categorySlug: productRow.category_slug,
    name: productRow.name,
    slug: productRow.slug,
    description: productRow.description,
    price: normalizePrice(productRow.base_price),
    salePrice: productRow.sale_price ? normalizePrice(productRow.sale_price) : null,
    material: productRow.material,
    rating: Number(productRow.rating),
    reviewsCount: productRow.reviews_count,
    featured: Boolean(productRow.featured),
    stock: variants.reduce((sum, variant) => sum + variant.stock_quantity, 0),
    image: images.find((image) => image.is_primary === 1)?.url ?? images[0]?.url ?? '',
    gallery: images.map((image) => image.url),
    colors: [...new Set(variants.map((variant) => variant.color))],
    sizes: [...new Set(variants.map((variant) => variant.size))],
  }

  return product
}
