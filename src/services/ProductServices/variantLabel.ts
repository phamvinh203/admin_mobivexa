import type { ProductVariant } from './ProductTypes'

/** Màu/dung lượng/RAM đều có thể null hoặc chuỗi rỗng — ghép lại thành nhãn ngắn
 *  cho một phiên bản. Nhận dạng structural nên mọi shape có đủ ba trường đều dùng
 *  được, kể cả InventoryVariant. */
export function variantLabel(variant: Pick<ProductVariant, 'color' | 'storage' | 'ram'>): string {
  return [variant.color, variant.storage, variant.ram].filter(Boolean).join(' · ') || '—'
}
