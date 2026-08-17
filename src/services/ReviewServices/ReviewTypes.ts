import type { Pagination } from '../ProductServices/ProductTypes'

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface ReviewPhoto {
  id: string
  url: string
}

/** Shape của endpoint admin (REVIEW_ADMIN_INCLUDE ở review.service.ts): kèm
 *  người viết, sản phẩm, ảnh và số lượt "hữu ích". Endpoint reply trả về đúng
 *  shape này nên FE thay được cả dòng bằng response. */
export interface AdminReview {
  id: string
  orderItemId: string
  userId: string
  productId: string
  variantId: string | null
  rating: number
  content: string
  status: ReviewStatus
  replyContent: string | null
  repliedAt: string | null
  createdAt: string
  updatedAt: string
  user: { id: string; fullName: string; email: string }
  product: { id: string; name: string; slug: string }
  photos: ReviewPhoto[]
  _count: { helpful: number }
}

export interface ReviewListParams {
  page?: number
  limit?: number
  status?: ReviewStatus
  /** 1–5; backend bỏ qua giá trị ngoài khoảng. */
  rating?: number
  productId?: string
}

export interface ReviewListResponse {
  reviews: AdminReview[]
  pagination: Pagination
}

export interface ReplyReviewPayload {
  /** 1–1000 ký tự sau khi trim — validator backend chặn nếu rỗng. */
  content: string
}
