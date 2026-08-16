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
