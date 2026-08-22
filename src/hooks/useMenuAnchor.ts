import { useState } from 'react'

/** State cho menu "..." của một dòng trong bảng, kèm cơ chế hoãn hành động.
 *
 *  `runAfterClose` đóng menu trước rồi mới chạy hành động, thay vì chạy ngay trong
 *  cùng một nhịp render. Khi menu đóng, MUI trả focus về nút "⋮"; nếu một Dialog mở
 *  ngay lúc đó thì phần tử đang giữ focus lại nằm trong vùng Dialog đặt `aria-hidden`,
 *  và trình duyệt chặn kèm cảnh báo a11y. Đợi transition đóng xong thì tránh được.
 *
 *  Mở lại hoặc thoát menu đều xoá hành động đang chờ: không xoá thì react-transition-group
 *  huỷ `onExited` khi menu mở lại giữa chừng, và hành động của lần trước sẽ chạy ở
 *  lần đóng kế tiếp — tức là sau khi người dùng đã bấm Esc để thoát ra. */
export function useMenuAnchor() {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null)

  const openMenu = (element: HTMLElement) => {
    setPendingAction(null)
    setAnchorEl(element)
  }

  const closeMenu = () => {
    setPendingAction(null)
    setAnchorEl(null)
  }

  const runAfterClose = (action: () => void) => {
    setPendingAction(() => action)
    setAnchorEl(null)
  }

  const flushPendingAction = () => {
    pendingAction?.()
    setPendingAction(null)
  }

  return {
    anchorEl,
    isOpen: Boolean(anchorEl),
    openMenu,
    closeMenu,
    runAfterClose,
    /** Truyền vào `<Menu slotProps={...}>`. `disabledItemsFocusable` để bàn phím vẫn
     *  dừng được ở mục bị khoá và trình đọc màn hình đọc được lý do khoá. */
    menuSlotProps: {
      list: { disabledItemsFocusable: true },
      transition: { onExited: flushPendingAction },
    },
  }
}
