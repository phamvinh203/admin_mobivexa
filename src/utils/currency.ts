export function formatCurrency(value: number | string): string {
  return `${(Number(value) || 0).toLocaleString('vi-VN')}đ`
}
