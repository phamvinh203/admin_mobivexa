// Dựng formatter là phần đắt nhất của Intl, mà bảng danh sách gọi format cho từng
// dòng — tạo sẵn một lần ở cấp module thay vì dựng lại mỗi lần gọi.
const DATE_FMT = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

const DATE_TIME_FMT = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDate(value: string) {
  return DATE_FMT.format(new Date(value))
}

/** Kèm giờ phút — dùng cho những mốc mà thứ tự trong ngày có ý nghĩa (đơn hàng,
 *  thanh toán), nơi chỉ ngày là không đủ để phân biệt. */
export function formatDateTime(value: string) {
  return DATE_TIME_FMT.format(new Date(value))
}
