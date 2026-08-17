import { BRAND } from '../../config/brand'
import type { StatusTone } from '../common/chipTone'
import type { OrderStatus, PaymentMethod, PaymentStatus } from '../../services/OrderServices/OrderTypes'

/** Nguồn sự thật duy nhất cho nhãn + màu trạng thái đơn. Dropdown lọc, chip trên
 *  dòng, menu thao tác và dialog chi tiết đều đọc từ đây nên không lệch nhau. */
export const ORDER_STATUS_META: Record<OrderStatus, StatusTone> = {
  PENDING: { label: 'Chờ xác nhận', color: BRAND.gold },
  CONFIRMED: { label: 'Đã xác nhận', color: BRAND.ink },
  SHIPPING: { label: 'Đang giao', color: BRAND.blue },
  DELIVERED: { label: 'Đã giao', color: BRAND.teal },
  CANCELLED: { label: 'Đã huỷ', color: BRAND.danger },
}

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_META) as OrderStatus[]

/** Bản sao của VALID_TRANSITIONS trong order.service.ts — dùng để chỉ hiện những
 *  bước chuyển backend chấp nhận, thay vì để admin bấm rồi ăn lỗi 400. */
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPING', 'CANCELLED'],
  SHIPPING: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
}

/** Trạng thái có thể là đích của một bước chuyển. Không đơn nào quay lại PENDING,
 *  còn CANCELLED đi đường riêng vì bắt buộc nhập lý do. */
export type TransitionTarget = Exclude<OrderStatus, 'PENDING' | 'CANCELLED'>

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusTone> = {
  UNPAID: { label: 'Chưa thanh toán', color: BRAND.slate },
  PAID: { label: 'Đã thanh toán', color: BRAND.teal },
  REFUNDED: { label: 'Đã hoàn tiền', color: BRAND.gold },
}

export const PAYMENT_STATUSES = Object.keys(PAYMENT_STATUS_META) as PaymentStatus[]

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  COD: 'Thanh toán khi nhận hàng',
  BANK_TRANSFER: 'Chuyển khoản',
}

export const PAYMENT_METHODS = Object.keys(PAYMENT_METHOD_LABEL) as PaymentMethod[]
