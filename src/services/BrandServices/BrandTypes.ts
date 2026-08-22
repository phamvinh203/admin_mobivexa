export interface Brand {
  id: string
  name: string
  slug: string
  logoUrl: string | null
  logoPublicId: string | null
  description: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  /** Chỉ có ở endpoint admin. Dùng để biết thương hiệu còn ràng buộc dữ liệu (backend chặn xoá bằng 409). */
  _count?: { products: number }
}

export interface BrandListResponse {
  brands: Brand[]
}

export interface BrandFormValues {
  name: string
  slug?: string
  description?: string
  isActive?: boolean
  logo?: File | null
}

export interface BrandMutationResponse {
  message: string
  brand: Brand
}

export interface DeleteBrandResponse {
  message: string
}
