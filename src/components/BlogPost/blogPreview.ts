import { toast } from 'react-toastify'
import { createBlogPreviewToken } from '../../services/BlogPostServices/BlogPostServices'
import { getApiErrorMessage } from '../../utils/apiError'

/** Ném khi admin tự bấm "Huỷ" ở hộp xác nhận "lưu trước khi tiếp tục" — KHÔNG
 *  phải lỗi request, nơi bắt lỗi không nên hiện toast đỏ cho trường hợp này. */
export class SaveCancelledError extends Error {}

/** Ném khi bước lưu (PUT) tự nó thất bại — `useEntityMutation` đã tự toast lỗi
 *  thật rồi, nơi bắt lỗi (RVW-030) không toast lại lần 2 cho cùng 1 lỗi. */
export class SaveFailedError extends Error {}

/** Mở tab xem trước AN TOÀN — dùng chung cho `PublishPanel` (trang sửa bài, có
 *  thể có thay đổi chưa lưu) và `BlogPostActionsMenu` (danh sách, không có form
 *  đang mở nên không cần `save`). Gộp 1 chỗ duy nhất theo RVW-019:
 *
 *  - `window.open('', '_blank')` PHẢI là lệnh ĐỒNG BỘ đầu tiên, trước MỌI
 *    `await` — gọi sau khi đã `await` sẽ bị trình duyệt chặn popup vì mất
 *    ngữ cảnh "user gesture" (RVW-019, api-contract.md 3.8).
 *  - `win.opener = null` cắt tham chiếu ngược — trang `web_mobivexa` (khác
 *    origin, nội dung lấy từ DB) không thể `window.opener.location = …` để
 *    đưa tab admin sang trang giả (reverse tabnabbing).
 *  - Popup bị chặn (`win === null`) thì báo rõ thay vì im lặng.
 *  - `save` (tuỳ chọn — RVW-018/030): bài đang sửa có thay đổi chưa lưu thì
 *    lưu trước khi xin token, để preview đúng bản đang xem chứ không phải bản
 *    cũ đã lưu trước đó (contract 3.8: "Xem trước = lưu nháp → gọi 3.8"). MỌI
 *    hộp xác nhận (slug/PUBLISHED) PHẢI đã được hỏi và trả lời XONG TRƯỚC khi
 *    gọi hàm này — `save` ở đây chỉ còn việc PUT thật, không tự hỏi gì nữa
 *    (RVW-030: hỏi sau khi tab đã mở khiến hộp thoại bị che sau tab trắng).
 *    `save` ném `SaveCancelledError`/`SaveFailedError` thì đóng tab đã mở,
 *    không báo lỗi thêm (đã báo ở nơi khác hoặc là admin tự huỷ). */
export async function openBlogPreview(postId: string, save?: () => Promise<unknown>): Promise<void> {
  const win = window.open('', '_blank')
  if (win) {
    win.opener = null
  } else {
    toast.error('Trình duyệt đã chặn cửa sổ mới — cho phép popup cho trang này rồi thử lại')
    return
  }

  try {
    if (save) await save()
    const { previewUrl } = await createBlogPreviewToken(postId)
    if (!previewUrl) {
      win.close()
      toast.error('Chưa cấu hình FRONTEND_URL, không mở được trang xem trước')
      return
    }
    win.location.href = previewUrl
  } catch (err) {
    win.close()
    if (err instanceof SaveCancelledError || err instanceof SaveFailedError) return
    toast.error(getApiErrorMessage(err, 'Không tạo được liên kết xem trước'))
  }
}
