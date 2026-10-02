import type { OrderStatus } from '../OrderServices/OrderTypes'

export interface TodaySnapshot {
  orders: number
  /** Đơn đã thanh toán và chưa bị hủy — cùng luật với thống kê thanh toán. */
  revenue: number
  newUsers: number
}

export interface RevenuePoint {
  /** `yyyy-mm-dd` không kèm giờ — format ở FE bằng slice chuỗi thay vì new Date()
   *  để ngày không bị lệch múi giờ. */
  date: string
  revenue: number
  orders: number
}

export interface OrdersByStatusItem {
  status: OrderStatus
  count: number
}

export interface TopProductItem {
  productId: string
  name: string
  slug: string
  sold: number
  revenue: number
}

export interface LowStockVariantItem {
  variantId: string
  productName: string
  sku: string
  stock: number
}

/** GET /admin/dashboard — các trường tiền ở đây là number (backend serialize riêng
 *  cho dashboard), khác Order/Payment vốn trả Decimal dưới dạng chuỗi. */
export interface DashboardStats {
  today: TodaySnapshot
  /** Đủ 30 điểm kể cả ngày doanh thu 0 — FE không cần tự lấp lỗ trống. */
  revenue30d: RevenuePoint[]
  ordersByStatus: OrdersByStatusItem[]
  /** Đã cắt sẵn ở backend, không cần sort/slice lại phía FE. */
  topProducts: TopProductItem[]
  /** Biến thể stock ≤ 10 sắp tăng dần — đầu danh sách là khẩn cấp nhất. */
  lowStock: LowStockVariantItem[]
}
