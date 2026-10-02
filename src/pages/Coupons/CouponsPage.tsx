import { useCallback, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Container,
  InputAdornment,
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
import { AddRounded, SearchRounded } from '@mui/icons-material'
import { getCoupons } from '../../services/CouponServices/CouponServices'
import type { Coupon } from '../../services/CouponServices/CouponTypes'
import {
  COUPON_STATE_OPTIONS,
  toListParams,
  type CouponStateFilter,
} from '../../components/Coupon/couponStatus'
import CouponRow from '../../components/Coupon/CouponRow'
import CouponFormDialog from '../../components/Coupon/CouponFormDialog'
import Loading from '../../components/common/Loading'
import { BRAND } from '../../config/brand'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useTablePagination } from '../../hooks/useTablePagination'

export default function CouponsPage() {
  const { page, setPage, rowsPerPage, changeRowsPerPage, resetToFirstPage, clampTo } =
    useTablePagination(20)

  const [search, setSearch] = useState('')
  const [stateFilter, setStateFilter] = useState<CouponStateFilter>('ALL')
  const [formOpen, setFormOpen] = useState(false)
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)

  const debouncedSearch = useDebouncedValue(search, 400).trim()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['coupons', page, rowsPerPage, debouncedSearch, stateFilter],
    queryFn: () =>
      getCoupons({
        page: page + 1,
        limit: rowsPerPage,
        search: debouncedSearch || undefined,
        ...toListParams(stateFilter),
      }),
    placeholderData: keepPreviousData,
  })

  const coupons = data?.coupons ?? []
  // Danh sách co lại (xoá/lọc xong) có thể bỏ lại trang đang đứng ở ngoài vùng dữ
  // liệu — kéo về trang cuối hợp lệ thay vì hiện bảng rỗng.
  clampTo(data?.pagination.total)

  const handleAdd = () => {
    setEditingCoupon(null)
    setFormOpen(true)
  }

  // useCallback là điều kiện để memo của CouponRow có tác dụng: đặt hai state nên
  // không truyền thẳng được một state setter (vốn đã ổn định) như các trang khác.
  const handleEdit = useCallback((coupon: Coupon) => {
    setEditingCoupon(coupon)
    setFormOpen(true)
  }, [])

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between', mb: 3 }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Mã giảm giá
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Tạo và quản lý mã khuyến mãi áp dụng khi khách đặt hàng.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={handleAdd}
          sx={{
            bgcolor: BRAND.teal,
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 2,
            alignSelf: { xs: 'flex-start', sm: 'center' },
            '&:hover': { bgcolor: BRAND.tealHover },
          }}
        >
          Thêm mã giảm giá
        </Button>
      </Stack>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ mb: 2.5, flexWrap: 'wrap', rowGap: 1.5 }}
      >
        <TextField
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            resetToFirstPage()
          }}
          placeholder="Tìm theo mã..."
          size="small"
          sx={{ flex: 1, minWidth: { xs: '100%', sm: 220 } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" sx={{ color: BRAND.slate }} />
                </InputAdornment>
              ),
            },
          }}
        />

        {/* Một ô duy nhất, đúng bốn trạng thái mà cột Trạng thái hiển thị — xem
            chú thích ở toListParams về lý do không tách thành hai ô. */}
        <TextField
          select
          size="small"
          label="Trạng thái"
          value={stateFilter}
          onChange={(e) => {
            setStateFilter(e.target.value as CouponStateFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 190 } }}
        >
          {COUPON_STATE_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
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
          Không tải được danh sách mã giảm giá.
        </Alert>
      ) : (
        <Paper sx={{ borderRadius: 3, border: '1px solid rgba(16, 19, 22, 0.08)', boxShadow: 'none' }}>
          {isLoading ? (
            <Loading fullScreen={false} />
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Mã</TableCell>
                      <TableCell>Giảm</TableCell>
                      <TableCell>Đơn tối thiểu</TableCell>
                      <TableCell>Lượt dùng</TableCell>
                      <TableCell>Thời gian áp dụng</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell align="right">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {coupons.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                          Không tìm thấy mã giảm giá phù hợp.
                        </TableCell>
                      </TableRow>
                    )}

                    {coupons.map((coupon) => (
                      <CouponRow key={coupon.id} coupon={coupon} onEdit={handleEdit} />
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

      <CouponFormDialog open={formOpen} onClose={() => setFormOpen(false)} coupon={editingCoupon} />
    </Container>
  )
}
