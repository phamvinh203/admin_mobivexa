import type { Pagination, ProductImage, ProductVariant } from '../ProductServices/ProductTypes'

/** Backend phân loại theo `lowThreshold`: hết hàng = 0, sắp hết = (0, threshold],
 *  còn hàng = > threshold. Gửi `all` thì không lọc gì. */
export type StockStatus = 'all' | 'in_stock' | 'low_stock' | 'out_of_stock'

export interface InventoryParams {
  page?: number
  limit?: number
  search?: string
  stockStatus?: StockStatus
  lowThreshold?: number
  brandSlug?: string
}

/** Endpoint tồn kho `select` hẹp hơn ProductVariant đầy đủ — không có productId,
 *  originalPrice, createdAt/updatedAt. Pick để đổi kiểu ở ProductVariant là lan
 *  sang đây, khỏi lệch hợp đồng trong im lặng. */
export interface InventoryVariant
  extends Pick<
    ProductVariant,
    'id' | 'sku' | 'color' | 'storage' | 'ram' | 'imageUrl' | 'stock' | 'isActive' | 'salePrice'
  > {
  product: {
    id: string
    name: string
    slug: string
    category: { name: string }
    brand: { name: string }
    /** Backend chỉ lấy ảnh cover, take: 1. */
    images: Pick<ProductImage, 'url'>[]
  }
}

/** Summary được backend cache 60 giây nên có thể trễ so với danh sách sau khi
 *  sửa tồn kho. */
export interface InventorySummary {
  totalVariants: number
  totalStock: number
  outOfStock: number
  lowStock: number
  inStock: number
}

export interface InventoryResponse {
  variants: InventoryVariant[]
  summary: InventorySummary
  pagination: Pagination
}

/** Giá trị khởi tạo cho ô "ngưỡng sắp hết". Trang luôn gửi `lowThreshold` tường
 *  minh nên hằng số này không có nghĩa vụ bám theo mặc định của backend. */
export const DEFAULT_LOW_THRESHOLD = 5
