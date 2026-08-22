/** Nhóm hàng nghìn theo vi-VN. Tách riêng để chỗ nào đếm số lượng cũng dùng
 *  đúng một quy tắc với chỗ hiển thị tiền, thay vì mỗi trang tự gọi
 *  toLocaleString với locale viết tay.
 *
 *  Giá trị không phải số trả về '—' chứ không phải '0': tiền và tồn kho mà hiện 0
 *  một cách tự tin trong khi dữ liệu hỏng thì tệ hơn là nói thẳng "không có số".
 *
 *  Prisma trả Decimal(12,2) dưới dạng chuỗi, nên phần lẻ phải giữ đủ hai chữ số —
 *  mặc định của toLocaleString cắt còn một, biến 1500000.50 thành "1.500.000,5". */
const MISSING = '—'

export function formatNumber(value: number | string | null | undefined): string {
  // Number(null) là 0 — không chặn riêng thì dữ liệu thiếu hiện thành "0đ" đầy tự tin.
  if (value === null || value === undefined || value === '') return MISSING
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return MISSING

  return Number.isInteger(parsed)
    ? parsed.toLocaleString('vi-VN')
    : parsed.toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatCurrency(value: number | string | null | undefined): string {
  const formatted = formatNumber(value)
  return formatted === MISSING ? MISSING : `${formatted}đ`
}
