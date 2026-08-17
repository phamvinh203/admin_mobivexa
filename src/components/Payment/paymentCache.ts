import type { QueryClient } from '@tanstack/react-query'

/** Một thao tác thanh toán (gán tay hoặc đồng bộ) làm cũ bốn chỗ cùng lúc, trong
 *  đó hai chỗ cuối dễ quên vì không nhìn thấy trên trang Thanh toán:
 *  - sổ cái giao dịch và thẻ số liệu: hiển thị ngay trên trang
 *  - danh sách đơn: đơn khớp được chuyển sang đã thanh toán
 *  - chi tiết đơn: cache theo key ['order', id], KHÔNG khớp tiền tố ['orders']
 *    nên phải gọi riêng, nếu không dialog chi tiết mở lại vẫn báo chưa thanh toán.
 *
 *  Hai key đơn hàng thường không active lúc gọi nên chỉ bị đánh dấu cũ — không
 *  tốn request nào. */
export function invalidateAfterPayment(queryClient: QueryClient): void {
  queryClient.invalidateQueries({ queryKey: ['payment-transactions'] })
  queryClient.invalidateQueries({ queryKey: ['payment-stats'] })
  queryClient.invalidateQueries({ queryKey: ['orders'] })
  queryClient.invalidateQueries({ queryKey: ['order'] })
}
