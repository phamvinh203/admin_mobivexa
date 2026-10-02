import { useEffect, type RefObject } from 'react'
import { useBlocker, useLocation } from 'react-router-dom'

interface UseUnsavedGuardOptions {
  /** Bỏ chặn cho lần điều hướng KẾ TIẾP — dùng khi lưu thành công rồi mới
   *  navigate() về danh sách, để hộp "thay đổi chưa lưu" không chặn chính
   *  đường vừa lưu. Cờ tự xoá ngay sau khi điều hướng đó hoàn tất. */
  skipNextBlockRef?: RefObject<boolean>
}

/** Chặn rời trang khi form còn thay đổi chưa lưu.
 *
 *  Hai đường thoát, hai cơ chế:
 *  - Điều hướng nội bộ (sidebar, nút back của trang) → `useBlocker` chặn lại,
 *    component gọi render ConfirmDiscardDialog với `blocker.proceed()/reset()`.
 *  - Đóng/refresh tab → `beforeunload` để chính trình duyệt hỏi người dùng.
 *
 *  Yêu cầu data router (createBrowserRouter) — với BrowserRouter + Routes,
 *  useBlocker không chặn được. */
export function useUnsavedGuard(isDirty: boolean, options: UseUnsavedGuardOptions = {}) {
  const { skipNextBlockRef } = options
  const location = useLocation()

  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    if (!isDirty || skipNextBlockRef?.current) return false
    return currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search
  })

  // Cờ skip chỉ có tác dụng cho đúng lần điều hướng đi kèm — điều hướng xong là
  // xoá, nếu không guard sẽ tắt luôn cho phần còn lại của phiên.
  useEffect(() => {
    if (skipNextBlockRef) skipNextBlockRef.current = false
  }, [location.pathname, location.search, skipNextBlockRef])

  useEffect(() => {
    if (!isDirty) return
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      // Chrome chỉ hiện hộp xác nhận khi returnValue được gán.
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  return blocker
}
