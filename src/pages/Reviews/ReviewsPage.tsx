import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { getReviews } from '../../services/ReviewServices/ReviewServices'
import type { AdminReview, ReviewStatus } from '../../services/ReviewServices/ReviewTypes'
import {
  RATING_OPTIONS,
  REVIEW_FILTER_STATUSES,
  REVIEW_STATUS_META,
} from '../../components/Review/reviewStatus'
import ReviewRow from '../../components/Review/ReviewRow'
import ReviewReplyDialog from '../../components/Review/ReviewReplyDialog'
import { BRAND } from '../../config/brand'
import { useTablePagination } from '../../hooks/useTablePagination'

type StatusFilter = ReviewStatus | 'ALL'
type RatingFilter = (typeof RATING_OPTIONS)[number] | 'ALL'

export default function ReviewsPage() {
  const { page, setPage, rowsPerPage, changeRowsPerPage, resetToFirstPage, clampTo } =
    useTablePagination(20)
  const [replying, setReplying] = useState<AdminReview | null>(null)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>('ALL')

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['reviews', page, rowsPerPage, statusFilter, ratingFilter],
    queryFn: () =>
      getReviews({
        page: page + 1,
        limit: rowsPerPage,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        rating: ratingFilter === 'ALL' ? undefined : Number(ratingFilter),
      }),
    placeholderData: keepPreviousData,
  })

  const reviews = data?.reviews ?? []
  // Danh sách co lại (xoá/lọc/gán xong) có thể bỏ lại trang đang đứng ở ngoài
  // vùng dữ liệu — kéo về trang cuối hợp lệ thay vì hiện bảng rỗng.
  clampTo(data?.pagination.total)

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
          Đánh giá
        </Typography>
        <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
          Đọc đánh giá của khách, phản hồi công khai và gỡ nội dung vi phạm.
        </Typography>
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5, flexWrap: 'wrap', rowGap: 1.5 }}>
        <TextField
          select
          size="small"
          label="Trạng thái"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 180 } }}
        >
          <MenuItem value="ALL">Tất cả trạng thái</MenuItem>
          {REVIEW_FILTER_STATUSES.map((status) => (
            <MenuItem key={status} value={status}>
              {REVIEW_STATUS_META[status].label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Số sao"
          value={ratingFilter}
          onChange={(e) => {
            setRatingFilter(e.target.value as RatingFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 150 } }}
        >
          <MenuItem value="ALL">Mọi mức sao</MenuItem>
          {RATING_OPTIONS.map((rating) => (
            <MenuItem key={rating} value={rating}>
              {rating} sao
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Thử lại
            </Button>
          }
        >
          Không tải được danh sách đánh giá.
        </Alert>
      ) : (
        <Paper sx={{ borderRadius: 3, border: '1px solid rgba(16, 19, 22, 0.08)', boxShadow: 'none' }}>
          {isFetching && <LinearProgress sx={{ '& .MuiLinearProgress-bar': { bgcolor: BRAND.teal } }} />}

          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress size={32} sx={{ color: BRAND.teal }} />
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Sản phẩm</TableCell>
                      <TableCell>Khách hàng</TableCell>
                      <TableCell>Đánh giá</TableCell>
                      <TableCell>Nội dung</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Ngày</TableCell>
                      <TableCell align="right">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reviews.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                          Không tìm thấy đánh giá phù hợp.
                        </TableCell>
                      </TableRow>
                    )}

                    {reviews.map((review) => (
                      <ReviewRow key={review.id} review={review} onReply={setReplying} />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                component="div"
                count={data?.pagination.total ?? 0}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => changeRowsPerPage(parseInt(e.target.value, 10))}
                rowsPerPageOptions={[10, 20, 50]}
                labelRowsPerPage="Số dòng/trang"
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} trên ${count}`}
              />
            </>
          )}
        </Paper>
      )}

      <ReviewReplyDialog review={replying} onClose={() => setReplying(null)} />
    </Container>
  )
}
