import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  InputAdornment,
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
import { SearchRounded } from '@mui/icons-material'
import { getOrders } from '../../services/OrderServices/OrderServices'
import type {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../../services/OrderServices/OrderTypes'
import {
  ORDER_STATUSES,
  ORDER_STATUS_META,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUSES,
  PAYMENT_STATUS_META,
} from '../../components/Order/orderStatus'
import OrderRow from '../../components/Order/OrderRow'
import OrderDetailDialog from '../../components/Order/OrderDetailDialog'
import { BRAND } from '../../config/brand'
import { useDebouncedValue } from '../../utils/useDebouncedValue'
import { useTablePagination } from '../../utils/useTablePagination'

type StatusFilter = OrderStatus | 'ALL'
type PaymentStatusFilter = PaymentStatus | 'ALL'
type PaymentMethodFilter = PaymentMethod | 'ALL'

export default function OrdersPage() {
  const { page, setPage, rowsPerPage, changeRowsPerPage, resetToFirstPage, clampTo } =
    useTablePagination(20)
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<PaymentStatusFilter>('ALL')
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<PaymentMethodFilter>('ALL')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  // Trim trước khi vào queryKey: "abc" và "abc " gửi cùng một request, không nên
  // thành hai ô cache khác nhau.
  const searchTerm = useDebouncedValue(search, 400).trim()

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: [
      'orders',
      page,
      rowsPerPage,
      searchTerm,
      statusFilter,
      paymentStatusFilter,
      paymentMethodFilter,
      fromDate,
      toDate,
    ],
    queryFn: () =>
      getOrders({
        page: page + 1,
        limit: rowsPerPage,
        search: searchTerm || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        paymentStatus: paymentStatusFilter === 'ALL' ? undefined : paymentStatusFilter,
        paymentMethod: paymentMethodFilter === 'ALL' ? undefined : paymentMethodFilter,
        from: fromDate || undefined,
        to: toDate || undefined,
      }),
    placeholderData: keepPreviousData,
  })

  const orders = data?.orders ?? []
  // Danh sách co lại (xoá/lọc/gán xong) có thể bỏ lại trang đang đứng ở ngoài
  // vùng dữ liệu — kéo về trang cuối hợp lệ thay vì hiện bảng rỗng.
  clampTo(data?.pagination.total)
  const hasFilter =
    Boolean(search) ||
    statusFilter !== 'ALL' ||
    paymentStatusFilter !== 'ALL' ||
    paymentMethodFilter !== 'ALL' ||
    Boolean(fromDate) ||
    Boolean(toDate)

  const clearFilters = () => {
    setSearch('')
    setStatusFilter('ALL')
    setPaymentStatusFilter('ALL')
    setPaymentMethodFilter('ALL')
    setFromDate('')
    setToDate('')
    resetToFirstPage()
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
          Đơn hàng
        </Typography>
        <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
          Theo dõi và xử lý đơn hàng của khách theo từng bước giao vận.
        </Typography>
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5, flexWrap: 'wrap', rowGap: 1.5 }}>
        <TextField
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            resetToFirstPage()
          }}
          placeholder="Tìm theo mã đơn..."
          size="small"
          sx={{ flex: 1, minWidth: { xs: '100%', sm: 200 } }}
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

        <TextField
          select
          size="small"
          label="Trạng thái đơn"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 170 } }}
        >
          <MenuItem value="ALL">Tất cả trạng thái</MenuItem>
          {ORDER_STATUSES.map((status) => (
            <MenuItem key={status} value={status}>
              {ORDER_STATUS_META[status].label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Thanh toán"
          value={paymentStatusFilter}
          onChange={(e) => {
            setPaymentStatusFilter(e.target.value as PaymentStatusFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 170 } }}
        >
          <MenuItem value="ALL">Mọi tình trạng</MenuItem>
          {PAYMENT_STATUSES.map((status) => (
            <MenuItem key={status} value={status}>
              {PAYMENT_STATUS_META[status].label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="Hình thức"
          value={paymentMethodFilter}
          onChange={(e) => {
            setPaymentMethodFilter(e.target.value as PaymentMethodFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 190 } }}
        >
          <MenuItem value="ALL">Mọi hình thức</MenuItem>
          {PAYMENT_METHODS.map((method) => (
            <MenuItem key={method} value={method}>
              {PAYMENT_METHOD_LABEL[method]}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          size="small"
          type="date"
          label="Từ ngày"
          value={fromDate}
          onChange={(e) => {
            setFromDate(e.target.value)
            resetToFirstPage()
          }}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ minWidth: { xs: '100%', sm: 150 } }}
        />

        <TextField
          size="small"
          type="date"
          label="Đến ngày"
          value={toDate}
          onChange={(e) => {
            setToDate(e.target.value)
            resetToFirstPage()
          }}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{ minWidth: { xs: '100%', sm: 150 } }}
        />

        {hasFilter && (
          <Button onClick={clearFilters} sx={{ textTransform: 'none', color: BRAND.slate, alignSelf: 'center' }}>
            Xoá lọc
          </Button>
        )}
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
          Không tải được danh sách đơn hàng.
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
                      <TableCell>Mã đơn</TableCell>
                      <TableCell>Khách hàng</TableCell>
                      <TableCell align="right">Sản phẩm</TableCell>
                      <TableCell align="right">Tổng tiền</TableCell>
                      <TableCell>Thanh toán</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell align="right">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={7} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                          Không tìm thấy đơn hàng phù hợp.
                        </TableCell>
                      </TableRow>
                    )}

                    {orders.map((order) => (
                      <OrderRow key={order.id} order={order} onViewDetail={setSelectedOrderId} />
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

      <OrderDetailDialog orderId={selectedOrderId} onClose={() => setSelectedOrderId(null)} />
    </Container>
  )
}
