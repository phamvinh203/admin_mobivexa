export interface BlogCategory {
  id: string
  name: string
  slug: string
  description: string | null
  parentId: string | null
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  /** Chỉ có ở endpoint admin — `posts` chỉ đếm bài CHƯA xoá mềm (BR-blog-005). */
  _count?: { posts: number; children: number }
}

export interface BlogCategoryListResponse {
  categories: BlogCategory[]
}

export interface BlogCategoryFormValues {
  name: string
  slug?: string
  description?: string
  parentId?: string | null
  sortOrder?: number
  isActive?: boolean
}

export interface BlogCategoryMutationResponse {
  message: string
  category: BlogCategory
}

export interface MessageResponse {
  message: string
}
