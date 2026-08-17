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
import { SearchRounded, SyncRounded } from '@mui/icons-material'
import { getPaymentStats, getTransactions } from '../../services/PaymentServices/PaymentServices'
import type { PaymentStats, PaymentTransaction, SePayTxStatus } from '../../services/PaymentServices/PaymentTypes'
import { TX_STATUSES, TX_STATUS_META } from '../../components/Payment/txStatus'
import TransactionRow from '../../components/Payment/TransactionRow'
import MatchTransactionDialog from '../../components/Payment/MatchTransactionDialog'
import SyncSePayDialog from '../../components/Payment/SyncSePayDialog'
import SummaryCard from '../../components/common/SummaryCard'
import { BRAND } from '../../config/brand'
import { formatCurrency } from '../../utils/currency'
import { ORDER_CODE_EXAMPLE } from '../../utils/orderCode'
import { useDebouncedValue } from '../../utils/useDebouncedValue'

type StatusFilter = SePayTxStatus | 'ALL'

function StatsCards({ stats }: { stats: PaymentStats }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ mb: 2.5, flexWrap: 'wrap', rowGap: 1.5 }}>
      <SummaryCard label="Đã thu" value={formatCurrency(stats.revenue)} color={BRAND.teal} hint="đơn đã thanh toán" />
      <SummaryCard
        label="Chờ thanh toán"
        value={formatCurrency(stats.pending.amount)}
        hint={`${stats.pending.count} đơn`}
      />
      <SummaryCard
        label="Chờ đối soát CK"
        value={formatCurrency(stats.awaitingBankTransfer.amount)}
        color={BRAND.blue}
        hint={`${stats.awaitingBankTransfer.count} đơn chuyển khoản`}
      />
      <SummaryCard
        label={TX_STATUS_META.UNMATCHED.label}
        value={formatCurrency(stats.unmatchedTransactions.amount)}
        color={TX_STATUS_META.UNMATCHED.color}
        hint={`${stats.unmatchedTransactions.count} giao dịch cần xử lý`}
      />
      <SummaryCard
        label="Đã hoàn tiền"
        value={formatCurrency(stats.refunded.amount)}
        color={BRAND.danger}
        hint={`${stats.refunded.count} đơn`}
      />
    </Stack>
  )
}

export default function PaymentsPage() {
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(20)
  const [matching, setMatching] = useState<PaymentTransaction | null>(null)
  const [confirmSync, setConfirmSync] = useState(false)

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [orderCode, setOrderCode] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  const debouncedOrderCode = useDebouncedValue(orderCode, 400).trim()

  const { data: stats } = useQuery({ queryKey: ['payment-stats'], queryFn: getPaymentStats })

  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['payment-transactions', page, rowsPerPage, statusFilter, debouncedOrderCode, fromDate, toDate],
    queryFn: () =>
      getTransactions({
        page: page + 1,
        limit: rowsPerPage,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        orderCode: debouncedOrderCode || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
      }),
    placeholderData: keepPreviousData,
  })

  const transactions = data?.transactions ?? []
  const resetToFirstPage = () => setPage(0)
  const hasFilter = statusFilter !== 'ALL' || Boolean(orderCode) || Boolean(fromDate) || Boolean(toDate)

  const clearFilters = () => {
    setStatusFilter('ALL')
    setOrderCode('')
    setFromDate('')
    setToDate('')
    resetToFirstPage()
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 3, justifyContent: 'space-between', alignItems: { sm: 'flex-start' } }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: BRAND.ink }}>
            Thanh toán
          </Typography>
          <Typography variant="body2" sx={{ color: BRAND.slate, mt: 0.5 }}>
            Sổ cái giao dịch SePay: đối soát tiền về và gán tay những khoản chưa khớp đơn.
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<SyncRounded fontSize="small" />}
          onClick={() => setConfirmSync(true)}
          sx={{ textTransform: 'none', fontWeight: 600, color: BRAND.teal, borderColor: BRAND.teal, flexShrink: 0 }}
        >
          Đồng bộ SePay
        </Button>
      </Stack>

      {stats && <StatsCards stats={stats} />}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2.5, flexWrap: 'wrap', rowGap: 1.5 }}>
        <TextField
          value={orderCode}
          onChange={(e) => {
            setOrderCode(e.target.value)
            resetToFirstPage()
          }}
          placeholder={`Mã đơn chính xác, vd ${ORDER_CODE_EXAMPLE}`}
          size="small"
          sx={{ flex: 1, minWidth: { xs: '100%', sm: 260 } }}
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
          label="Trạng thái"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as StatusFilter)
            resetToFirstPage()
          }}
          sx={{ minWidth: { xs: '100%', sm: 180 } }}
        >
          <MenuItem value="ALL">Tất cả trạng thái</MenuItem>
          {TX_STATUSES.map((status) => (
            <MenuItem key={status} value={status}>
              {TX_STATUS_META[status].label}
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
          Không tải được sổ cái giao dịch.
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
                      <TableCell>Thời gian</TableCell>
                      <TableCell>Nội dung chuyển khoản</TableCell>
                      <TableCell align="right">Số tiền</TableCell>
                      <TableCell>Mã đơn</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell align="right">Thao tác</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {transactions.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} sx={{ textAlign: 'center', color: BRAND.slate, py: 6 }}>
                          Không tìm thấy giao dịch phù hợp.
                        </TableCell>
                      </TableRow>
                    )}

                    {transactions.map((transaction) => (
                      <TransactionRow key={transaction.id} transaction={transaction} onMatch={setMatching} />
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
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10))
                  resetToFirstPage()
                }}
                rowsPerPageOptions={[10, 20, 50]}
                labelRowsPerPage="Số dòng/trang"
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} trên ${count}`}
              />
            </>
          )}
        </Paper>
      )}

      <MatchTransactionDialog transaction={matching} onClose={() => setMatching(null)} />
      <SyncSePayDialog open={confirmSync} onClose={() => setConfirmSync(false)} />
    </Container>
  )
}
