import type { Pagination } from '../ProductServices/ProductTypes'

export type SePayTxStatus = 'MATCHED' | 'UNMATCHED' | 'IGNORED'
export type TransferType = 'in' | 'out'
export type TxSource = 'WEBHOOK' | 'SYNC'

/** Một dòng sổ cái SePay. Backend `omit: { rawPayload }` nên payload gốc không
 *  về tới đây, và `serializeTx` đã convert Decimal → number — khác các API khác
 *  (đơn hàng, sản phẩm) vốn trả cột tiền dạng chuỗi. */
export interface PaymentTransaction {
  id: string
  sepayId: number
  gateway: string
  accountNumber: string | null
  transferType: TransferType
  transferAmount: number
  content: string
  referenceCode: string | null
  transactionDate: string
  status: SePayTxStatus
  orderId: string | null
  orderCode: string | null
  /** Lý do chưa gán được: sai số tiền, không thấy mã đơn, đơn đã trả... */
  note: string | null
  matchedBy: string | null
  matchedAt: string | null
  source: TxSource
  createdAt: string
  updatedAt: string
}

export interface AmountStat {
  count: number
  amount: number
}

export interface PaymentStats {
  /** Tổng tiền đã thu — đơn PAID và chưa bị hủy, cùng định nghĩa với dashboard. */
  revenue: number
  pending: AmountStat
  refunded: AmountStat
  /** Đơn chuyển khoản còn UNPAID — đang chờ webhook SePay báo tiền về. */
  awaitingBankTransfer: AmountStat
  /** Tiền đã về nhưng chưa gán được đơn — hàng chờ xử lý tay của admin. */
  unmatchedTransactions: AmountStat
}

export interface TransactionListParams {
  page?: number
  limit?: number
  status?: SePayTxStatus
  /** Khớp CHÍNH XÁC: backend viết hoa rồi so bằng, không phải tìm gần đúng. */
  orderCode?: string
  /** `yyyy-mm-dd` hoặc ISO datetime — ngày trần được backend nới ra cả ngày. */
  from?: string
  to?: string
}

export interface TransactionListResponse {
  transactions: PaymentTransaction[]
  pagination: Pagination
}

export interface MatchTransactionPayload {
  orderCode: string
  /** Gán dù số tiền lệch. Thiếu cờ này backend trả 400 kèm chênh lệch cụ thể. */
  force?: boolean
}

export interface MatchTransactionResponse {
  message: string
  transaction: PaymentTransaction
}

export interface SyncResponse {
  message: string
  fetched: number
  matched: number
  unmatched: number
  ignored: number
  duplicate: number
}
