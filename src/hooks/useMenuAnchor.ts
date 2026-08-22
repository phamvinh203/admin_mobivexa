import { useState } from 'react'

/** State cho menu "..." của một dòng trong bảng, kèm cơ chế hoãn hành động.
 *
 *  `runAfterClose` đóng menu trước rồi mới chạy hành động, thay vì chạy ngay trong
 *  cùng một nhịp render. Tác dụng đã kiểm chứng: Modal của menu giữ portal của nó
 *  sống cho tới khi transition kết thúc, nên chạy ngay sẽ khiến ModalManager của
 *  Dialog chạy trong lúc portal menu vẫn là anh em của <body>. Hoãn lại thì hai
 *  Modal không còn chồng lấn nhau.
 *
 *  KHÔNG sửa được cảnh báo "Blocked aria-hidden ... descendant retained focus".
 *  Cảnh báo đó vẫn xuất hiện sau khi hoãn (quan sát được ở trang /reviews). Gốc rễ
 *  nằm trong MUI: ModalManager đặt `aria-hidden` lên #root trong khi focus còn ở
 *  nút "⋮", trước khi FocusTrap của Dialog kịp kéo focus vào trong. MUI v9 vẫn dùng
 *  `aria-hidden` chứ chưa chuyển sang `inert` như trình duyệt gợi ý, và không có
 *  tuỳ chọn nào để đổi. Sửa được thì phải bỏ focus khỏi nút trước khi Dialog mở —
 *  đánh đổi là mất việc trả focus về nút cũ lúc đóng Dialog, nên chưa làm.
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
