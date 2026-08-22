import { deleteCoupon, toggleCouponStatus } from '../../services/CouponServices/CouponServices'
import type { Coupon } from '../../services/CouponServices/CouponTypes'
import { useToggleDeleteMutations } from '../../hooks/useToggleDeleteMutations'
import EntityActionsMenu from '../common/EntityActionsMenu'

interface CouponActionsMenuProps {
  coupon: Coupon
  onEdit: (coupon: Coupon) => void
}

// Khớp với ràng buộc backend kiểm tra trong deleteCoupon, để lý do hiện ở menu trùng
// đúng lỗi 409 mà API sẽ trả về.
function deleteBlockedReason({ _count }: Coupon): string | undefined {
  return _count.usages > 0
    ? `Không xoá được: mã đã có ${_count.usages} lượt sử dụng. Hãy tắt mã thay vì xoá.`
    : undefined
}

export default function CouponActionsMenu({ coupon, onEdit }: CouponActionsMenuProps) {
  const mutations = useToggleDeleteMutations({
    queryKey: 'coupons',
    toggleFn: () => toggleCouponStatus(coupon.id),
    deleteFn: () => deleteCoupon(coupon.id),
    toggleErrorMessage: 'Cập nhật trạng thái thất bại.',
    deleteErrorMessage: 'Xoá mã giảm giá thất bại.',
  })

  return (
    <EntityActionsMenu
      isActive={coupon.isActive}
      onEdit={() => onEdit(coupon)}
      // Mã giảm giá không "hiển thị" ở đâu cả — nó bật/tắt.
      toggleLabels={{ turnOff: 'Tắt mã', turnOn: 'Bật mã' }}
      deleteLabel="Xoá mã giảm giá"
      confirmTitle="Xoá mã giảm giá?"
      confirmDescription={
        <>
          Bạn có chắc muốn xoá <strong>{coupon.code}</strong>? Hành động này không thể hoàn tác.
        </>
      }
      mutations={mutations}
      deleteBlockedReason={deleteBlockedReason(coupon)}
    />
  )
}
