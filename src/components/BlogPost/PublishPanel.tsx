import { useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Alert, Box, Button, Divider, Stack, TextField, Typography } from '@mui/material'
import { OpenInNewRounded } from '@mui/icons-material'
import { deleteBlogPost, updateBlogPostStatus } from '../../services/BlogPostServices/BlogPostServices'
import { MISSING_FIELD_LABEL, type AdminPostDetail } from '../../services/BlogPostServices/BlogPostTypes'
import { useEntityMutation } from '../../hooks/useEntityMutation'
import { datetimeLocalToIso, defaultScheduleAtDatetimeLocal, isoToDatetimeLocal, nowAsDatetimeLocal } from '../../utils/datetimeLocal'
import { formatDateTime } from '../../utils/date'
import { BRAND } from '../../config/brand'
import BlogStatusChip from './BlogStatusChip'
import ConfirmDeleteDialog from '../common/ConfirmDeleteDialog'
import { openBlogPreview } from './blogPreview'

interface PublishPanelProps {
  post: AdminPostDetail
  /** Form ở trang cha đang có thay đổi chưa lưu (RHF `isDirty` + so nội dung/
   *  tags/liên kết/FAQ với bản server) — quyết định `ensureSaved` có việc để
   *  làm hay không (RVW-016/018). */
  dirty: boolean
  /** `true` khi trang cha đang tự lưu (qua `ensureSaved` HOẶC nút "Lưu thay
   *  đổi" trực tiếp) — khoá nút trong lúc lưu để tránh bấm 2 lần gọi
   *  `ensureSaved()` chồng nhau (mỗi lần đều thấy `dirty` còn true vì `post`
   *  chưa kịp refetch, dẫn tới 2 lệnh PUT chạy song song). */
  saving: boolean
  /** Lưu bản đang sửa nếu `dirty` (hỏi xác nhận đổi slug/PUBLISHED rồi lưu
   *  LUÔN, gộp 1 bước), rồi trả về `post` mới nhất. Không dirty thì trả `post`
   *  hiện tại ngay, không gọi API. Dùng cho MỌI nút CHUYỂN TRẠNG THÁI — các nút
   *  này không mở tab nên thứ tự hỏi-rồi-lưu gộp 1 bước là đủ (RVW-016/028). */
  ensureSaved: () => Promise<AdminPostDetail>
  /** RVW-030: dành riêng cho nút "Xem trước" — chỉ BẬT hộp xác nhận (đổi slug/
   *  PUBLISHED) và trả `true`/`false`, KHÔNG lưu, KHÔNG gọi API. Phải hỏi XONG
   *  (và người dùng thấy được hộp thoại) TRƯỚC khi mở tab trắng — mở tab trước
   *  rồi mới hỏi khiến hộp thoại bị che sau tab. */
  confirmSaveIfNeeded: () => Promise<boolean>
  /** RVW-030: chỉ LƯU (PUT nếu dirty), không tự hỏi gì — gọi SAU khi
   *  `confirmSaveIfNeeded()` đã trả `true` và tab preview đã mở. */
  saveOnly: () => Promise<AdminPostDetail>
}

// Enter trong ô giờ hẹn không được nổi bọt lên submit `<form>` bao ngoài của
// trang (RVW-027) — form đó dùng cho nút "Lưu thay đổi", không phải hẹn lịch.
function preventEnterSubmit(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key === 'Enter') event.preventDefault()
}

export default function PublishPanel({ post, dirty, saving, ensureSaved, confirmSaveIfNeeded, saveOnly }: PublishPanelProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [scheduleInput, setScheduleInput] = useState(
    () => isoToDatetimeLocal(post.scheduledAt) || defaultScheduleAtDatetimeLocal(),
  )
  const [confirmDelete, setConfirmDelete] = useState(false)

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['blogPost', post.id] })
    queryClient.invalidateQueries({ queryKey: ['blogPosts'] })
  }

  // RVW-027: xoá bài cũng đổi `_count.posts` hiển thị ở 2 trang danh mục/tag.
  const invalidateAfterDelete = () => {
    queryClient.invalidateQueries({ queryKey: ['blogPosts'] })
    queryClient.invalidateQueries({ queryKey: ['blogCategories'] })
    queryClient.invalidateQueries({ queryKey: ['blogTags'] })
  }

  const statusMutation = useEntityMutation(
    (payload: { status: AdminPostDetail['status']; scheduledAt?: string }) => updateBlogPostStatus(post.id, payload),
    'Cập nhật trạng thái thất bại.',
    invalidate,
  )

  const deleteMutation = useEntityMutation(() => deleteBlogPost(post.id), 'Xoá bài viết thất bại.', () => {
    invalidateAfterDelete()
    navigate('/blog/posts')
  })

  // RVW-030: hỏi xác nhận XONG (nếu cần) rồi MỚI mở tab — hỏi sau khi tab đã
  // mở khiến hộp thoại bị che sau tab trắng, admin tưởng trang bị treo.
  const previewMutation = useMutation({
    mutationFn: async () => {
      const ok = await confirmSaveIfNeeded()
      if (!ok) return
      await openBlogPreview(post.id, saveOnly)
    },
  })

  // RVW-016: mọi thao tác chuyển trạng thái phải phản ánh ĐÚNG bản đang sửa —
  // `ensureSaved()` tự lưu trước nếu form đang dirty (hoặc trả về ngay nếu
  // không có gì thay đổi). Huỷ giữa chừng (hộp xác nhận PUBLISHED) thì bỏ qua
  // lặng lẽ — `updateMutation`/hộp xác nhận bên trong đã tự báo đủ, không toast
  // lần hai ở đây.
  const runStatusChange = async (payload: { status: AdminPostDetail['status']; scheduledAt?: string }) => {
    try {
      await ensureSaved()
    } catch {
      return
    }
    statusMutation.mutate(payload)
  }

  const scheduledAtIso = datetimeLocalToIso(scheduleInput)
  const missing = post.missingForPublish.map((code) => MISSING_FIELD_LABEL[code] ?? code)
  const busy = statusMutation.isPending || saving

  return (
    <Stack spacing={2}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          Trạng thái hiện tại
        </Typography>
        <BlogStatusChip status={post.status} />
      </Stack>

      {post.status === 'SCHEDULED' && post.scheduledAt && (
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          Sẽ tự động công khai lúc <strong>{formatDateTime(post.scheduledAt)}</strong>.
        </Typography>
      )}

      {missing.length > 0 && (
        <Alert severity="warning" sx={{ fontSize: 13 }}>
          Chưa đủ điều kiện xuất bản, còn thiếu: {missing.join(', ')}.
        </Alert>
      )}

      {dirty && (
        <Alert severity="info" sx={{ fontSize: 13 }}>
          Có thay đổi chưa lưu — các thao tác dưới đây sẽ tự lưu trước khi thực hiện.
        </Alert>
      )}

      <Divider />

      {post.status === 'DRAFT' && (
        <Stack spacing={1.5}>
          <Button
            fullWidth
            variant="contained"
            disabled={busy}
            onClick={() => runStatusChange({ status: 'PUBLISHED' })}
            sx={{ bgcolor: BRAND.teal, textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: BRAND.tealHover } }}
          >
            Xuất bản ngay
          </Button>
          <TextField
            label="Hẹn lịch xuất bản"
            type="datetime-local"
            size="small"
            fullWidth
            value={scheduleInput}
            onChange={(e) => setScheduleInput(e.target.value)}
            onKeyDown={preventEnterSubmit}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: nowAsDatetimeLocal() } }}
          />
          <Button
            fullWidth
            variant="outlined"
            disabled={busy || !scheduledAtIso}
            onClick={() => scheduledAtIso && runStatusChange({ status: 'SCHEDULED', scheduledAt: scheduledAtIso })}
            sx={{ textTransform: 'none' }}
          >
            Hẹn lịch
          </Button>
        </Stack>
      )}

      {post.status === 'SCHEDULED' && (
        <Stack spacing={1.5}>
          <TextField
            label="Đổi giờ hẹn"
            type="datetime-local"
            size="small"
            fullWidth
            value={scheduleInput}
            onChange={(e) => setScheduleInput(e.target.value)}
            onKeyDown={preventEnterSubmit}
            slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: nowAsDatetimeLocal() } }}
          />
          <Button
            fullWidth
            variant="outlined"
            disabled={busy || !scheduledAtIso}
            onClick={() => scheduledAtIso && runStatusChange({ status: 'SCHEDULED', scheduledAt: scheduledAtIso })}
            sx={{ textTransform: 'none' }}
          >
            Cập nhật lịch hẹn
          </Button>
          <Button
            fullWidth
            variant="text"
            color="error"
            disabled={busy}
            onClick={() => runStatusChange({ status: 'DRAFT' })}
            sx={{ textTransform: 'none' }}
          >
            Huỷ lịch hẹn
          </Button>
        </Stack>
      )}

      {post.status === 'PUBLISHED' && (
        <Stack spacing={1.5}>
          <Button
            fullWidth
            variant="outlined"
            disabled={busy}
            onClick={() => runStatusChange({ status: 'ARCHIVED' })}
            sx={{ textTransform: 'none' }}
          >
            Lưu trữ
          </Button>
          <Button
            fullWidth
            variant="text"
            disabled={busy}
            onClick={() => runStatusChange({ status: 'DRAFT' })}
            sx={{ textTransform: 'none', color: BRAND.slate }}
          >
            Gỡ về nháp
          </Button>
        </Stack>
      )}

      {post.status === 'ARCHIVED' && (
        <Stack spacing={1.5}>
          <Button
            fullWidth
            variant="contained"
            disabled={busy}
            onClick={() => runStatusChange({ status: 'PUBLISHED' })}
            sx={{ bgcolor: BRAND.teal, textTransform: 'none', fontWeight: 600, '&:hover': { bgcolor: BRAND.tealHover } }}
          >
            Xuất bản lại
          </Button>
          <Button
            fullWidth
            variant="text"
            disabled={busy}
            onClick={() => runStatusChange({ status: 'DRAFT' })}
            sx={{ textTransform: 'none', color: BRAND.slate }}
          >
            Chuyển về nháp
          </Button>
        </Stack>
      )}

      <Divider />

      <Button
        fullWidth
        variant="outlined"
        startIcon={<OpenInNewRounded fontSize="small" />}
        disabled={previewMutation.isPending || saving}
        onClick={() => previewMutation.mutate()}
        sx={{ textTransform: 'none' }}
      >
        Xem trước
      </Button>

      <Button fullWidth variant="text" color="error" onClick={() => setConfirmDelete(true)} sx={{ textTransform: 'none' }}>
        Xoá bài viết
      </Button>

      <Box sx={{ pt: 1 }}>
        <Typography variant="caption" sx={{ color: BRAND.slate, display: 'block' }}>
          Tạo bởi {post.author?.fullName ?? '—'} · {formatDateTime(post.createdAt)}
        </Typography>
        <Typography variant="caption" sx={{ color: BRAND.slate, display: 'block' }}>
          Cập nhật gần nhất bởi {post.updatedBy?.fullName ?? '—'} · {formatDateTime(post.updatedAt)}
        </Typography>
      </Box>

      <ConfirmDeleteDialog
        open={confirmDelete}
        title="Xoá bài viết?"
        description={
          <>
            Bạn có chắc muốn xoá <strong>{post.title}</strong>? Bài viết sẽ biến mất khỏi trang quản trị và mọi
            nơi công khai.
          </>
        }
        pending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setConfirmDelete(false)}
      />
    </Stack>
  )
}
