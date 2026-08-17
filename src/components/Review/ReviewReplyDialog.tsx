import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Rating,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { CloseRounded } from '@mui/icons-material'
import { replyReview } from '../../services/ReviewServices/ReviewServices'
import type { AdminReview, ReviewListResponse } from '../../services/ReviewServices/ReviewTypes'
import { getApiErrorMessage } from '../../utils/apiError'
import { formatDateTime } from '../../utils/date'
import { thumbUrl } from '../../utils/cloudinaryUrl'
import { BRAND } from '../../config/brand'
import ReviewStatusChip from './ReviewStatusChip'

const MAX_LENGTH = 1000
const THUMB_SIZE = 72

interface ReviewReplyDialogProps {
  /** null là đóng — trang chỉ giữ một state `replying`. */
  review: AdminReview | null
  onClose: () => void
}

export default function ReviewReplyDialog({ review, onClose }: ReviewReplyDialogProps) {
  const queryClient = useQueryClient()
  const [draft, setDraft] = useState<string | null>(null)

  // draft === null nghĩa là admin chưa gõ gì → hiện phản hồi đang lưu. Suy ra
  // lúc render thay vì đồng bộ bằng useEffect, và dọn khi dialog đóng hẳn để
  // lần mở sau không mang bản nháp của đánh giá trước.
  const content = draft ?? review?.replyContent ?? ''
  const trimmed = content.trim()
  const tooLong = trimmed.length > MAX_LENGTH
  const unchanged = trimmed === (review?.replyContent ?? '')

  const mutation = useMutation({
    mutationFn: (target: AdminReview) => replyReview(target.id, { content: trimmed }),
    // Response là review đã cập nhật, đúng shape một dòng trong danh sách → ghi
    // thẳng vào cache thay vì refetch. Phản hồi chỉ đổi replyContent/repliedAt,
    // không đụng tới bộ lọc (status, rating) hay thứ tự (createdAt) nên không
    // trang nào đổi thành phần.
    onSuccess: (updated) => {
      toast.success('Đã gửi phản hồi')
      queryClient.setQueriesData<ReviewListResponse>({ queryKey: ['reviews'] }, (old) =>
        old
          ? { ...old, reviews: old.reviews.map((r) => (r.id === updated.id ? updated : r)) }
          : old,
      )
      onClose()
    },
    onError: (err) => toast.error(getApiErrorMessage(err, 'Gửi phản hồi thất bại.')),
  })

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!review || !trimmed || tooLong || unchanged) return
    mutation.mutate(review)
  }

  return (
    <Dialog
      open={review !== null}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ transition: { onExited: () => setDraft(null) } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        Phản hồi đánh giá
        <IconButton onClick={onClose} size="small">
          <CloseRounded fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          {review && (
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: BRAND.ink }}>
                  {review.product.name}
                </Typography>
                <Typography variant="caption" sx={{ color: BRAND.slate }}>
                  {review.user.fullName} · {review.user.email}
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
                <Rating value={review.rating} readOnly size="small" />
                <ReviewStatusChip status={review.status} />
                <Typography variant="caption" sx={{ color: BRAND.slate }}>
                  {formatDateTime(review.createdAt)} · {review._count.helpful} lượt hữu ích
                </Typography>
              </Stack>

              <Typography variant="body2" sx={{ color: BRAND.ink, whiteSpace: 'pre-wrap' }}>
                {review.content}
              </Typography>

              {review.photos.length > 0 && (
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                  {review.photos.map((photo) => (
                    <Box
                      key={photo.id}
                      component="img"
                      src={thumbUrl(photo.url, THUMB_SIZE)}
                      alt=""
                      loading="lazy"
                      sx={{ width: THUMB_SIZE, height: THUMB_SIZE, objectFit: 'cover', borderRadius: 1.5 }}
                    />
                  ))}
                </Stack>
              )}

              <Divider />

              <TextField
                autoFocus
                fullWidth
                multiline
                minRows={3}
                size="small"
                label="Phản hồi của cửa hàng"
                value={content}
                onChange={(e) => setDraft(e.target.value)}
                error={tooLong}
                helperText={
                  tooLong
                    ? `Phản hồi không được quá ${MAX_LENGTH} ký tự (đang ${trimmed.length})`
                    : `${trimmed.length}/${MAX_LENGTH} ký tự · gửi lại sẽ ghi đè phản hồi cũ`
                }
              />

              {review.repliedAt && (
                <Typography variant="caption" sx={{ color: BRAND.slate }}>
                  Đã phản hồi lúc {formatDateTime(review.repliedAt)}
                </Typography>
              )}
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} sx={{ textTransform: 'none', color: BRAND.slate }}>
            Đóng
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!trimmed || tooLong || unchanged || mutation.isPending}
            sx={{
              bgcolor: BRAND.teal,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': { bgcolor: BRAND.tealHover },
            }}
          >
            {mutation.isPending ? 'Đang gửi...' : 'Gửi phản hồi'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
