export type BlogPostStatus = 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED'

/** Nhãn hiển thị — dùng chung cho chip trạng thái, bộ lọc danh sách và bảng
 *  chuyển trạng thái ở PublishPanel. Khớp đúng `srs/blog-states.md`. */
export const BLOG_STATUS_LABEL: Record<BlogPostStatus, string> = {
  DRAFT: 'Nháp',
  SCHEDULED: 'Đã hẹn lịch',
  PUBLISHED: 'Đã xuất bản',
  ARCHIVED: 'Lưu trữ',
}

/** Mã trường thiếu trả về trong `missingForPublish` (api-contract.md Mục 1.4) → nhãn tiếng Việt. */
export const MISSING_FIELD_LABEL: Record<string, string> = {
  title: 'Tiêu đề',
  slug: 'Slug',
  contentHtml: 'Nội dung',
  categoryId: 'Danh mục',
  contentType: 'Loại nội dung',
  coverImage: 'Ảnh đại diện',
}

export interface BlogAuthorRef {
  id: string
  fullName: string
}

export interface BlogCategoryLite {
  id: string
  name: string
  slug: string
}

export interface BlogTagRef {
  id: string
  name: string
  slug: string
}

export interface BlogFaqInput {
  question: string
  answer: string
}

export interface BlogFaq extends BlogFaqInput {
  id: string
  sortOrder: number
}

export interface BlogRelatedProductRef {
  id: string
  name: string
  slug: string
  imageUrl: string | null
  isActive: boolean
  sortOrder: number
}

export interface BlogRelatedPostRef {
  id: string
  title: string
  slug: string
  status: BlogPostStatus
  sortOrder: number
}

export interface AdminPostListItem {
  id: string
  title: string
  slug: string
  status: BlogPostStatus
  scheduledAt: string | null
  publishedAt: string | null
  contentType: string | null
  /** api-contract.md Mục 1.3 — chỉ `{id, name}`, không có `slug` (khác bản chi tiết). */
  category: { id: string; name: string } | null
  coverImageUrl: string | null
  authorDisplayName: string | null
  author: BlogAuthorRef | null
  updatedBy: BlogAuthorRef | null
  viewCount: number
  createdAt: string
  updatedAt: string
}

export interface AdminPostDetail {
  id: string
  title: string
  slug: string
  excerpt: string | null
  contentHtml: string
  status: BlogPostStatus
  scheduledAt: string | null
  publishedAt: string | null
  categoryId: string | null
  category: BlogCategoryLite | null
  contentType: string | null
  coverImageUrl: string | null
  coverImagePublicId: string | null
  authorDisplayName: string | null
  authorId: string | null
  author: BlogAuthorRef | null
  updatedById: string | null
  updatedBy: BlogAuthorRef | null
  readingTimeMinutes: number
  isReadingTimeManual: boolean
  seoTitle: string | null
  seoDescription: string | null
  seoKeywords: string | null
  canonicalUrl: string | null
  viewCount: number
  createdAt: string
  updatedAt: string
  tags: BlogTagRef[]
  products: BlogRelatedProductRef[]
  relatedPosts: BlogRelatedPostRef[]
  faqs: BlogFaq[]
  /** Rỗng = đủ điều kiện xuất bản (BR-blog-007). */
  missingForPublish: string[]
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface BlogPostListParams {
  page?: number
  limit?: number
  status?: BlogPostStatus
  categoryId?: string
  contentType?: string
  authorId?: string
  search?: string
  sort?: 'updated' | 'created' | 'published'
}

export interface BlogPostListResponse {
  posts: AdminPostListItem[]
  pagination: Pagination
}

export interface BlogPostDetailResponse {
  post: AdminPostDetail
}

/** Body chung cho tạo (3.3) và sửa (3.4) — mọi field tuỳ chọn khi sửa; khi tạo
 *  chỉ `title` thực sự bắt buộc (FR-blog-001, DEC-blog-20). */
export interface BlogPostFormPayload {
  title?: string
  slug?: string
  excerpt?: string | null
  contentHtml?: string
  categoryId?: string | null
  contentType?: string | null
  authorDisplayName?: string | null
  readingTimeMinutes?: number | null
  seoTitle?: string | null
  seoDescription?: string | null
  seoKeywords?: string | null
  canonicalUrl?: string | null
  tagIds?: string[]
  productIds?: string[]
  relatedPostIds?: string[]
  faqs?: BlogFaqInput[]
}

export interface MessageResponse {
  message: string
}

export interface BlogPostMutationResponse extends MessageResponse {
  post: AdminPostDetail
}

export interface BlogPostStatusPayload {
  status: BlogPostStatus
  /** Bắt buộc khi `status: 'SCHEDULED'` — ISO 8601 có múi giờ. */
  scheduledAt?: string
}

export interface BlogPostStatusResult {
  id: string
  status: BlogPostStatus
  scheduledAt: string | null
  publishedAt: string | null
  updatedAt: string
}

export interface BlogPostStatusResponse extends MessageResponse {
  post: BlogPostStatusResult
}

export interface CoverImageResult {
  id: string
  coverImageUrl: string
  updatedAt: string
}

export interface CoverImageResponse extends MessageResponse {
  post: CoverImageResult
}

export interface PreviewTokenResponse {
  token: string
  /** `null` khi `FRONTEND_URL` chưa cấu hình hợp lệ (NFR-blog-013) — vẫn 200. */
  previewUrl: string | null
  expiresAt: string
}

export interface UploadContentImageResponse {
  url: string
  publicId: string
}

export interface BlogProductOption {
  id: string
  name: string
  slug: string
  imageUrl: string | null
  isActive: boolean
}

export interface BlogProductOptionsResponse {
  products: BlogProductOption[]
}

export interface BlogContentTypeOption {
  value: string
  label: string
}

export interface BlogContentTypesResponse {
  contentTypes: BlogContentTypeOption[]
}
