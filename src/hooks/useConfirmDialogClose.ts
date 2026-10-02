import { useCallback, useState } from 'react'

/** Đóng dialog thêm/sửa có xác nhận khi còn thay đổi chưa lưu (Apple HIG:
 *  sheet-dismiss-confirm).
 *
 *  Trả về `requestClose` để gắn vào MỌI đường đóng — X, nút Huỷ, backdrop, Esc
 *  (tất cả đi qua `onClose` của Dialog) — và state của hộp xác nhận. Lưu thành
 *  công thì onSuccess gọi thẳng `onClose()` như cũ, không qua đường này. */
export function useConfirmDialogClose(onClose: () => void, isDirty: boolean) {
  const [confirming, setConfirming] = useState(false)

  const requestClose = useCallback(() => {
    if (isDirty) setConfirming(true)
    else onClose()
  }, [isDirty, onClose])

  const discardAndClose = useCallback(() => {
    setConfirming(false)
    onClose()
  }, [onClose])

  const keepEditing = useCallback(() => setConfirming(false), [])

  return { requestClose, discardAndClose, keepEditing, confirming }
}
