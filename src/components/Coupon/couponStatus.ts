import { BRAND } from '../../config/brand'
import type { StatusTone } from '../common/chipTone'
import type { Coupon, CouponStatusFilter } from '../../services/CouponServices/CouponTypes'

/** Trạng thái hiển thị của một mã.
 *
 *  Backend KHÔNG trả field này — nó chỉ lọc theo (listCoupons dựng where từ
 *  isActive + startsAt/endsAt). Nên FE phải suy lại, và phải suy đúng bằng luật đó,
 *  nếu không cùng một mã sẽ được bảng gọi tên một kiểu còn bộ lọc hiểu một kiểu. */
export type CouponState = 'running' | 'scheduled' | 'expired' | 'disabled'

export const COUPON_STATUS_META: Record<CouponState, StatusTone> = {
  running: { label: 'Đang chạy', color: BRAND.teal },
  scheduled: { label: 'Chưa tới hạn', color: BRAND.gold },
  expired: { label: 'Hết hạn', color: BRAND.danger },
  disabled: { label: 'Đã tắt', color: BRAND.slate },
}

/** Đọc đồng hồ ngay tại đây là an toàn vì memo nằm ở CouponRow: dòng không render
 *  lại thì hàm này cũng không chạy lại. Nhận `now` qua props sẽ phải tính nó ở tầng
 *  trang, mà `Date.now()` lúc render là hàm không thuần khiết. */
export function classifyCoupon(coupon: Coupon): CouponState {
  const now = Date.now()
  // Tắt thủ công đứng trên tất cả: mã tắt thì còn hạn hay chưa tới hạn đều không dùng được.
  if (!coupon.isActive) return 'disabled'
  if (now < new Date(coupon.startsAt).getTime()) return 'scheduled'
  if (now > new Date(coupon.endsAt).getTime()) return 'expired'
  return 'running'
}

export type CouponStateFilter = CouponState | 'ALL'

/** Nhãn lấy thẳng từ bảng meta, không gõ lại — đây là chỗ duy nhất giữ cho ô lọc và
 *  con chip trên cùng một dòng không bao giờ gọi tên khác nhau. Cùng dạng với
 *  STOCK_STATUS_OPTIONS ở stockStatus.ts. */
export const COUPON_STATE_OPTIONS: { value: CouponStateFilter; label: string }[] = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  ...(Object.entries(COUPON_STATUS_META) as [CouponState, StatusTone][]).map(([value, meta]) => ({
    value,
    label: meta.label,
  })),
]

/** Đổi một trạng thái hiển thị thành tham số truy vấn.
 *
 *  Backend nhận `status` và `isActive` rời nhau, và hai tham số đó CHỒNG LẤN:
 *  listCoupons gán `where.isActive` trước switch rồi `case 'running'` ghi đè lại,
 *  còn 'scheduled'/'expired' không ràng buộc isActive gì cả. Cho người dùng hai ô
 *  lọc riêng nghĩa là cho phép chọn "Chưa tới hạn" + "Đã tắt" rồi nhận về đúng
 *  những dòng mà con chip của chúng ghi "Đã tắt".
 *
 *  Một ô, và chốt isActive rõ ràng cho từng trạng thái, thì kết quả lọc luôn khớp
 *  với cột Trạng thái. */
export function toListParams(state: CouponStateFilter): {
  status?: CouponStatusFilter
  isActive?: boolean
} {
  switch (state) {
    // 'running' đã tự kéo theo isActive = true ở backend.
    case 'running':
      return { status: 'running' }
    case 'scheduled':
      return { status: 'scheduled', isActive: true }
    case 'expired':
      return { status: 'expired', isActive: true }
    case 'disabled':
      return { isActive: false }
    default:
      return {}
  }
}
