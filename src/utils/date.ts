export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

/** Kèm giờ phút — dùng cho những mốc mà thứ tự trong ngày có ý nghĩa (đơn hàng,
 *  thanh toán), nơi chỉ ngày là không đủ để phân biệt. */
export function formatDateTime(value: string) {
  return new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
