import { BRAND } from '../../config/brand'
import type { StatusTone } from '../common/chipTone'
import type { StockStatus } from '../../services/InventoryServices/InventoryTypes'

type RealStockStatus = Exclude<StockStatus, 'all'>

/** Nguồn sự thật duy nhất cho ba trạng thái tồn. Dropdown lọc, chip trên dòng và
 *  thẻ summary đều đọc từ đây nên không thể lệch nhãn hoặc lệch màu. */
export const STOCK_STATUS_META: Record<RealStockStatus, StatusTone> = {
  in_stock: { label: 'Còn hàng', color: BRAND.teal },
  low_stock: { label: 'Sắp hết', color: BRAND.gold },
  out_of_stock: { label: 'Hết hàng', color: BRAND.danger },
}

/** Cùng ranh giới với backend (product.service.ts): 0 là hết hàng,
 *  (0, threshold] là sắp hết, lớn hơn threshold là còn hàng. */
export function classifyStock(stock: number, threshold: number): RealStockStatus {
  if (stock === 0) return 'out_of_stock'
  return stock <= threshold ? 'low_stock' : 'in_stock'
}

export const STOCK_STATUS_OPTIONS: { value: StockStatus; label: string }[] = [
  { value: 'all', label: 'Tất cả trạng thái' },
  ...(Object.entries(STOCK_STATUS_META) as [RealStockStatus, StatusTone][]).map(
    ([value, meta]) => ({ value, label: meta.label }),
  ),
]
