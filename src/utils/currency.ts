/** Nhóm hàng nghìn theo vi-VN. Tách riêng để chỗ nào đếm số lượng cũng dùng
 *  đúng một quy tắc với chỗ hiển thị tiền, thay vì mỗi trang tự gọi
 *  toLocaleString với locale viết tay. */
export function formatNumber(value: number | string): string {
  return (Number(value) || 0).toLocaleString('vi-VN')
}

export function formatCurrency(value: number | string): string {
  return `${formatNumber(value)}đ`
}
