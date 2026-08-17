import { BRAND } from '../../config/brand'
import type { StatusTone } from '../common/chipTone'
import type { PaymentTransaction, SePayTxStatus } from '../../services/PaymentServices/PaymentTypes'

/** Nguồn sự thật duy nhất cho nhãn + màu trạng thái giao dịch SePay. */
export const TX_STATUS_META: Record<SePayTxStatus, StatusTone> = {
  MATCHED: { label: 'Đã khớp đơn', color: BRAND.teal },
  UNMATCHED: { label: 'Chưa gán đơn', color: BRAND.gold },
  IGNORED: { label: 'Bỏ qua', color: BRAND.slate },
}

export const TX_STATUSES = Object.keys(TX_STATUS_META) as SePayTxStatus[]

/** Chỉ tiền vào và chưa gán mới khớp đơn được. Cố tình chỉ soi gương phần điều
 *  kiện suy ra được từ dữ liệu đang có trên dòng; những điều kiện còn lại của
 *  matchTransaction (đơn tồn tại, chưa trả, khớp số tiền) cần tra DB nên để
 *  backend trả lỗi. */
export function canMatch(tx: PaymentTransaction): boolean {
  return tx.status !== 'MATCHED' && tx.transferType === 'in'
}
