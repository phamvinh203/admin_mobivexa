import { BRAND } from '../../config/brand'
import type { StatusTone } from '../common/chipTone'
import type { ReviewStatus } from '../../services/ReviewServices/ReviewTypes'

/** Nguồn sự thật duy nhất cho nhãn + màu trạng thái đánh giá. */
export const REVIEW_STATUS_META: Record<ReviewStatus, StatusTone> = {
  PENDING: { label: 'Chờ duyệt', color: BRAND.gold },
  APPROVED: { label: 'Đã duyệt', color: BRAND.teal },
  REJECTED: { label: 'Từ chối', color: BRAND.danger },
}

export const REVIEW_STATUSES = Object.keys(REVIEW_STATUS_META) as ReviewStatus[]

/** Backend chỉ nhận 1–5, giá trị khác bị bỏ qua chứ không báo lỗi. Giữ dạng
 *  chuỗi cho khớp value của <MenuItem>; chỉ đổi sang số ở chỗ gọi API. */
export const RATING_OPTIONS = ['5', '4', '3', '2', '1'] as const
