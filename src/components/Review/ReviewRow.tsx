import { memo } from 'react'
import { Rating, Stack, TableCell, TableRow, Typography } from '@mui/material'
import { ImageOutlined, ReplyOutlined } from '@mui/icons-material'
import type { AdminReview } from '../../services/ReviewServices/ReviewTypes'
import { formatDate } from '../../utils/date'
import { BRAND } from '../../config/brand'
import ReviewStatusChip from './ReviewStatusChip'
import ReviewActionsMenu from './ReviewActionsMenu'

interface ReviewRowProps {
  review: AdminReview
  onReply: (review: AdminReview) => void
}

/** memo cùng lý do với OrderRow/InventoryRow: đổi bộ lọc làm trang render lại
 *  nhưng `reviews` giữ nguyên tham chiếu, mà mỗi dòng kéo theo một Menu và một
 *  ConfirmDeleteDialog đang đóng. */
function ReviewRow({ review, onReply }: ReviewRowProps) {
  return (
    <TableRow hover>
      <TableCell sx={{ maxWidth: 200 }}>
        <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
          {review.product.name}
        </Typography>
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ fontWeight: 600, color: BRAND.ink }}>
          {review.user.fullName}
        </Typography>
        <Typography variant="caption" sx={{ color: BRAND.slate }}>
          {review.user.email}
        </Typography>
      </TableCell>

      <TableCell>
        <Rating value={review.rating} readOnly size="small" />
      </TableCell>

      <TableCell sx={{ maxWidth: 320 }}>
        <Typography
          variant="body2"
          sx={{
            color: BRAND.slate,
            // Nội dung tối đa 2000 ký tự — cắt còn 2 dòng, xem đủ ở dialog.
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {review.content}
        </Typography>

        <Stack direction="row" spacing={1} sx={{ mt: 0.5, alignItems: 'center' }}>
          {review.photos.length > 0 && (
            <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center' }}>
              <ImageOutlined sx={{ fontSize: 14, color: BRAND.slate }} />
              <Typography variant="caption" sx={{ color: BRAND.slate }}>
                {review.photos.length}
              </Typography>
            </Stack>
          )}
          {review._count.helpful > 0 && (
            <Typography variant="caption" sx={{ color: BRAND.slate }}>
              {review._count.helpful} hữu ích
            </Typography>
          )}
        </Stack>
      </TableCell>

      <TableCell>
        <Stack spacing={0.5} sx={{ alignItems: 'flex-start' }}>
          <ReviewStatusChip status={review.status} />
          {review.replyContent && (
            <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center' }}>
              <ReplyOutlined sx={{ fontSize: 14, color: BRAND.teal }} />
              <Typography variant="caption" sx={{ color: BRAND.teal }}>
                Đã phản hồi
              </Typography>
            </Stack>
          )}
        </Stack>
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ color: BRAND.slate }}>
          {formatDate(review.createdAt)}
        </Typography>
      </TableCell>

      <TableCell align="right">
        <ReviewActionsMenu review={review} onReply={onReply} />
      </TableCell>
    </TableRow>
  )
}

export default memo(ReviewRow)
