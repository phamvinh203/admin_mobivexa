export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
  imagePublicId: string | null
  parentId: string | null
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  /** Chỉ có ở endpoint admin. Dùng để biết danh mục còn ràng buộc dữ liệu (backend chặn xoá bằng 409). */
  _count?: { children: number; products: number }
}

export interface CategoryListResponse {
  categories: Category[]
}

export interface CategoryFormValues {
  name: string
  slug?: string
  description?: string
  parentId?: string | null
  sortOrder?: number
  isActive?: boolean
  image?: File | null
}

export interface CategoryMutationResponse {
  message: string
  category: Category
}

export interface DeleteCategoryResponse {
  message: string
}
