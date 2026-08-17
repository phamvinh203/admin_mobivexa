import type { Category } from '../CategoryServices/CategoryTypes'
import type { Brand } from '../BrandServices/BrandTypes'

/** Dạng rút gọn của category/brand/tag mà endpoint listing trả kèm. */
export interface EntityRef {
  id: string
  name: string
  slug: string
}

export type CategoryRef = EntityRef
export type BrandRef = EntityRef
export type TagRef = EntityRef

/** Mọi endpoint ghi đều trả về ít nhất một `message`. */
export interface MessageResponse {
  message: string
}

export interface ProductTagEntry {
  productId: string
  tagId: string
  tag: TagRef
}

// originalPrice/salePrice are Prisma Decimal — serialized as strings over JSON
export interface ProductVariant {
  id: string
  productId: string
  sku: string
  color: string | null
  storage: string | null
  ram: string | null
  imageUrl: string | null
  originalPrice: string
  salePrice: string
  stock: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductImage {
  id: string
  productId: string
  url: string
  publicId: string
  isCover: boolean
  sortOrder: number
  createdAt: string
}

export interface ProductSpec {
  id: string
  productId: string
  label: string
  value: string
  sortOrder: number
  createdAt: string
}

// Shape returned by the list endpoint (lighter category/brand refs, cover image only)
export interface ProductListItem {
  id: string
  name: string
  slug: string
  description: string | null
  categoryId: string
  brandId: string
  isActive: boolean
  isFeatured: boolean
  createdAt: string
  updatedAt: string
  category: CategoryRef
  brand: BrandRef
  variants: ProductVariant[]
  images: ProductImage[]
}

// Shape returned by the detail endpoint (full category/brand, tags, specs)
export interface Product extends Omit<ProductListItem, 'category' | 'brand'> {
  category: Category
  brand: Brand
  productTags: ProductTagEntry[]
  specs: ProductSpec[]
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ProductListParams {
  page?: number
  limit?: number
  category?: string
  brand?: string
  search?: string
  isActive?: 'true' | 'false'
  isFeatured?: 'true' | 'false'
  sort?: 'newest' | 'oldest' | 'name_asc' | 'name_desc'
}

export interface ProductListResponse {
  products: ProductListItem[]
  pagination: Pagination
}

export interface ProductDetailResponse {
  product: Product
}

export interface VariantInput {
  sku: string
  color?: string
  storage?: string
  ram?: string
  imageUrl?: string
  originalPrice: number
  salePrice: number
  stock?: number
  isActive?: boolean
}

export type UpdateVariantInput = Partial<VariantInput>

export interface SpecInput {
  label: string
  value: string
}

export interface CreateProductPayload {
  name: string
  slug?: string
  description?: string
  categoryId: string
  brandId: string
  isActive?: boolean
  isFeatured?: boolean
  tagIds?: string[]
  variants: VariantInput[]
  specs?: SpecInput[]
  images?: File[]
}

// Update chỉ đụng tới thông tin cơ bản + có thể thêm ảnh mới — variants/specs có endpoint riêng
export type UpdateProductPayload = Partial<Omit<CreateProductPayload, 'variants' | 'specs' | 'images'>> & {
  images?: File[]
}

export interface ProductMutationResponse extends MessageResponse {
  product: Product
}

// toggle status/featured chỉ trả về slug, không trả cả entity
export interface ToggleProductResponse extends MessageResponse {
  product: { slug: string }
}

export interface UploadImagesResponse extends MessageResponse {
  count: number
}

export interface SetCoverResponse extends MessageResponse {
  images: ProductImage[]
}

export interface ReplaceSpecsResponse extends MessageResponse {
  specs: ProductSpec[]
}

export interface VariantMutationResponse extends MessageResponse {
  variant: ProductVariant
}

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'oldest', label: 'Cũ nhất' },
  { value: 'name_asc', label: 'Tên A-Z' },
  { value: 'name_desc', label: 'Tên Z-A' },
] as const
