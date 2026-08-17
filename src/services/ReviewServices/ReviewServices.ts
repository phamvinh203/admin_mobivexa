import axiosInstance from '../../config/axiosInstance'
import type { AdminReview, ReplyReviewPayload, ReviewListParams, ReviewListResponse } from './ReviewTypes'

export async function getReviews(params: ReviewListParams): Promise<ReviewListResponse> {
  const { data } = await axiosInstance.get<ReviewListResponse>('/admin/reviews', { params })
  return data
}

/** Trả thẳng review đã cập nhật (không bọc trong `{ review }`, không kèm
 *  `message`) — gửi lại lần nữa là ghi đè phản hồi cũ, không phải thêm mới. */
export async function replyReview(id: string, payload: ReplyReviewPayload): Promise<AdminReview> {
  const { data } = await axiosInstance.post<AdminReview>(`/admin/reviews/${id}/reply`, payload)
  return data
}

/** 204 No Content — không có message để hiện, caller tự quyết lời thông báo. */
export async function deleteReview(id: string): Promise<void> {
  await axiosInstance.delete(`/admin/reviews/${id}`)
}
