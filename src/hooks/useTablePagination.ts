import { useState } from 'react'

/** State phân trang cho bảng phân trang phía server.
 *
 *  Gọi `clampTo(total)` ngay sau useQuery. Khi danh sách co lại — xoá bản ghi, gán
 *  xong giao dịch, đổi bộ lọc — trang đang đứng có thể vượt quá dữ liệu còn lại, và
 *  bảng sẽ báo "không tìm thấy" dù trang trước vẫn còn hàng. `clampTo` kéo về trang
 *  cuối hợp lệ ngay trong lúc render, trước khi cái bảng rỗng đó kịp hiện ra.
 *
 *  Đặt state lúc render là hợp lệ với React cho đúng kiểu điều chỉnh này: React bỏ
 *  bản render dở và chạy lại ngay, và điều kiện tự tắt sau một lần nên không lặp. */
export function useTablePagination(initialRowsPerPage: number) {
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage)

  const resetToFirstPage = () => setPage(0)

  const changeRowsPerPage = (value: number) => {
    setRowsPerPage(value)
    resetToFirstPage()
  }

  const clampTo = (total: number | undefined) => {
    if (total === undefined) return // chưa có response nào thì chưa biết gì để kéo
    const lastPage = Math.max(0, Math.ceil(total / rowsPerPage) - 1)
    if (page > lastPage) setPage(lastPage)
  }

  return { page, setPage, rowsPerPage, changeRowsPerPage, resetToFirstPage, clampTo }
}
