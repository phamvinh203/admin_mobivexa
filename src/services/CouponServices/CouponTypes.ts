import type { MessageResponse, Pagination } from '../ProductServices/ProductTypes'

export type CouponType = 'PERCENT' | 'FIXED'

/** running = đang chạy | scheduled = chưa tới ngày | expired = đã qua ngày.
 *  Khớp CouponStatusFilter ở backend (types/coupon.type.ts). */
export type CouponStatusFilter = 'running' | 'scheduled' | 'expired'

/** value/maxDiscount/minOrderValue là Prisma Decimal — sang JSON thành chuỗi,
 *  cùng quy ước với giá sản phẩm (xem ProductTypes). */
export interface Coupon {
  id: string
  code: string
  description: string | null
  type: CouponType
  value: string
  maxDiscount: string | null
  minOrderValue: string
  /** null = không giới hạn tổng lượt dùng. */
  usageLimit: number | null
  usedCount: number
  startsAt: string
  endsAt: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  /** Số dòng trong coupon_usages. Backend chặn xoá bằng 409 khi > 0, nên UI dùng
   *  nó để khoá sẵn nút xoá thay vì để người dùng bấm rồi mới nhận lỗi. */
  _count: { usages: number }
}

export interface CouponListParams {
  page?: number
  limit?: number
  search?: string
  status?: CouponStatusFilter
  isActive?: boolean
}

export interface CouponListResponse {
  coupons: Coupon[]
  pagination: Pagination
}

/** Gửi lên dạng JSON, không phải multipart — coupon không có ảnh. Vì vậy `null`
 *  đi thẳng tới backend đúng nghĩa "xoá giá trị này", không cần quy ước chuỗi rỗng
 *  như buildFormData. */
export interface CouponFormValues {
  code: string
  description?: string
  type: CouponType
  value: number
  /** null = gỡ trần giảm. Backend từ chối nếu gửi kèm type FIXED. */
  maxDiscount?: number | null
  minOrderValue?: number
  /** null = bỏ giới hạn lượt dùng. */
  usageLimit?: number | null
  startsAt: string
  endsAt: string
  isActive?: boolean
}

export interface CouponMutationResponse extends MessageResponse {
  coupon: Coupon
}
