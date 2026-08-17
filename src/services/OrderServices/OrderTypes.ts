import type { Pagination } from '../ProductServices/ProductTypes'

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED'
export type PaymentMethod = 'COD' | 'BANK_TRANSFER'
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED'

/** Snapshot lúc đặt hàng: backend không join lại sản phẩm nên tên/giá/SKU giữ
 *  nguyên kể cả khi sản phẩm gốc đổi giá hoặc bị xoá (variantId khi đó là null). */
export interface OrderItem {
  id: string
  orderId: string
  variantId: string | null
  productName: string
  sku: string
  color: string | null
  storage: string | null
  ram: string | null
  unitPrice: string
  quantity: number
  subtotal: string
}

/** Phần chung của đơn hàng giữa danh sách và chi tiết. Cột Decimal của Prisma
 *  serialize thành chuỗi nên mọi trường tiền đều là string — dùng
 *  `formatCurrency` (nhận cả string) thay vì tự cộng trừ. */
export interface OrderBase {
  id: string
  orderCode: string
  userId: string
  // Địa chỉ giao là bản sao tại thời điểm đặt, không phải FK sang bảng Address.
  shippingName: string
  shippingPhone: string
  shippingProvince: string
  shippingDistrict: string
  shippingWard: string
  shippingDetail: string
  subtotal: string
  shippingFee: string
  discount: string
  total: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  note: string | null
  cancelReason: string | null
  paidAt: string | null
  createdAt: string
  updatedAt: string
}

/** GET /admin/orders trả `_count.items` + người đặt, KHÔNG trả mảng items —
 *  backend cố tình tránh hydrate toàn bộ OrderItem cho từng đơn trong danh sách. */
export interface OrderListItem extends OrderBase {
  _count: { items: number }
  user: { id: string; fullName: string; email: string }
}

/** GET /admin/orders/:id trả items đầy đủ nhưng KHÔNG kèm `user` — thông tin
 *  người nhận lấy từ các trường shipping* của chính đơn. */
export interface OrderDetail extends OrderBase {
  items: OrderItem[]
}

export interface OrderListParams {
  page?: number
  limit?: number
  /** Khớp một phần mã đơn, không phân biệt hoa thường. */
  search?: string
  status?: OrderStatus
  userId?: string
  paymentMethod?: PaymentMethod
  paymentStatus?: PaymentStatus
  /** `yyyy-mm-dd` hoặc ISO datetime. Ngày trần được backend nới ra đầu ngày. */
  from?: string
  /** `yyyy-mm-dd` hoặc ISO datetime. Ngày trần được backend nới tới cuối ngày. */
  to?: string
}

export interface OrderListResponse {
  orders: OrderListItem[]
  pagination: Pagination
}

export interface OrderDetailResponse {
  order: OrderDetail
}

export interface UpdateOrderStatusPayload {
  status: OrderStatus
  /** Bắt buộc khi status là CANCELLED — validator backend trả 400 nếu để trống. */
  cancelReason?: string
}

export interface UpdatePaymentStatusPayload {
  paymentStatus: PaymentStatus
}

export interface UpdateOrderResponse {
  message: string
  order: OrderDetail
}
