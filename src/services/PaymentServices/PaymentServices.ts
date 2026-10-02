import axiosInstance from '../../config/axiosInstance'
import type {
  MatchTransactionPayload,
  MatchTransactionResponse,
  PaymentStats,
  SyncResponse,
  TransactionListParams,
  TransactionListResponse,
} from './PaymentTypes'

export async function getPaymentStats(): Promise<PaymentStats> {
  const { data } = await axiosInstance.get<PaymentStats>('/admin/payment/stats')
  return data
}

export async function getTransactions(params: TransactionListParams): Promise<TransactionListResponse> {
  const { data } = await axiosInstance.get<TransactionListResponse>('/admin/payment/transactions', { params })
  return data
}

/** Hàng chờ xử lý tay: tiền đã về nhưng chưa gán được đơn. Endpoint chuyên dụng
 *  ép status=UNMATCHED phía server — dù truyền gì cũng không xem lẫn hàng đã
 *  khớp, nên FE không cần (và không nên) gửi status kèm theo. */
export async function getUnmatchedTransactions(
  params: Omit<TransactionListParams, 'status'>,
): Promise<TransactionListResponse> {
  const { data } = await axiosInstance.get<TransactionListResponse>('/admin/payment/transactions/unmatched', {
    params,
  })
  return data
}

/** Gán tay giao dịch vào đơn. Backend đánh dấu đơn PAID trong cùng transaction,
 *  nên sau khi gọi thì cả sổ cái, thống kê lẫn danh sách đơn đều cũ. */
export async function matchTransaction(
  txId: string,
  payload: MatchTransactionPayload,
): Promise<MatchTransactionResponse> {
  const { data } = await axiosInstance.post<MatchTransactionResponse>(
    `/admin/payment/transactions/${txId}/match`,
    payload,
  )
  return data
}

/** Kéo lại giao dịch từ SePay UserAPI khi nghi webhook bị rớt. Chạy lại vô hại —
 *  giao dịch đã ghi nhận bị chặn bởi unique sepayId. Endpoint có rate limit.
 *
 *  Endpoint nhận thêm limit/from/to nhưng đây là thao tác cứu hộ "kéo lại những
 *  gì vừa rớt", không phải tra cứu theo khoảng — thêm tham số khi nào có màn
 *  hình thực sự cần chọn khoảng, chứ không bày sẵn một API không ai gọi. */
export async function syncFromSePay(): Promise<SyncResponse> {
  const { data } = await axiosInstance.post<SyncResponse>('/admin/payment/sync')
  return data
}
